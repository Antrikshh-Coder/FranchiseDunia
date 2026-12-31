import { Router } from 'express';
import {
  handleAdminAuditLogs,
  handleAdminListJurisdictions,
  handleAdminListVerifications,
  handleAdminOverview,
  handleAdminUpdateJurisdiction,
  handleAdminVerificationDecision,
  updateJurisdictionSchema,
  verificationDecisionSchema,
} from '../controllers/admin.controller';
import {
  adminEventsQuerySchema,
  adminOpportunitiesQuerySchema,
  handleAdminEventDecision,
  handleAdminListEvents,
  handleAdminListOpportunities,
  handleAdminOpportunityDecision,
  moderationDecisionSchema,
} from '../controllers/moderation.controller';
import {
  handleAdminListReports,
  handleAdminResolveReport,
  listReportsQuerySchema,
  resolveReportSchema,
} from '../controllers/report.controller';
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
router.put(
  '/investment-jurisdictions/:countryCode',
  validateRequest({ body: updateJurisdictionSchema }),
  asyncHandler(handleAdminUpdateJurisdiction)
);
router.get('/audit-logs', asyncHandler(handleAdminAuditLogs));

router.get(
  '/opportunities',
  validateRequest({ query: adminOpportunitiesQuerySchema }),
  asyncHandler(handleAdminListOpportunities)
);
router.post(
  '/opportunities/:id/decision',
  validateRequest({ body: moderationDecisionSchema }),
  asyncHandler(handleAdminOpportunityDecision)
);
router.get(
  '/events',
  validateRequest({ query: adminEventsQuerySchema }),
  asyncHandler(handleAdminListEvents)
);
router.post(
  '/events/:id/decision',
  validateRequest({ body: moderationDecisionSchema }),
  asyncHandler(handleAdminEventDecision)
);
router.get(
  '/reports',
  validateRequest({ query: listReportsQuerySchema }),
  asyncHandler(handleAdminListReports)
);
router.post(
  '/reports/:id/resolve',
  validateRequest({ body: resolveReportSchema }),
  asyncHandler(handleAdminResolveReport)
);

export default router;
