import { Router } from 'express';
import { getEvents, getEventById, createEvent } from '../controllers/eventController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', getEvents);
router.get('/:id', getEventById);
router.post('/', authenticate, requireRole('event_organizer', 'admin'), createEvent);

export default router;

