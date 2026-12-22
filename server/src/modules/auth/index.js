export {
  ROLES,
  ALL_ROLES,
  AUTH_ERROR_CODES,
  getAuthCookieOptions,
} from './auth.constants.js';

export {
  registerSchema,
  loginSchema,
  verifyEmailOtpSchema,
  resendEmailOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.schemas.js';

export {
  registerAuthHandlers,
  resetAuthHandlers,
  getAuthHandlers,
  getAuthHandlersStatus,
} from './auth.handlers.js';

export {
  registerAuthResolver,
  isAuthResolverConfigured,
  authMiddleware,
  optionalAuthMiddleware,
  requireVerifiedEmail,
  requireRole,
} from '../../middleware/auth.js';
