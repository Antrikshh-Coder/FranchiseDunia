import { Router } from 'express';
import {
  getBusinessSales,
  getBusinessSaleById,
  createBusinessSale,
  updateBusinessSale,
} from '../controllers/businessSaleController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', getBusinessSales);
router.get('/:id', getBusinessSaleById);
router.post('/', authenticate, requireRole('business_seller', 'admin'), createBusinessSale);
router.put('/:id', authenticate, updateBusinessSale);

export default router;

