import { AppError } from '../../utils/AppError.js';
import { AUTH_ERROR_CODES, getAuthCookieOptions } from './auth.constants.js';
import { env } from '../../config/env.js';

function notImplemented(actionName) {
  return async () => {
    throw new AppError(
      `Auth handler "${actionName}" is not wired yet. Plug your manual auth/OTP implementation in via registerAuthHandlers().`,
      501,
      AUTH_ERROR_CODES.AUTH_HANDLER_NOT_IMPLEMENTED,
      { handler: actionName }
    );
  };
}

/**
 * Default auth/OTP route handlers.
 * Your manual Auth + Brevo Email OTP module can override any or all of these
 * via registerAuthHandlers({ register, login, logout, me, verifyEmailOtp, resendEmailOtp }).
 */
const defaultHandlers = {
  register: notImplemented('register'),
  login: notImplemented('login'),
  logout: async (_req, res) => {
    res.clearCookie(env.AUTH_COOKIE_NAME, getAuthCookieOptions(env.isProd));
    return res.status(200).json({
      success: true,
      data: { loggedOut: true },
    });
  },
  me: async (req, res) => {
    return res.status(200).json({
      success: true,
      data: { user: req.user },
    });
  },
  verifyEmailOtp: notImplemented('verifyEmailOtp'),
  resendEmailOtp: notImplemented('resendEmailOtp'),
  forgotPassword: notImplemented('forgotPassword'),
  resetPassword: notImplemented('resetPassword'),
};

const activeHandlers = { ...defaultHandlers };
const customHandlerNames = new Set();

export function registerAuthHandlers(overrides = {}) {
  for (const [key, fn] of Object.entries(overrides)) {
    if (!(key in defaultHandlers)) {
      throw new TypeError(`Unknown auth handler hook: "${key}"`);
    }
    if (typeof fn !== 'function') {
      throw new TypeError(`Auth handler "${key}" must be a function`);
    }
    activeHandlers[key] = fn;
    customHandlerNames.add(key);
  }
}

export function resetAuthHandlers() {
  Object.assign(activeHandlers, defaultHandlers);
  customHandlerNames.clear();
}

export function getAuthHandlers() {
  return activeHandlers;
}

export function getAuthHandlersStatus() {
  return {
    register: customHandlerNames.has('register'),
    login: customHandlerNames.has('login'),
    logout: customHandlerNames.has('logout'),
    me: customHandlerNames.has('me'),
    verifyEmailOtp: customHandlerNames.has('verifyEmailOtp'),
    resendEmailOtp: customHandlerNames.has('resendEmailOtp'),
    forgotPassword: customHandlerNames.has('forgotPassword'),
    resetPassword: customHandlerNames.has('resetPassword'),
  };
}
