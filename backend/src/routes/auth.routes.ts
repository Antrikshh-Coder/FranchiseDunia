import { Router } from 'express';
import {
  forgotPasswordSchema,
  handleForgotPassword,
  handleGetMe,
  handleLogin,
  handleLogout,
  handleRegister,
  handleResendVerification,
  handleResetPassword,
  handleUpdateProfile,
  handleVerifyEmail,
  loginBodySchema,
  oneTimeTokenSchema,
  registerBodySchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import {
  accountEmailLimiter,
  loginEmailLimiter,
  loginIpLimiter,
  registerLimiter,
} from '../middleware/rateLimit';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post('/register', registerLimiter, validateRequest({ body: registerBodySchema }), asyncHandler(handleRegister));
router.post(
  '/login',
  loginIpLimiter,
  loginEmailLimiter,
  validateRequest({ body: loginBodySchema }),
  asyncHandler(handleLogin)
);
router.post('/logout', asyncHandler(handleLogout));
router.get('/me', requireAuth, asyncHandler(handleGetMe));
router.patch(
  '/profile',
  requireAuth,
  validateRequest({ body: updateProfileSchema }),
  asyncHandler(handleUpdateProfile)
);
router.post(
  '/verify-email',
  validateRequest({ body: oneTimeTokenSchema }),
  asyncHandler(handleVerifyEmail)
);
router.post(
  '/resend-verification',
  accountEmailLimiter,
  requireAuth,
  asyncHandler(handleResendVerification)
);
router.post(
  '/forgot-password',
  accountEmailLimiter,
  validateRequest({ body: forgotPasswordSchema }),
  asyncHandler(handleForgotPassword)
);
router.post(
  '/reset-password',
  validateRequest({ body: resetPasswordSchema }),
  asyncHandler(handleResetPassword)
);

export default router;
