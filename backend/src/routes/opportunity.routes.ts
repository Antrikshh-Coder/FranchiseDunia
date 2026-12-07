import { Router } from 'express';
import {
  compareQuerySchema,
  createOpportunitySchema,
  handleCompareOpportunities,
  handleCreateOpportunity,
  handleGetOpportunityBySlug,
  handleListMyOpportunities,
  handleListOpportunities,
  listOpportunitiesQuerySchema,
} from '../controllers/opportunity.controller';
import { optionalAuth, requireAuth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// Static routes MUST be registered BEFORE dynamic /:slug route
router.get('/', validateRequest({ query: listOpportunitiesQuerySchema }), asyncHandler(handleListOpportunities));
router.get('/compare', validateRequest({ query: compareQuerySchema }), asyncHandler(handleCompareOpportunities));
router.get('/mine', requireAuth, asyncHandler(handleListMyOpportunities));
router.post('/', requireAuth, validateRequest({ body: createOpportunitySchema }), asyncHandler(handleCreateOpportunity));
router.get('/:slug', optionalAuth, asyncHandler(handleGetOpportunityBySlug));

export default router;
