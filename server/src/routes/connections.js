import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequest } from '../middleware/validate.js';
import { authMiddleware, requireVerifiedEmail } from '../middleware/auth.js';
import {
  connectionQuerySchema,
  createConnectionSchema,
  idParamSchema,
  respondConnectionSchema,
} from '../validators/index.js';
import {
  createConnection,
  getConnectionById,
  listConnections,
  respondToConnection,
} from '../controllers/connections.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/', validateRequest({ query: connectionQuerySchema }), asyncHandler(listConnections));

router.get('/:id', validateRequest({ params: idParamSchema }), asyncHandler(getConnectionById));

router.post(
  '/',
  requireVerifiedEmail,
  validateRequest({ body: createConnectionSchema }),
  asyncHandler(createConnection)
);

router.patch(
  '/:id/respond',
  requireVerifiedEmail,
  validateRequest({ params: idParamSchema, body: respondConnectionSchema }),
  asyncHandler(respondToConnection)
);

export default router;
