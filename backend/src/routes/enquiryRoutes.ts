import { Router } from 'express';
import {
  createEnquiry,
  getMySentEnquiries,
  getReceivedEnquiries,
  updateEnquiryStatus,
} from '../controllers/enquiryController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, createEnquiry);
router.get('/my-sent', authenticate, getMySentEnquiries);
router.get('/received', authenticate, getReceivedEnquiries);
router.put('/:id/status', authenticate, updateEnquiryStatus);

export default router;

