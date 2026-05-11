import type { Request, Response } from 'express';
import { cloudinary, uploadBuffer } from '../config/cloudinary.js';
import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../middlewares/errorHandler.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';

export const uploadAvatar = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  if (!authReq.userId) throw new AppError(401, 'Authentication required');
  if (!req.file) throw new AppError(400, 'Avatar file is required');

  const user = await prisma.user.findUnique({ where: { id: authReq.userId } });
  if (!user) throw new AppError(404, 'User not found');
  if (user.avatarPublicId) await cloudinary.uploader.destroy(user.avatarPublicId);

  const upload = await uploadBuffer(req.file.buffer, 'airbnb-api/avatars');
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { avatar: upload.secure_url, avatarPublicId: upload.public_id },
    select: { id: true, name: true, email: true, avatar: true }
  });

  res.json(updated);
});

export const uploadListingPhotos = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const files = req.files as Express.Multer.File[] | undefined;
  if (!authReq.userId) throw new AppError(401, 'Authentication required');
  if (!files?.length) throw new AppError(400, 'At least one photo is required');
  if (files.length > 5) throw new AppError(400, 'Maximum 5 listing photos allowed');

  const listing = await prisma.listing.findUnique({ where: { id: req.params.listingId }, include: { photos: true } });
  if (!listing) throw new AppError(404, 'Listing not found');
  if (listing.userId !== authReq.userId && authReq.role !== 'ADMIN') throw new AppError(403, 'You can only upload photos for your own listings');

  for (const photo of listing.photos) {
    await cloudinary.uploader.destroy(photo.publicId);
  }

  const uploads = await Promise.all(files.map((file) => uploadBuffer(file.buffer, 'airbnb-api/listings')));
  await prisma.listingPhoto.deleteMany({ where: { listingId: listing.id } });
  const photos = await prisma.listingPhoto.createManyAndReturn({
    data: uploads.map((upload) => ({ listingId: listing.id, url: upload.secure_url, publicId: upload.public_id }))
  });

  res.status(201).json(photos);
});
