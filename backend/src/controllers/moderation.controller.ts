import type { Request, Response } from 'express';
import type { Model } from 'mongoose';
import { z } from 'zod';
import { AdminActivityLogModel, EventModel, OpportunityModel } from '../models';
import { assertInvestmentAllowed } from '../services/investment.service';
import { notifyModerationDecision } from '../services/notification.service';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';

const MIN_REASON_LENGTH = 10;

export const adminOpportunitiesQuerySchema = z.object({
  status: z
    .enum(['draft', 'pending_review', 'published', 'rejected', 'paused', 'archived'])
    .optional(),
});

export const adminEventsQuerySchema = z.object({
  status: z
    .enum(['draft', 'pending_review', 'published', 'rejected', 'cancelled', 'completed'])
    .optional(),
});

export const moderationDecisionSchema = z.object({
  decision: z.enum(['approve', 'reject', 'request_changes']),
  reason: z.string().trim().max(1000).optional().default(''),
});

type Decision = z.infer<typeof moderationDecisionSchema>['decision'];

const OUTCOMES: Record<Decision, { status: string; logSuffix: string }> = {
  approve: { status: 'published', logSuffix: 'APPROVED' },
  reject: { status: 'rejected', logSuffix: 'REJECTED' },
  request_changes: { status: 'draft', logSuffix: 'CHANGES_REQUESTED' },
};

interface ModerationTarget {
  // Listings and events share the few fields used here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
  kind: 'listing' | 'event';
  targetType: 'opportunity' | 'event';
  ownerField: 'ownerUserId' | 'organiserUserId';
  /** Records in these statuses are finished and take no decision. */
  closedStatuses: string[];
  /** Approving makes no sense from these: already live, or taken offline by the owner. */
  notApprovable: string[];
  listFields: string;
}

const LISTINGS: ModerationTarget = {
  model: OpportunityModel,
  kind: 'listing',
  targetType: 'opportunity',
  ownerField: 'ownerUserId',
  closedStatuses: ['archived'],
  notApprovable: ['published', 'paused'],
  listFields:
    'slug title opportunityType sector summary description country city currency financialMinMinor financialMaxMinor status moderationReason targetRegions highlights details confidentialMode isSampleSeed createdAt updatedAt ownerUserId organizationId',
};

const EVENTS: ModerationTarget = {
  model: EventModel,
  kind: 'event',
  targetType: 'event',
  ownerField: 'organiserUserId',
  closedStatuses: ['cancelled', 'completed'],
  notApprovable: ['published'],
  listFields:
    'slug title category format summary description country city venueName startAt endAt timezone capacity ticketingType externalRegistrationUrl +virtualJoinUrl status moderationReason isSampleSeed createdAt updatedAt organiserUserId organizationId',
};

async function listForReview(target: ModerationTarget, status: string | undefined) {
  return target.model
    .find(status ? { status } : {})
    .select(target.listFields)
    .populate(target.ownerField, 'fullName email')
    .populate('organizationId', 'name')
    .sort({ createdAt: status === 'pending_review' ? 1 : -1 })
    .limit(100)
    .lean();
}

async function decide(target: ModerationTarget, req: Request) {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { decision, reason } = req.body as z.infer<typeof moderationDecisionSchema>;
  if (decision !== 'approve' && reason.length < MIN_REASON_LENGTH) {
    throw new AppError(
      400,
      'REASON_REQUIRED',
      `Give the owner a reason of at least ${MIN_REASON_LENGTH} characters.`
    );
  }

  const record = await target.model.findById(req.params.id);
  if (!record) {
    throw new AppError(404, 'NOT_FOUND', `This ${target.kind} was not found.`);
  }
  if (
    target.closedStatuses.includes(record.status) ||
    (decision === 'approve' && target.notApprovable.includes(record.status))
  ) {
    throw new AppError(
      409,
      'INVALID_STATUS_CHANGE',
      `This decision is not possible while the ${target.kind} is "${record.status}".`
    );
  }

  if (decision === 'approve' && record.opportunityType === 'investment') {
    await assertInvestmentAllowed(record.country);
  }

  const outcome = OUTCOMES[decision];
  const savedReason = decision === 'approve' ? null : reason;
  const changes: Record<string, unknown> = {
    status: outcome.status,
    moderationReason: savedReason,
  };
  if (decision === 'approve' && target.kind === 'listing') changes.publishedAt = new Date();

  // Matching updatedAt stops an approval from going to text the owner changed a moment ago.
  const updated = await target.model.findOneAndUpdate(
    { _id: record._id, status: record.status, updatedAt: record.updatedAt },
    { $set: changes },
    { new: true }
  );
  if (!updated) {
    throw new AppError(
      409,
      'CHANGED_MEANWHILE',
      `This ${target.kind} was just changed. Refresh the list and review it again.`
    );
  }

  await AdminActivityLogModel.create({
    adminUserId: req.authUser.id,
    action: `${target.kind.toUpperCase()}_${outcome.logSuffix}`,
    targetType: target.targetType,
    targetId: updated._id,
    reason: savedReason,
  });
  notifyModerationDecision(
    updated[target.ownerField],
    target.kind,
    updated.title,
    decision,
    savedReason
  );
  return updated;
}

export async function handleAdminListOpportunities(req: Request, res: Response): Promise<void> {
  const { status } = req.query as z.infer<typeof adminOpportunitiesQuerySchema>;
  sendSuccess(res, { items: await listForReview(LISTINGS, status) });
}

export async function handleAdminOpportunityDecision(req: Request, res: Response): Promise<void> {
  sendSuccess(res, { opportunity: await decide(LISTINGS, req) });
}

export async function handleAdminListEvents(req: Request, res: Response): Promise<void> {
  const { status } = req.query as z.infer<typeof adminEventsQuerySchema>;
  sendSuccess(res, { items: await listForReview(EVENTS, status) });
}

export async function handleAdminEventDecision(req: Request, res: Response): Promise<void> {
  sendSuccess(res, { event: await decide(EVENTS, req) });
}
