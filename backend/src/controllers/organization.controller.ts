import type { Request, Response } from 'express';
import { z } from 'zod';
import { OrganizationModel } from '../models';
import {
  buildLogoUrl,
  createLogoUploadRequest,
  isGenuineLogoUpload,
  isLogoUploadEnabled,
} from '../services/logoUpload.service';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';

export const saveLogoSchema = z.object({
  version: z.number().int().positive(),
  signature: z.string().trim().min(1).max(128),
});

function assertLogoUploadEnabled(): void {
  if (!isLogoUploadEnabled()) {
    throw new AppError(503, 'LOGO_UPLOAD_DISABLED', 'Logo upload is not available yet.');
  }
}

async function findOwnOrganization(req: Request) {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const organization = await OrganizationModel.findById(req.params.id);
  if (!organization) {
    throw new AppError(404, 'NOT_FOUND', 'Organisation not found.');
  }
  if (organization.ownerUserId.toString() !== req.authUser.id) {
    throw new AppError(403, 'NOT_OWNER', 'Only the owner can change this organisation.');
  }
  return organization;
}

export async function handleGetLogoUploadStatus(_req: Request, res: Response): Promise<void> {
  sendSuccess(res, { enabled: isLogoUploadEnabled() });
}

export async function handleRequestLogoUpload(req: Request, res: Response): Promise<void> {
  assertLogoUploadEnabled();
  const organization = await findOwnOrganization(req);
  sendSuccess(res, createLogoUploadRequest(organization.id));
}

export async function handleSaveLogo(req: Request, res: Response): Promise<void> {
  assertLogoUploadEnabled();
  const organization = await findOwnOrganization(req);
  const { version, signature } = req.body as z.infer<typeof saveLogoSchema>;
  if (!isGenuineLogoUpload(organization.id, version, signature)) {
    throw new AppError(400, 'INVALID_LOGO_UPLOAD', 'This upload could not be confirmed. Please try again.');
  }
  organization.logoUrl = buildLogoUrl(organization.id, version);
  await organization.save();
  sendSuccess(res, { organization });
}

/** Works without Cloudinary too, so an owner can always take a logo down. */
export async function handleRemoveLogo(req: Request, res: Response): Promise<void> {
  const organization = await findOwnOrganization(req);
  organization.logoUrl = null;
  await organization.save();
  sendSuccess(res, { organization });
}
