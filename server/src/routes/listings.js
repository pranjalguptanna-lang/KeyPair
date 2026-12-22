import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequest } from '../middleware/validate.js';
import {
  authMiddleware,
  optionalAuthMiddleware,
  requireVerifiedEmail,
} from '../middleware/auth.js';
import {
  createListingSchema,
  idParamSchema,
  listingQuerySchema,
  updateListingSchema,
} from '../validators/index.js';
import {
  createListing,
  deleteListing,
  getListingById,
  listListings,
  listMyListings,
  updateListing,
} from '../controllers/listings.controller.js';

const router = Router();

router.get(
  '/',
  optionalAuthMiddleware,
  validateRequest({ query: listingQuerySchema }),
  asyncHandler(listListings)
);

router.get('/mine', authMiddleware, asyncHandler(listMyListings));

router.get(
  '/:id',
  optionalAuthMiddleware,
  validateRequest({ params: idParamSchema }),
  asyncHandler(getListingById)
);

router.post(
  '/',
  authMiddleware,
  requireVerifiedEmail,
  validateRequest({ body: createListingSchema }),
  asyncHandler(createListing)
);

router.patch(
  '/:id',
  authMiddleware,
  requireVerifiedEmail,
  validateRequest({ params: idParamSchema, body: updateListingSchema }),
  asyncHandler(updateListing)
);

router.delete(
  '/:id',
  authMiddleware,
  requireVerifiedEmail,
  validateRequest({ params: idParamSchema }),
  asyncHandler(deleteListing)
);

export default router;
