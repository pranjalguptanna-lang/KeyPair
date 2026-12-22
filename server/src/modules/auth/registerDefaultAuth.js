import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { env } from '../../config/env.js';
import { EmailOtp, User } from '../../models/index.js';
import { sendOtpEmail } from '../../services/brevo.service.js';
import { AppError } from '../../utils/AppError.js';
import { getAuthCookieOptions, ROLES } from './auth.constants.js';
import {
  getAuthHandlersStatus,
  registerAuthHandlers,
} from './auth.handlers.js';
import { isAuthResolverConfigured, registerAuthResolver } from '../../middleware/auth.js';
import { signJwt, verifyJwt } from './jwt.js';
import { hashPassword, verifyPassword } from './password.js';

const OTP_TTL_MINUTES = 10;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const ACCESS_TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function getJwtSecret() {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (!secret) {
    throw new AppError(
      'JWT_SECRET is not configured in server/.env',
      500,
      'AUTH_CONFIG_MISSING'
    );
  }
  return secret;
}

function hashOtp(email, otp, purpose = 'EMAIL_VERIFY') {
  return createHmac('sha256', getJwtSecret())
    .update(`${email.toLowerCase()}:${purpose}:${otp}`)
    .digest('hex');
}

function generateSixDigitOtp() {
  return String(randomInt(100000, 1000000));
}

function toSafeAuthUser(userDoc) {
  return {
    id: String(userDoc._id),
    _id: userDoc._id,
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role || ROLES.USER,
    isEmailVerified: Boolean(userDoc.isEmailVerified),
    verifiedBadge: Boolean(userDoc.verifiedBadge),
    avatarUrl: userDoc.avatarUrl || '',
    bio: userDoc.bio || '',
    occupation: userDoc.occupation || '',
    city: userDoc.city || '',
    gender: userDoc.gender || 'PREFER_NOT_TO_SAY',
    lifestyle: userDoc.lifestyle ?? null,
  };
}

function setAuthCookie(res, userDoc) {
  const token = signJwt(
    {
      sub: String(userDoc._id),
      role: userDoc.role || ROLES.USER,
      typ: 'access',
    },
    getJwtSecret()
  );

  res.cookie(env.AUTH_COOKIE_NAME, token, {
    ...getAuthCookieOptions(env.isProd),
    maxAge: ACCESS_TOKEN_MAX_AGE_MS,
  });

  return token;
}

function extractToken(req) {
  const cookieToken = req.cookies?.[env.AUTH_COOKIE_NAME];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function issueAndSendOtp(userDoc, purpose = 'EMAIL_VERIFY') {
  const otp = generateSixDigitOtp();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + OTP_TTL_MINUTES * 60 * 1000);

  await EmailOtp.deleteMany({ email: userDoc.email, purpose });
  await EmailOtp.create({
    email: userDoc.email,
    purpose,
    userId: userDoc._id,
    otpHash: hashOtp(userDoc.email, otp, purpose),
    attempts: 0,
    lastSentAt: now,
    expiresAt,
  });

  await sendOtpEmail({
    toEmail: userDoc.email,
    toName: userDoc.name,
    otp,
    expiresInMinutes: OTP_TTL_MINUTES,
    purpose,
  });
}

/**
 * Wires the complete KeyPair Auth + Brevo Email OTP implementation
 * into the existing pluggable auth hooks without overwriting custom overrides.
 */
