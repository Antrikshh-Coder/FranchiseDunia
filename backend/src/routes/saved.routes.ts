import { Router } from 'express';
import {
  handleListSaved,
  handleRemoveSaved,
  handleSaveItem,
  saveItemSchema,
} from '../controllers/saved.controller';
import { requireAuth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/', requireAuth, asyncHandler(handleListSaved));
router.post('/', requireAuth, validateRequest({ body: saveItemSchema }), asyncHandler(handleSaveItem));
router.delete('/:targetType/:targetId', requireAuth, asyncHandler(handleRemoveSaved));

export default router;
