import { Router } from 'express';
import {
  getFranchises,
  getFranchiseById,
  createFranchise,
  updateFranchise,
  deleteFranchise,
} from '../controllers/franchiseController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', getFranchises);
router.get('/:id', getFranchiseById);
router.post('/', authenticate, requireRole('franchise_brand', 'admin'), createFranchise);
router.put('/:id', authenticate, updateFranchise);
router.delete('/:id', authenticate, deleteFranchise);

export default router;

