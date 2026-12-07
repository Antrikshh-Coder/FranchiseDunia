import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { InquiryModel } from '../models';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';

export const createInquirySchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  organizationName: z.string().trim().max(140).optional().default(''),
  country: z.string().trim().min(2).max(80),
  inquiryType: z
    .enum(['partnership', 'brand_onboarding', 'investor_relations', 'event_organiser', 'general'])
    .default('general'),
  message: z.string().trim().min(15).max(3000),
});

export async function handleCreateInquiry(req: Request, res: Response): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    throw new AppError(
      503,
      'SERVICE_UNAVAILABLE',
      'Enquiry processing is temporarily unavailable. Please try again later.'
    );
  }

  const body = req.body as z.infer<typeof createInquirySchema>;
  const referenceCode = `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const inquiry = await InquiryModel.create({
    referenceCode,
    userId: req.authUser?.id || null,
    fullName: body.fullName,
    email: body.email.toLowerCase(),
    organizationName: body.organizationName || '',
    country: body.country,
    inquiryType: body.inquiryType,
    message: body.message,
    status: 'received',
  });

  sendSuccess(
    res,
    {
      inquiry: {
        id: inquiry._id,
        referenceCode: inquiry.referenceCode,
        status: inquiry.status,
        inquiryType: inquiry.inquiryType,
        createdAt: inquiry.createdAt,
      },
    },
    201
  );
}