export function wireDefaultAuth() {
  if (!isAuthResolverConfigured()) {
    registerAuthResolver(async (req) => {
      const token = extractToken(req);
      if (!token) return null;

      const secret = (process.env.JWT_SECRET || '').trim();
      if (!secret) return null;

      const payload = verifyJwt(token, secret);
      if (!payload?.sub || payload.typ !== 'access') return null;

      const user = await User.findById(payload.sub);
      if (!user || !user.isActive) return null;

      return toSafeAuthUser(user);
    });
  }

  const status = getAuthHandlersStatus();
  const handlersToRegister = {};

  if (!status.register) {
    handlersToRegister.register = async (req, res) => {
      const { name, email, password, phone } = req.body;

      const existing = await User.findOne({ email });
      if (existing) {
        throw new AppError(
          'An account with this email already exists',
          409,
          'EMAIL_ALREADY_EXISTS'
        );
      }

      const passwordHash = await hashPassword(password);
      const user = await User.create({
        name,
        email,
        phone,
        passwordHash,
        role: ROLES.USER,
        isEmailVerified: false,
        verifiedBadge: false,
      });

      const token = setAuthCookie(res, user);

      let otpSent = true;
      let otpWarning = null;
      try {
        await issueAndSendOtp(user);
      } catch (err) {
        otpSent = false;
        otpWarning = err.message || 'Could not send OTP email right now. Please click Resend OTP.';
      }

      return res.status(201).json({
        success: true,
        data: {
          user: toSafeAuthUser(user),
          token,
          otpSent,
          ...(otpWarning ? { message: otpWarning } : {}),
        },
      });
    };
  }

  if (!status.login) {
    handlersToRegister.login = async (req, res) => {
      const { email, password } = req.body;

      const user = await User.findOne({ email }).select('+passwordHash');
      if (!user || !user.passwordHash || !user.isActive) {
        throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
      }

      const ok = await verifyPassword(password, user.passwordHash);
      if (!ok) {
        throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
      }

      const token = setAuthCookie(res, user);

      return res.status(200).json({
        success: true,
        data: {
          user: toSafeAuthUser(user),
          token,
        },
      });
    };
  }

  if (!status.verifyEmailOtp) {
    handlersToRegister.verifyEmailOtp = async (req, res) => {
      const { email, otp } = req.body;
      const purpose = 'EMAIL_VERIFY';

      const record = await EmailOtp.findOne({ email, purpose }).sort({ createdAt: -1 });
      if (!record) {
        throw new AppError(
          'No active OTP found for this email. Please request a new code.',
          400,
          'OTP_NOT_FOUND'
        );
      }

      if (record.expiresAt.getTime() <= Date.now()) {
        await EmailOtp.deleteMany({ email, purpose });
        throw new AppError(
          'This OTP has expired. Please request a new code.',
          400,
          'OTP_EXPIRED'
        );
      }

      if (record.attempts >= OTP_MAX_ATTEMPTS) {
        await EmailOtp.deleteMany({ email, purpose });
        throw new AppError(
          'Too many invalid attempts. Please request a new OTP.',
          429,
          'OTP_TOO_MANY_ATTEMPTS'
        );
      }

      const providedHash = Buffer.from(hashOtp(email, otp, purpose), 'hex');
      const storedHash = Buffer.from(record.otpHash, 'hex');
      const isMatch =
        providedHash.length === storedHash.length && timingSafeEqual(providedHash, storedHash);

      if (!isMatch) {
        record.attempts += 1;
        await record.save();
        throw new AppError('Incorrect OTP code. Please try again.', 400, 'INVALID_OTP', {
          attemptsRemaining: Math.max(0, OTP_MAX_ATTEMPTS - record.attempts),
        });
      }

      const user = await User.findById(record.userId);
      if (!user) {
        throw new AppError('Account not found', 404, 'USER_NOT_FOUND');
      }

      user.isEmailVerified = true;
      user.verifiedBadge = true;
      await user.save();
      await EmailOtp.deleteMany({ email, purpose });

      const token = setAuthCookie(res, user);

      return res.status(200).json({
        success: true,
        data: {
          verified: true,
          user: toSafeAuthUser(user),
          token,
        },
      });
    };
  }

  if (!status.resendEmailOtp) {
    handlersToRegister.resendEmailOtp = async (req, res) => {
      const { email } = req.body;
      const purpose = 'EMAIL_VERIFY';
      const user = await User.findOne({ email });

      // Neutral response avoids revealing whether an email is registered.
      if (!user || user.isEmailVerified || !user.isActive) {
        return res.status(200).json({
          success: true,
          data: { sent: true },
        });
      }

      const latest = await EmailOtp.findOne({ email, purpose }).sort({ createdAt: -1 });
      if (latest) {
        const elapsed = Date.now() - latest.lastSentAt.getTime();
        if (elapsed < OTP_RESEND_COOLDOWN_MS) {
          const retryAfterSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
          throw new AppError(
            `Please wait ${retryAfterSeconds}s before requesting another OTP.`,
            429,
            'OTP_COOLDOWN',
            { retryAfterSeconds }
          );
        }
      }

      await issueAndSendOtp(user, purpose);

      return res.status(200).json({
        success: true,
        data: { sent: true },
      });
    };
  }

  if (!status.forgotPassword) {
    handlersToRegister.forgotPassword = async (req, res) => {
      const { email } = req.body;
      const purpose = 'PASSWORD_RESET';
      const user = await User.findOne({ email });

      // Neutral response prevents account enumeration.
      if (!user || !user.isActive) {
        return res.status(200).json({
          success: true,
          data: { sent: true },
        });
      }

      const latest = await EmailOtp.findOne({ email, purpose }).sort({ createdAt: -1 });
      if (latest) {
        const elapsed = Date.now() - latest.lastSentAt.getTime();
        if (elapsed < OTP_RESEND_COOLDOWN_MS) {
          const retryAfterSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
          throw new AppError(
            `Please wait ${retryAfterSeconds}s before requesting another reset code.`,
            429,
            'OTP_COOLDOWN',
            { retryAfterSeconds }
          );
        }
      }

      await issueAndSendOtp(user, purpose);

      return res.status(200).json({
        success: true,
        data: { sent: true },
      });
    };
  }

  if (!status.resetPassword) {
    handlersToRegister.resetPassword = async (req, res) => {
      const { email, otp, newPassword } = req.body;
      const purpose = 'PASSWORD_RESET';

      const record = await EmailOtp.findOne({ email, purpose }).sort({ createdAt: -1 });
      if (!record) {
        throw new AppError(
          'No active password reset code found. Please request a new code.',
          400,
          'OTP_NOT_FOUND'
        );
      }

      if (record.expiresAt.getTime() <= Date.now()) {
        await EmailOtp.deleteMany({ email, purpose });
        throw new AppError(
          'This reset code has expired. Please request a new one.',
          400,
          'OTP_EXPIRED'
        );
      }

      if (record.attempts >= OTP_MAX_ATTEMPTS) {
        await EmailOtp.deleteMany({ email, purpose });
        throw new AppError(
          'Too many invalid attempts. Please request a new reset code.',
          429,
          'OTP_TOO_MANY_ATTEMPTS'
        );
      }

      const providedHash = Buffer.from(hashOtp(email, otp, purpose), 'hex');
      const storedHash = Buffer.from(record.otpHash, 'hex');
      const isMatch =
        providedHash.length === storedHash.length && timingSafeEqual(providedHash, storedHash);

      if (!isMatch) {
        record.attempts += 1;
        await record.save();
        throw new AppError('Incorrect reset code. Please try again.', 400, 'INVALID_OTP', {
          attemptsRemaining: Math.max(0, OTP_MAX_ATTEMPTS - record.attempts),
        });
      }

      const user = await User.findById(record.userId);
      if (!user || !user.isActive) {
        throw new AppError('Account not found', 404, 'USER_NOT_FOUND');
      }

      user.passwordHash = await hashPassword(newPassword);
      await user.save();
      await EmailOtp.deleteMany({ email, purpose });

      return res.status(200).json({
        success: true,
        data: { reset: true },
      });
    };
  }

  if (Object.keys(handlersToRegister).length > 0) {
    registerAuthHandlers(handlersToRegister);
  }
}
