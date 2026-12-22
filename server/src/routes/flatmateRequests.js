import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequest } from '../middleware/validate.js';
import {
  authMiddleware,
  optionalAuthMiddleware,
  requireVerifiedEmail,
} from '../middleware/auth.js';
import {
  createFlatmateRequestSchema,
  flatmateRequestQuerySchema,
  idParamSchema,
  updateFlatmateRequestSchema,
} from '../validators/index.js';
import {
  createFlatmateRequest,
  deleteFlatmateRequest,
  getFlatmateRequestById,
  listFlatmateRequests,
  listMyFlatmateRequests,
  updateFlatmateRequest,
} from '../controllers/flatmateRequests.controller.js';

const router = Router();

router.get(
  '/',
  optionalAuthMiddleware,
  validateRequest({ query: flatmateRequestQuerySchema }),
  asyncHandler(listFlatmateRequests)
);

router.get('/mine', authMiddleware, asyncHandler(listMyFlatmateRequests));

router.get(
  '/:id',
  optionalAuthMiddleware,
  validateRequest({ params: idParamSchema }),
  asyncHandler(getFlatmateRequestById)
);

router.post(
  '/',
  authMiddleware,
  requireVerifiedEmail,
  validateRequest({ body: createFlatmateRequestSchema }),
  asyncHandler(createFlatmateRequest)
);

router.patch(
  '/:id',
  authMiddleware,
  requireVerifiedEmail,
  validateRequest({ params: idParamSchema, body: updateFlatmateRequestSchema }),
  asyncHandler(updateFlatmateRequest)
);

router.delete(
  '/:id',
  authMiddleware,
  requireVerifiedEmail,
  validateRequest({ params: idParamSchema }),
  asyncHandler(deleteFlatmateRequest)
);

export default router;
