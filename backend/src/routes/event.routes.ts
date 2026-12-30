import { Router } from 'express';
import {
  createEventSchema,
  handleCreateEvent,
  handleGetEventBySlug,
  handleListEvents,
  handleListMyEvents,
  handleListMyRegistrations,
  handleRegisterForEvent,
  handleUpdateEvent,
  listEventsQuerySchema,
  registerEventSchema,
  updateEventSchema,
} from '../controllers/event.controller';
import { optionalAuth, requireAuth, requireRoles, requireVerifiedEmail } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// Static routes MUST be registered BEFORE dynamic /:slug
router.get('/', validateRequest({ query: listEventsQuerySchema }), asyncHandler(handleListEvents));
router.get('/mine', requireAuth, asyncHandler(handleListMyEvents));
router.get('/registrations/mine', requireAuth, asyncHandler(handleListMyRegistrations));
router.post(
  '/',
  requireAuth,
  requireRoles(['event_organiser', 'franchise_brand', 'admin']),
  requireVerifiedEmail,
  validateRequest({ body: createEventSchema }),
  asyncHandler(handleCreateEvent)
);
router.post(
  '/:id/register',
  requireAuth,
  requireVerifiedEmail,
  validateRequest({ body: registerEventSchema }),
  asyncHandler(handleRegisterForEvent)
);
router.patch(
  '/:id',
  requireAuth,
  validateRequest({ body: updateEventSchema }),
  asyncHandler(handleUpdateEvent)
);
router.get('/:slug', optionalAuth, asyncHandler(handleGetEventBySlug));

export default router;
