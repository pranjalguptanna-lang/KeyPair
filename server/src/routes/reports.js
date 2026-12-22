import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequest } from '../middleware/validate.js';
import { authMiddleware, requireVerifiedEmail } from '../middleware/auth.js';
import { createReportSchema, idParamSchema } from '../validators/index.js';
import { createListingReport } from '../controllers/moderation.controller.js';

const router = Router();

router.post(
  '/listings/:id',
  authMiddleware,
  requireVerifiedEmail,
  validateRequest({ params: idParamSchema, body: createReportSchema }),
  asyncHandler(createListingReport)
);

export default router;
