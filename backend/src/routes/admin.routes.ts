import { Router } from 'express';
import {
  handleAdminAuditLogs,
  handleAdminListJurisdictions,
  handleAdminListVerifications,
  handleAdminOverview,
  handleAdminVerificationDecision,
  verificationDecisionSchema,
} from '../controllers/admin.controller';
import { requireAuth, requireRoles } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(requireAuth, requireRoles(['admin']));

router.get('/overview', asyncHandler(handleAdminOverview));
router.get('/verifications', asyncHandler(handleAdminListVerifications));
router.post(
  '/verifications/:id/decision',
  validateRequest({ body: verificationDecisionSchema }),
  asyncHandler(handleAdminVerificationDecision)
);
router.get('/investment-jurisdictions', asyncHandler(handleAdminListJurisdictions));
router.get('/audit-logs', asyncHandler(handleAdminAuditLogs));

export default router;
