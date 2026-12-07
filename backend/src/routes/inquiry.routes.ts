import { Router } from 'express';
import { createInquirySchema, handleCreateInquiry } from '../controllers/inquiry.controller';
import { optionalAuth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post(
  '/',
  optionalAuth,
  validateRequest({ body: createInquirySchema }),
  asyncHandler(handleCreateInquiry)
);

export default router;
