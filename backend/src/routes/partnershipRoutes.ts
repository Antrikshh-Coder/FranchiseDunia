import { Router } from 'express';
import {
  getPartnerships,
  getPartnershipById,
  createPartnership,
} from '../controllers/partnershipController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', getPartnerships);
router.get('/:id', getPartnershipById);
router.post('/', authenticate, requireRole('entrepreneur', 'admin'), createPartnership);

export default router;

