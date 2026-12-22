import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';
import { authMiddleware, isAuthResolverConfigured } from '../middleware/auth.js';
import { getAuthHandlers, getAuthHandlersStatus } from '../modules/auth/auth.handlers.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendEmailOtpSchema,
  resetPasswordSchema,
  verifyEmailOtpSchema,
} from '../modules/auth/auth.schemas.js';

const router = Router();

/**
 * Lightweight integration status check (safe to expose; contains no secrets).
 */
router.get('/status', (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      resolverConfigured: isAuthResolverConfigured(),
      handlers: getAuthHandlersStatus(),
    },
  });
});

router.post(
  '/register',
  authLimiter,
  validateRequest({ body: registerSchema }),
  asyncHandler((req, res, next) => getAuthHandlers().register(req, res, next))
);

router.post(
  '/login',
  authLimiter,
  validateRequest({ body: loginSchema }),
  asyncHandler((req, res, next) => getAuthHandlers().login(req, res, next))
);

router.post(
  '/logout',
  asyncHandler((req, res, next) => getAuthHandlers().logout(req, res, next))
);

router.get(
  '/me',
  authMiddleware,
  asyncHandler((req, res, next) => getAuthHandlers().me(req, res, next))
);

router.post(
  '/verify-email-otp',
  authLimiter,
  validateRequest({ body: verifyEmailOtpSchema }),
  asyncHandler((req, res, next) => getAuthHandlers().verifyEmailOtp(req, res, next))
);

router.post(
  '/resend-email-otp',
  authLimiter,
  validateRequest({ body: resendEmailOtpSchema }),
  asyncHandler((req, res, next) => getAuthHandlers().resendEmailOtp(req, res, next))
);

router.post(
  '/forgot-password',
  authLimiter,
  validateRequest({ body: forgotPasswordSchema }),
  asyncHandler((req, res, next) => getAuthHandlers().forgotPassword(req, res, next))
);

router.post(
  '/reset-password',
  authLimiter,
  validateRequest({ body: resetPasswordSchema }),
  asyncHandler((req, res, next) => getAuthHandlers().resetPassword(req, res, next))
);

export default router;
