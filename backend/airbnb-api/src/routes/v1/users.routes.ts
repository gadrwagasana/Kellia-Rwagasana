import { Router } from 'express';
import { deleteUser, getUserBookings, getUsers, getUserById, getUserStats, updateUser } from '../../controllers/users.controller.js';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware.js';

const usersRouter = Router();

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Users list }
 *       401: { description: Unauthorized }
 */
usersRouter.get('/', authenticate, requireAdmin, getUsers);
usersRouter.get('/stats', getUserStats);
usersRouter.get('/:id', authenticate, getUserById);
usersRouter.put('/:id', authenticate, updateUser);
usersRouter.delete('/:id', authenticate, requireAdmin, deleteUser);
usersRouter.get('/:id/bookings', authenticate, getUserBookings);

export default usersRouter;
