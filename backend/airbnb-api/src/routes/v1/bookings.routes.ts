import { Router } from 'express';
import { cancelBooking, createBooking, getBookingById, getBookings } from '../../controllers/bookings.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const bookingsRouter = Router();

/**
 * @swagger
 * /api/v1/bookings:
 *   get:
 *     tags: [Bookings]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Paginated bookings }
 *       401: { description: Unauthorized }
 *   post:
 *     tags: [Bookings]
 *     security: [{ bearerAuth: [] }]
 *     description: total is auto-calculated from pricePerNight x nights.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateBookingInput' }
 *     responses:
 *       201: { description: Booking created }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 *       404: { description: User or listing not found }
 */
bookingsRouter.get('/', authenticate, getBookings);
bookingsRouter.post('/', authenticate, createBooking);
bookingsRouter.get('/:id', authenticate, getBookingById);
bookingsRouter.delete('/:id', authenticate, cancelBooking);

export default bookingsRouter;
