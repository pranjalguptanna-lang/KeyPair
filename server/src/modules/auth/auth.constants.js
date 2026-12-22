export const ROLES = Object.freeze({
  USER: 'USER',
  ADMIN: 'ADMIN',
});

export const ALL_ROLES = Object.freeze(Object.values(ROLES));

export const AUTH_ERROR_CODES = Object.freeze({
  AUTH_REQUIRED: 'AUTH_REQUIRED',
  AUTH_NOT_CONFIGURED: 'AUTH_NOT_CONFIGURED',
  AUTH_HANDLER_NOT_IMPLEMENTED: 'AUTH_HANDLER_NOT_IMPLEMENTED',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  FORBIDDEN: 'FORBIDDEN',
});

/**
 * Standard req.user shape expected by authMiddleware, requireVerifiedEmail,
 * requireRole, and all downstream KeyPair routes.
 *
 * @typedef {Object} AuthUser
 * @property {string} id
 * @property {string | import('mongoose').Types.ObjectId} [_id]
 * @property {string} email
 * @property {string} [name]
 * @property {'USER' | 'ADMIN'} role
 * @property {boolean} isEmailVerified
 */

export function getAuthCookieOptions(isProd = false) {
  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    path: '/',
  };
}
