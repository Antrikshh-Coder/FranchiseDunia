import { Router } from 'express';
import {
  handleGetMe,
  handleLogin,
  handleLogout,
  handleRegister,
  handleUpdateProfile,
  loginBodySchema,
  registerBodySchema,
  updateProfileSchema,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post('/register', validateRequest({ body: registerBodySchema }), asyncHandler(handleRegister));
router.post('/login', validateRequest({ body: loginBodySchema }), asyncHandler(handleLogin));
router.post('/logout', handleLogout);
router.get('/me', requireAuth, asyncHandler(handleGetMe));
router.patch(
  '/profile',
  requireAuth,
  validateRequest({ body: updateProfileSchema }),
  asyncHandler(handleUpdateProfile)
);

export default router;
