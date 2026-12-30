import type { Request, Response } from 'express';
import { z } from 'zod';
import { EventModel, OpportunityModel, SavedOpportunityModel } from '../models';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';
import { toPublicListing } from '../utils/confidentialListing';

export const saveItemSchema = z.object({
  targetType: z.enum(['opportunity', 'event']),
  targetId: z.string().trim().min(1),
});

export async function handleListSaved(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }

  const savedRecords = await SavedOpportunityModel.find({ userId: req.authUser.id })
    .sort({ createdAt: -1 })
    .lean();

  const oppIds = savedRecords.filter((r) => r.targetType === 'opportunity').map((r) => r.targetId);
  const evtIds = savedRecords.filter((r) => r.targetType === 'event').map((r) => r.targetId);

  const [opportunities, events] = await Promise.all([
    oppIds.length > 0 ? OpportunityModel.find({ _id: { $in: oppIds }, status: 'published' }).lean() : [],
    evtIds.length > 0 ? EventModel.find({ _id: { $in: evtIds }, status: 'published' }).lean() : [],
  ]);

  // A paused listing stays saved, and shows again when its owner resumes it.
  sendSuccess(res, {
    opportunities: opportunities.map(toPublicListing),
    events,
    total: opportunities.length + events.length,
  });
}

export async function handleSaveItem(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { targetType, targetId } = req.body as z.infer<typeof saveItemSchema>;

  if (targetType === 'opportunity') {
    const exists = await OpportunityModel.exists({ _id: targetId, status: 'published' });
    if (!exists) throw new AppError(404, 'TARGET_NOT_FOUND', 'Opportunity not found.');
  } else {
    const exists = await EventModel.exists({ _id: targetId, status: 'published' });
    if (!exists) throw new AppError(404, 'TARGET_NOT_FOUND', 'Event not found.');
  }

  await SavedOpportunityModel.updateOne(
    { userId: req.authUser.id, targetType, targetId },
    { $setOnInsert: { userId: req.authUser.id, targetType, targetId } },
    { upsert: true }
  );

  sendSuccess(res, { saved: true }, 201);
}

export async function handleRemoveSaved(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { targetType, targetId } = req.params;
  await SavedOpportunityModel.deleteOne({ userId: req.authUser.id, targetType, targetId });
  sendSuccess(res, { saved: false });
}
