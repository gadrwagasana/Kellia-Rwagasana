import { Router } from 'express';
import { deleteReview } from '../../controllers/reviews.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const reviewsRouter = Router();

/**
 * @swagger
 * /api/v1/reviews/{id}:
 *   delete:
 *     tags: [Reviews]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Review deleted }
 *       401: { description: Unauthorized }
 *       404: { description: Not found }
 */
reviewsRouter.delete('/:id', authenticate, deleteReview);

export default reviewsRouter;
