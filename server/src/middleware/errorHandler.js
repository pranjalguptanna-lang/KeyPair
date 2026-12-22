import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details;

  if (err instanceof ZodError) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = err.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (err?.name === 'ValidationError' && err?.errors) {
    statusCode = 400;
    code = 'DB_VALIDATION_ERROR';
    message = 'Database validation failed';
    details = Object.entries(err.errors).map(([path, fieldErr]) => ({
      path,
      message: fieldErr.message,
    }));
  } else if (err?.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `Invalid value for ${err.path}`;
  } else if (err?.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_KEY';
    const fields = Object.keys(err.keyPattern || {});
    message = fields.length
      ? `Duplicate value for: ${fields.join(', ')}`
      : 'A record with this unique value already exists';
    details = err.keyValue;
  } else if (err?.type === 'entity.parse.failed') {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Malformed JSON request body';
  }

  const isUnexpected = statusCode >= 500 && !err.isOperational;
  if (isUnexpected) {
    console.error('[error]', err);
    if (env.isProd) {
      message = 'Internal server error';
    }
  }

  const payload = {
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
      ...(!env.isProd && isUnexpected && err.stack ? { stack: err.stack } : {}),
    },
  };

  res.status(statusCode).json(payload);
}
