import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  AdminActivityLogModel,
  ListingReportModel,
  OpportunityModel,
  REPORT_REASONS,
} from '../models';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';

export const createReportSchema = z.object({
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(1000).optional().default(''),
});

export const listReportsQuerySchema = z.object({
  status: z.enum(['open', 'resolved']).optional(),
});

export const resolveReportSchema = z.object({
  note: z.string().trim().min(1).max(1000),
});

export async function handleReportOpportunity(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const body = req.body as z.infer<typeof createReportSchema>;
  const listing = await OpportunityModel.exists({ _id: req.params.id, status: 'published' });
  if (!listing) {
    throw new AppError(404, 'NOT_FOUND', 'Opportunity not found.');
  }

  const key = { opportunityId: listing._id, reporterUserId: req.authUser.id };
  const alreadyReported = new AppError(
    409,
    'ALREADY_REPORTED',
    'You have already reported this listing. Our team will look at it.'
  );
  if (await ListingReportModel.exists({ ...key, status: 'open' })) throw alreadyReported;

  try {
    const report = await ListingReportModel.create({ ...key, ...body });
    sendSuccess(res, { report: { _id: report._id, status: report.status } }, 201);
  } catch (err) {
    // Two clicks at the same moment: the unique index stops the second one.
    if ((err as { code?: number }).code === 11000) throw alreadyReported;
    throw err;
  }
}

export async function handleAdminListReports(req: Request, res: Response): Promise<void> {
  const { status } = req.query as z.infer<typeof listReportsQuerySchema>;
  const items = await ListingReportModel.find(status ? { status } : {})
    .populate('opportunityId', 'title slug status')
    .populate('reporterUserId', 'fullName email')
    .sort({ createdAt: status === 'open' ? 1 : -1 })
    .limit(100)
    .lean();

  sendSuccess(res, { items });
}

export async function handleAdminResolveReport(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { note } = req.body as z.infer<typeof resolveReportSchema>;
  const report = await ListingReportModel.findOneAndUpdate(
    { _id: req.params.id, status: 'open' },
    {
      $set: {
        status: 'resolved',
        resolutionNote: note,
        resolvedByAdminId: req.authUser.id,
        resolvedAt: new Date(),
      },
    },
    { new: true }
  );
  if (!report) {
    if (await ListingReportModel.exists({ _id: req.params.id })) {
      throw new AppError(409, 'ALREADY_RESOLVED', 'This report was already resolved.');
    }
    throw new AppError(404, 'NOT_FOUND', 'Report not found.');
  }

  await AdminActivityLogModel.create({
    adminUserId: req.authUser.id,
    action: 'REPORT_RESOLVED',
    targetType: 'opportunity',
    targetId: report.opportunityId,
    reason: note,
    metadata: { reportId: report._id.toString() },
  });

  sendSuccess(res, { report });
}
