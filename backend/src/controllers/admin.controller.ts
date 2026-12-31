import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  AdminActivityLogModel,
  EventModel,
  InvestmentJurisdictionModel,
  ListingReportModel,
  OpportunityModel,
  OrganizationModel,
  UserModel,
  VerificationRequestModel,
} from '../models';
import { INVESTMENT_COUNTRIES, type InvestmentCountryCode } from '../services/investment.service';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';

export const verificationDecisionSchema = z.object({
  decision: z.enum(['verified', 'rejected', 'resubmission_required', 'revoked']),
  reviewNotes: z.string().trim().max(500).optional(),
  rejectionReason: z.string().trim().max(500).optional(),
});

export async function handleAdminOverview(_req: Request, res: Response): Promise<void> {
  const [
    pendingVerifications,
    totalOpportunities,
    totalUsers,
    pendingOpportunities,
    pendingEvents,
    openReports,
  ] = await Promise.all([
    VerificationRequestModel.countDocuments({ status: 'pending' }),
    OpportunityModel.countDocuments({ status: 'published' }),
    UserModel.countDocuments(),
    OpportunityModel.countDocuments({ status: 'pending_review' }),
    EventModel.countDocuments({ status: 'pending_review' }),
    ListingReportModel.countDocuments({ status: 'open' }),
  ]);

  sendSuccess(res, {
    pendingVerifications,
    publishedOpportunities: totalOpportunities,
    registeredUsers: totalUsers,
    pendingOpportunities,
    pendingEvents,
    openReports,
  });
}

export async function handleAdminListVerifications(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const filter = status ? { status } : {};

  const items = await VerificationRequestModel.find(filter)
    .populate('submittedByUserId', 'fullName email')
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, { items });
}

export async function handleAdminVerificationDecision(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { id } = req.params;
  const { decision, reviewNotes, rejectionReason } = req.body as z.infer<
    typeof verificationDecisionSchema
  >;

  if ((decision === 'rejected' || decision === 'resubmission_required') && !rejectionReason) {
    throw new AppError(400, 'REASON_REQUIRED', 'A rejection reason is required.');
  }

  const record = await VerificationRequestModel.findById(id);
  if (!record) {
    throw new AppError(404, 'NOT_FOUND', 'Verification request not found.');
  }

  // "Reject" answers a request that is waiting; "revoke" takes back a badge that was given.
  const allowed =
    decision === 'revoked'
      ? record.status === 'verified'
      : decision === 'verified'
        ? record.status !== 'verified'
        : ['pending', 'resubmission_required'].includes(record.status);
  if (!allowed) {
    throw new AppError(
      409,
      'INVALID_STATUS_CHANGE',
      `This decision is not possible while the request is "${record.status.replace(/_/g, ' ')}".`
    );
  }

  record.status = decision;
  record.reviewedByAdminId = req.authUser.id as unknown as typeof record.reviewedByAdminId;
  record.reviewNotes = reviewNotes || null;
  record.rejectionReason = rejectionReason || null;
  record.reviewedAt = new Date();
  await record.save();

  if (record.targetType === 'organization') {
    await OrganizationModel.updateOne(
      { _id: record.targetId },
      { $set: { verificationStatus: decision } }
    );
    const isBadgeDecision = decision === 'verified' || decision === 'revoked';
    // Listings carry the badge of their organisation, so they must lose it together.
    await OpportunityModel.updateMany(
      isBadgeDecision
        ? { organizationId: record.targetId }
        : { organizationId: record.targetId, verificationStatus: 'verified' },
      { $set: { verificationStatus: isBadgeDecision ? decision : 'unverified' } }
    );
  } else {
    await OpportunityModel.updateOne(
      { _id: record.targetId },
      { $set: { verificationStatus: decision } }
    );
  }

  await AdminActivityLogModel.create({
    adminUserId: req.authUser.id,
    action: `VERIFICATION_${decision.toUpperCase()}`,
    targetType: record.targetType,
    targetId: record.targetId,
    reason: rejectionReason || reviewNotes || 'Verification review completed',
  });

  sendSuccess(res, { verificationRequest: record });
}

export async function handleAdminListJurisdictions(_req: Request, res: Response): Promise<void> {
  const saved = await InvestmentJurisdictionModel.find().lean();
  // Every country in the list is shown, also before anyone has decided on it.
  const jurisdictions = Object.entries(INVESTMENT_COUNTRIES).map(([countryCode, countryName]) => ({
    countryCode,
    countryName,
    isPublishingEnabled: false,
    legalApprovalRef: null,
    approvedByLegalCounsel: null,
    ...saved.find((item) => item.countryCode === countryCode),
  }));
  sendSuccess(res, { jurisdictions });
}

export const updateJurisdictionSchema = z
  .object({
    enabled: z.boolean(),
    legalApprovalRef: z.string().trim().max(200).optional().default(''),
    approvedByLegalCounsel: z.string().trim().max(120).optional().default(''),
  })
  .refine(
    (body) => !body.enabled || (body.legalApprovalRef.length >= 3 && body.approvedByLegalCounsel.length >= 3),
    { message: 'Enter who approved this country and the reference of that approval.' }
  );

/** Opens or closes a country for investment listings. Opening it records who approved it. */
export async function handleAdminUpdateJurisdiction(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const countryCode = String(req.params.countryCode).toUpperCase();
  if (!Object.hasOwn(INVESTMENT_COUNTRIES, countryCode)) {
    throw new AppError(404, 'NOT_FOUND', 'This country is not in the list.');
  }
  const countryName = INVESTMENT_COUNTRIES[countryCode as InvestmentCountryCode];
  const { enabled, legalApprovalRef, approvedByLegalCounsel } = req.body as z.infer<
    typeof updateJurisdictionSchema
  >;

  // The person who opens a country cannot be the one who gave the legal approval.
  if (enabled && approvedByLegalCounsel.toLowerCase() === req.authUser.fullName.trim().toLowerCase()) {
    throw new AppError(
      403,
      'CANNOT_SELF_CERTIFY_LEGAL_APPROVAL',
      'Enter the legal adviser who approved this country. You cannot approve it yourself.'
    );
  }

  const jurisdiction = await InvestmentJurisdictionModel.findOneAndUpdate(
    { countryCode },
    {
      $set: enabled
        ? {
            countryName,
            isPublishingEnabled: true,
            legalApprovalRef,
            approvedByLegalCounsel,
            legalApprovedAt: new Date(),
            enabledByAdminId: req.authUser.id,
          }
        : { countryName, isPublishingEnabled: false },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  await AdminActivityLogModel.create({
    adminUserId: req.authUser.id,
    action: enabled ? 'INVESTMENT_COUNTRY_ENABLED' : 'INVESTMENT_COUNTRY_DISABLED',
    targetType: 'jurisdiction',
    targetId: jurisdiction._id,
    reason: enabled
      ? `${countryName}: approved by ${approvedByLegalCounsel}, reference ${legalApprovalRef}`
      : countryName,
  });

  sendSuccess(res, { jurisdiction });
}

export async function handleAdminAuditLogs(_req: Request, res: Response): Promise<void> {
  const items = await AdminActivityLogModel.find()
    .populate('adminUserId', 'fullName email')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  sendSuccess(res, { items });
}
