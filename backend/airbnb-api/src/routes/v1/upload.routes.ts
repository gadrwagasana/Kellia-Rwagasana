import { Router } from 'express';
import { upload } from '../../config/multer.js';
import { uploadAvatar, uploadListingPhotos } from '../../controllers/upload.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const uploadRouter = Router();

/**
 * @swagger
 * /api/v1/upload/avatar:
 *   post:
 *     tags: [Uploads]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200: { description: Avatar uploaded }
 */
uploadRouter.post('/avatar', authenticate, upload.single('avatar'), uploadAvatar);
uploadRouter.post('/listings/:listingId/photos', authenticate, upload.array('photos', 5), uploadListingPhotos);

export default uploadRouter;
