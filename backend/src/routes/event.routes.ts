import { Router } from 'express';
import {
  createEventSchema,
  handleCreateEvent,
  handleGetEventBySlug,
  handleListEvents,
  handleListMyRegistrations,
  handleRegisterForEvent,
  listEventsQuerySchema,
  registerEventSchema,
} from '../controllers/event.controller';
import { optionalAuth, requireAuth, requireRoles } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// Static routes MUST be registered BEFORE dynamic /:slug
router.get('/', validateRequest({ query: listEventsQuerySchema }), asyncHandler(handleListEvents));
router.get('/registrations/mine', requireAuth, asyncHandler(handleListMyRegistrations));
router.post(
  '/',
  requireAuth,
  requireRoles(['event_organiser', 'franchise_brand', 'admin']),
  validateRequest({ body: createEventSchema }),
  asyncHandler(handleCreateEvent)
);
router.post(
  '/:id/register',
  requireAuth,
  validateRequest({ body: registerEventSchema }),
  asyncHandler(handleRegisterForEvent)
);
router.get('/:slug', optionalAuth, asyncHandler(handleGetEventBySlug));

export default router;
