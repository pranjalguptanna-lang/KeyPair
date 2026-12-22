import { Router } from 'express';
import { getDBStatus } from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/', (_req, res) => {
  const database = getDBStatus();

  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      service: 'pg-coliving-api',
      environment: env.NODE_ENV,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database,
    },
  });
});

export default router;
