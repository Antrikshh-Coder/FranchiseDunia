import { Router } from 'express';
import {
  handleGetLogoUploadStatus,
  handleRemoveLogo,
  handleRequestLogoUpload,
  handleSaveLogo,
  saveLogoSchema,
} from '../controllers/organization.controller';
import { requireAuth, requireVerifiedEmail } from '../middleware/auth';
import { logoUploadLimiter } from '../middleware/rateLimit';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/logo-upload', requireAuth, asyncHandler(handleGetLogoUploadStatus));
router.post(
  '/:id/logo-upload',
  requireAuth,
  requireVerifiedEmail,
  logoUploadLimiter,
  asyncHandler(handleRequestLogoUpload)
);
router.put(
  '/:id/logo',
  requireAuth,
  requireVerifiedEmail,
  validateRequest({ body: saveLogoSchema }),
  asyncHandler(handleSaveLogo)
);
router.delete('/:id/logo', requireAuth, asyncHandler(handleRemoveLogo));

export default router;
