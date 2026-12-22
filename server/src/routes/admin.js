import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequest } from '../middleware/validate.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import {
  idParamSchema,
  moderationReportQuerySchema,
  resolveReportSchema,
} from '../validators/index.js';
import {
  getAdminStats,
  listFlaggedListings,
  listModerationReports,
  resolveModerationReport,
} from '../controllers/moderation.controller.js';

const router = Router();

router.use(authMiddleware, requireRole('ADMIN'));

router.get('/stats', asyncHandler(getAdminStats));

router.get(
  '/reports',
  validateRequest({ query: moderationReportQuerySchema }),
  asyncHandler(listModerationReports)
);

router.get('/flagged-listings', asyncHandler(listFlaggedListings));

router.patch(
  '/reports/:id/resolve',
  validateRequest({ params: idParamSchema, body: resolveReportSchema }),
  asyncHandler(resolveModerationReport)
);

export default router;
