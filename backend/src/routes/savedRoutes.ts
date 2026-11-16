import { Router } from 'express';
import { toggleSaveListing, getMySavedListings } from '../controllers/savedController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/toggle', authenticate, toggleSaveListing);
router.get('/my', authenticate, getMySavedListings);

export default router;

