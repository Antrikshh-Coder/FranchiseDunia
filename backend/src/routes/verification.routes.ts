import { Router } from 'express';
import {
  handleListMyVerifications,
  handleSubmitVerification,
  submitVerificationSchema,
} from '../controllers/verification.controller';
import { requireAuth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/mine', requireAuth, asyncHandler(handleListMyVerifications));
router.post(
  '/',
  requireAuth,
  validateRequest({ body: submitVerificationSchema }),
  asyncHandler(handleSubmitVerification)
);

export default router;
