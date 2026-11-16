import { Router } from 'express';
import {
  getOverviewStats,
  getPendingListings,
  updateListingApproval,
  verifyBrand,
  getUsersList,
  toggleUserStatus,
  getAuditLogs,
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/overview', getOverviewStats);
router.get('/pending', getPendingListings);
router.put('/approval/:type/:id', updateListingApproval);
router.put('/brand-verify/:id', verifyBrand);
router.get('/users', getUsersList);
router.put('/users/:id/status', toggleUserStatus);
router.get('/audit-logs', getAuditLogs);

export default router;

