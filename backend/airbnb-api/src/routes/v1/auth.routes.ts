import { Router } from 'express';
import {
  changePassword,
  forgotPassword,
  login,
  me,
  register,
  resetPassword
} from '../../controllers/auth.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

/**
 * @swagger
 * components:
 *   schemas:
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error: { type: string, example: "Resource not found" }
 *     User:
 *       type: object
 *       properties:
 *         id: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         name: { type: string, example: "Alice Guest" }
 *         email: { type: string, example: "alice@example.com" }
 *         username: { type: string, example: "aliceguest" }
 *         phone: { type: string, example: "1234567890" }
 *         role: { type: string, enum: [ADMIN, HOST, GUEST], example: "GUEST" }
 *         avatar: { type: string, nullable: true, example: null }
 *         bio: { type: string, nullable: true, example: "I love weekend trips." }
 *         createdAt: { type: string, format: date-time, example: "2026-01-01T00:00:00.000Z" }
 *     Listing:
 *       type: object
 *       properties:
 *         id: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         title: { type: string, example: "Cozy Apartment" }
 *         description: { type: string, example: "Beautiful place downtown." }
 *         location: { type: string, example: "Kigali" }
 *         pricePerNight: { type: number, example: 120 }
 *         guests: { type: integer, example: 2 }
 *         type: { type: string, enum: [APARTMENT, HOUSE, VILLA, CABIN], example: "APARTMENT" }
 *         amenities: { type: array, items: { type: string }, example: ["wifi", "kitchen"] }
 *         rating: { type: number, nullable: true, example: 4.8 }
 *         userId: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         host: { $ref: '#/components/schemas/User' }
 *         createdAt: { type: string, format: date-time, example: "2026-01-01T00:00:00.000Z" }
 *     Booking:
 *       type: object
 *       properties:
 *         id: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         checkIn: { type: string, format: date-time, example: "2026-08-01T00:00:00.000Z" }
 *         checkOut: { type: string, format: date-time, example: "2026-08-05T00:00:00.000Z" }
 *         total: { type: number, example: 480 }
 *         status: { type: string, enum: [PENDING, CONFIRMED, CANCELLED], example: "CONFIRMED" }
 *         userId: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         listingId: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         user: { $ref: '#/components/schemas/User' }
 *         listing: { $ref: '#/components/schemas/Listing' }
 *         createdAt: { type: string, format: date-time, example: "2026-01-01T00:00:00.000Z" }
 *     Review:
 *       type: object
 *       properties:
 *         id: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         rating: { type: integer, minimum: 1, maximum: 5, example: 5 }
 *         comment: { type: string, example: "Excellent stay." }
 *         userId: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         listingId: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         user: { $ref: '#/components/schemas/User' }
 *         createdAt: { type: string, format: date-time, example: "2026-01-01T00:00:00.000Z" }
 *     RegisterInput:
 *       required: [name, email, username, phone, password, role]
 *       type: object
 *       properties:
 *         name: { type: string, example: "Alice Guest" }
 *         email: { type: string, example: "alice@example.com" }
 *         username: { type: string, example: "aliceguest" }
 *         phone: { type: string, example: "1234567890" }
 *         password: { type: string, example: "password123" }
 *         role: { type: string, enum: [ADMIN, HOST, GUEST], example: "GUEST" }
 *     LoginInput:
 *       required: [email, password]
 *       type: object
 *       properties:
 *         email: { type: string, example: "alice@example.com" }
 *         password: { type: string, example: "password123" }
 *     CreateListingInput:
 *       required: [title, description, location, pricePerNight, guests, type, amenities]
 *       type: object
 *       properties:
 *         title: { type: string, example: "Cozy Apartment" }
 *         description: { type: string, example: "Beautiful place downtown." }
 *         location: { type: string, example: "Kigali" }
 *         pricePerNight: { type: number, example: 120 }
 *         guests: { type: integer, example: 2 }
 *         type: { type: string, enum: [APARTMENT, HOUSE, VILLA, CABIN], example: "APARTMENT" }
 *         amenities: { type: array, items: { type: string }, example: ["wifi", "kitchen"] }
 *     CreateBookingInput:
 *       required: [listingId, checkIn, checkOut, guests]
 *       type: object
 *       properties:
 *         listingId: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         userId: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         checkIn: { type: string, format: date-time, example: "2026-08-01T00:00:00.000Z" }
 *         checkOut: { type: string, format: date-time, example: "2026-08-05T00:00:00.000Z" }
 *         guests: { type: integer, example: 2 }
 *     CreateReviewInput:
 *       required: [rating, comment]
 *       type: object
 *       properties:
 *         userId: { type: string, format: uuid, example: "a3f8c2d1-4b5e-4f6a-8c9d-1e2f3a4b5c6d" }
 *         rating: { type: integer, minimum: 1, maximum: 5, example: 5 }
 *         comment: { type: string, example: "Excellent stay." }
 *     AuthResponse:
 *       type: object
 *       properties:
 *         token: { type: string, example: "eyJhbGciOi..." }
 *         user: { $ref: '#/components/schemas/User' }
 */
const authRouter = Router();

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RegisterInput' }
 *     responses:
 *       201: { description: Created }
 *       400: { description: Validation error }
 *       409: { description: Email or username already in use }
 */
authRouter.post('/register', register);
/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LoginInput' }
 *     responses:
 *       200: { description: Logged in }
 *       400: { description: Validation error }
 *       401: { description: Invalid credentials }
 */
authRouter.post('/login', login);
authRouter.get('/me', authenticate, me);
authRouter.post('/change-password', authenticate, changePassword);
authRouter.post('/forgot-password', forgotPassword);
authRouter.post('/reset-password/:token', resetPassword);

export default authRouter;
