import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { AppError } from './utils/AppError.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { wireDefaultAuth } from './modules/auth/registerDefaultAuth.js';
import apiRouter from './routes/index.js';

export function createApp() {
  wireDefaultAuth();
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  // CORS with credentials for HttpOnly cookie auth
  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server, curl, and Postman requests without an Origin header
        if (!origin || env.allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new AppError(`CORS blocked for origin: ${origin}`, 403, 'CORS_BLOCKED'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  if (!env.isTest) {
    app.use(morgan(env.isProd ? 'combined' : 'dev'));
  }

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser(env.COOKIE_SECRET || undefined));

  // Global rate limit for API routes
  app.use('/api', apiLimiter);

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      data: {
        name: 'PG, Co-Living & Flatmate Finder API',
        health: '/api/health',
      },
    });
  });

  app.use('/api', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
