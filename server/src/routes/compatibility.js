import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequest } from '../middleware/validate.js';
import { authMiddleware } from '../middleware/auth.js';
import { objectIdSchema } from '../validators/common.js';
import { getCompatibilityBreakdown } from '../controllers/connections.controller.js';

const router = Router();

const compatibilityParamsSchema = z.object({
  targetType: z.enum(['LISTING', 'FLATMATE_REQUEST', 'listing', 'flatmate_request']),
  targetId: objectIdSchema,
});

router.get(
  '/:targetType/:targetId',
  authMiddleware,
  validateRequest({ params: compatibilityParamsSchema }),
  asyncHandler(getCompatibilityBreakdown)
);

export default router;
