import { AppError } from '../utils/AppError.js';
import { AUTH_ERROR_CODES, ALL_ROLES } from '../modules/auth/auth.constants.js';

/**
 * Pluggable resolver function supplied by your manual auth module.
 * Signature: async (req) => AuthUser | null
 *
 * Expected AuthUser shape:
 * {
 *   id: string,
 *   _id?: string | ObjectId,
 *   email: string,
 *   name?: string,
 *   role: 'USER' | 'ADMIN',
 *   isEmailVerified: boolean
 * }
 */
let authResolver = null;

export function registerAuthResolver(fn) {
  if (fn !== null && typeof fn !== 'function') {
    throw new TypeError('Auth resolver must be a function or null');
  }
  authResolver = fn;
}

export function isAuthResolverConfigured() {
  return typeof authResolver === 'function';
}

function normalizeUser(rawUser) {
  if (!rawUser || typeof rawUser !== 'object') return null;

  const id = rawUser.id ?? (rawUser._id != null ? String(rawUser._id) : null);
  if (!id || !rawUser.email) return null;

  const role = typeof rawUser.role === 'string' ? rawUser.role.toUpperCase() : 'USER';
  return {
    ...rawUser,
    id: String(id),
    _id: rawUser._id ?? String(id),
    role: ALL_ROLES.includes(role) ? role : 'USER',
    isEmailVerified: Boolean(rawUser.isEmailVerified),
  };
}

/**
 * Requires an authenticated request with a populated req.user.
 * - If req.user is already set by upstream middleware, normalizes and continues.
 * - Otherwise calls the resolver registered via registerAuthResolver().
 * - Fails closed with 501 if no resolver is registered, or 401 if unauthenticated.
 */
export async function authMiddleware(req, _res, next) {
  try {
    if (req.user) {
      const normalized = normalizeUser(req.user);
      if (!normalized) {
        return next(
          new AppError('Invalid authenticated user context', 401, AUTH_ERROR_CODES.AUTH_REQUIRED)
        );
      }
      req.user = normalized;
      return next();
    }

    if (!authResolver) {
      return next(
        new AppError(
          'Authentication middleware is not configured yet. Plug in your auth resolver via registerAuthResolver().',
          501,
          AUTH_ERROR_CODES.AUTH_NOT_CONFIGURED
        )
      );
    }

    const resolved = await authResolver(req);
    const normalized = normalizeUser(resolved);

    if (!normalized) {
      return next(
        new AppError('Authentication required', 401, AUTH_ERROR_CODES.AUTH_REQUIRED)
      );
    }

    req.user = normalized;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Soft auth check for public endpoints (e.g., Explore) that optionally personalize
 * results such as compatibility scores when a user is signed in.
 */
export async function optionalAuthMiddleware(req, _res, next) {
  try {
    if (req.user) {
      req.user = normalizeUser(req.user);
      return next();
    }

    if (!authResolver) {
      req.user = null;
      return next();
    }

    const resolved = await authResolver(req);
    req.user = normalizeUser(resolved);
    return next();
  } catch (_err) {
    req.user = null;
    return next();
  }
}

/**
 * Blocks access unless req.user exists AND req.user.isEmailVerified is true.
 * Intended to run after authMiddleware.
 */
export function requireVerifiedEmail(req, _res, next) {
  if (!req.user) {
    return next(
      new AppError('Authentication required', 401, AUTH_ERROR_CODES.AUTH_REQUIRED)
    );
  }

  if (!req.user.isEmailVerified) {
    return next(
      new AppError(
        'Please verify your email address via OTP before performing this action.',
        403,
        AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED
      )
    );
  }

  return next();
}

/**
 * Role guard expecting req.user.role to match one of the allowed roles.
 * Example: requireRole('ADMIN')
 */
export function requireRole(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((role) => String(role).toUpperCase());

  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError('Authentication required', 401, AUTH_ERROR_CODES.AUTH_REQUIRED)
      );
    }

    const userRole = String(req.user.role || '').toUpperCase();
    if (!normalizedAllowed.includes(userRole)) {
      return next(
        new AppError(
          'You do not have permission to access this resource.',
          403,
          AUTH_ERROR_CODES.FORBIDDEN
        )
      );
    }

    return next();
  };
}
