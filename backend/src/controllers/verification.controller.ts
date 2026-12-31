import type { Request, Response } from 'express';
import { z } from 'zod';
import { OpportunityModel, OrganizationModel, VerificationRequestModel } from '../models';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';
import { httpUrl } from '../utils/httpUrl';

export const submitVerificationSchema = z.object({
  targetType: z.enum(['organization', 'opportunity']).default('organization'),
  targetId: z.string().trim().min(1),
  legalEntityName: z.string().trim().min(2).max(160),
  registrationNumber: z.string().trim().min(3).max(80),
  jurisdictionCountry: z.string().trim().min(2).max(80),
  officialWebsite: httpUrl,
  supportingNotes: z.string().trim().max(1000).optional(),
});

export async function handleSubmitVerification(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const body = req.body as z.infer<typeof submitVerificationSchema>;

  let target;
  if (body.targetType === 'organization') {
    target = await OrganizationModel.findOne({
      _id: body.targetId,
      ownerUserId: req.authUser.id,
    });
    if (!target) {
      throw new AppError(403, 'NOT_OWNER', 'Organization not found or not owned by you.');
    }
  } else {
    target = await OpportunityModel.findOne({
      _id: body.targetId,
      ownerUserId: req.authUser.id,
    });
    if (!target) {
      throw new AppError(403, 'NOT_OWNER', 'Opportunity not found or not owned by you.');
    }
  }

  const existingPending = await VerificationRequestModel.findOne({
    targetType: body.targetType,
    targetId: body.targetId,
    status: 'pending',
  });
  if (existingPending) {
    throw new AppError(
      409,
      'VERIFICATION_ALREADY_PENDING',
      'A verification request is already pending for this entity.'
    );
  }

  target.verificationStatus = 'pending';
  await target.save();

  const requestRecord = await VerificationRequestModel.create({
    targetType: body.targetType,
    targetId: body.targetId,
    submittedByUserId: req.authUser.id,
    legalEntityName: body.legalEntityName,
    registrationNumber: body.registrationNumber,
    jurisdictionCountry: body.jurisdictionCountry,
    officialWebsite: body.officialWebsite,
    supportingNotes: body.supportingNotes,
    status: 'pending',
  });

  sendSuccess(res, { verificationRequest: requestRecord }, 201);
}

export async function handleListMyVerifications(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const requests = await VerificationRequestModel.find({
    submittedByUserId: req.authUser.id,
  })
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, { requests });
}
