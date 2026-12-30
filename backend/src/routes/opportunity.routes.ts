import { Router } from 'express';
import {
  compareQuerySchema,
  createOpportunitySchema,
  handleCompareOpportunities,
  handleCreateOpportunity,
  handleGetOpportunityBySlug,
  handleListMyOpportunities,
  handleListOpportunities,
  handleUpdateOpportunity,
  handleUpdateOpportunityStatus,
  listOpportunitiesQuerySchema,
  updateOpportunitySchema,
  updateOpportunityStatusSchema,
} from '../controllers/opportunity.controller';
import { createReportSchema, handleReportOpportunity } from '../controllers/report.controller';
import { optionalAuth, requireAuth, requireVerifiedEmail } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// Static routes MUST be registered BEFORE dynamic /:slug route
router.get('/', validateRequest({ query: listOpportunitiesQuerySchema }), asyncHandler(handleListOpportunities));
router.get('/compare', validateRequest({ query: compareQuerySchema }), asyncHandler(handleCompareOpportunities));
router.get('/mine', requireAuth, asyncHandler(handleListMyOpportunities));
router.post(
  '/',
  requireAuth,
  requireVerifiedEmail,
  validateRequest({ body: createOpportunitySchema }),
  asyncHandler(handleCreateOpportunity)
);
router.patch(
  '/:id/status',
  requireAuth,
  validateRequest({ body: updateOpportunityStatusSchema }),
  asyncHandler(handleUpdateOpportunityStatus)
);
router.patch(
  '/:id',
  requireAuth,
  validateRequest({ body: updateOpportunitySchema }),
  asyncHandler(handleUpdateOpportunity)
);
router.post(
  '/:id/report',
  requireAuth,
  validateRequest({ body: createReportSchema }),
  asyncHandler(handleReportOpportunity)
);
router.get('/:slug', optionalAuth, asyncHandler(handleGetOpportunityBySlug));

export default router;
