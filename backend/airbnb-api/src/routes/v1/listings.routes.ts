import { Router } from 'express';
import {
  createListing,
  deleteListing,
  getListingById,
  getListings,
  getListingStats,
  searchListings,
  updateListing
} from '../../controllers/listings.controller.js';
import { createReview, getListingReviews } from '../../controllers/reviews.controller.js';
import { authenticate, requireHost } from '../../middlewares/auth.middleware.js';

const listingsRouter = Router();

/**
 * @swagger
 * /api/v1/listings:
 *   get:
 *     tags: [Listings]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: location
 *         schema: { type: string }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [APARTMENT, HOUSE, VILLA, CABIN] }
 *       - in: query
 *         name: minPrice
 *         schema: { type: number }
 *       - in: query
 *         name: maxPrice
 *         schema: { type: number }
 *       - in: query
 *         name: guests
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Paginated listings }
 *   post:
 *     tags: [Listings]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateListingInput' }
 *     responses:
 *       201: { description: Listing created }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 */
listingsRouter.get('/', getListings);
listingsRouter.post('/', authenticate, requireHost, createListing);
listingsRouter.get('/search', searchListings);
listingsRouter.get('/stats', getListingStats);
listingsRouter.get('/:id', getListingById);
listingsRouter.put('/:id', authenticate, updateListing);
listingsRouter.delete('/:id', authenticate, deleteListing);
listingsRouter.get('/:id/reviews', getListingReviews);
listingsRouter.post('/:id/reviews', authenticate, createReview);

export default listingsRouter;
