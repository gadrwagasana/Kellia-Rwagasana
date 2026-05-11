import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { deleteCache, getCache, setCache } from '../config/cache.js';
import { AppError, asyncHandler } from '../middlewares/errorHandler.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { paginationSchema } from '../validators/bookings.validator.js';
import { reviewSchema } from '../validators/profile.validator.js';

export const getListingReviews = asyncHandler(async (req: Request, res: Response) => {
  const query = paginationSchema.parse(req.query);
  const cacheKey = `reviews:${req.params.id}:${query.page}:${query.limit}`;
  const cached = getCache<unknown>(cacheKey);
  if (cached) {
    res.json(cached);
    return;
  }

  const listing = await prisma.listing.findUnique({ where: { id: req.params.id }, select: { id: true } });
  if (!listing) throw new AppError(404, 'Listing not found');

  const skip = (query.page - 1) * query.limit;
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { listingId: req.params.id },
      skip,
      take: query.limit,
      include: { user: { select: { name: true, avatar: true } } },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.review.count({ where: { listingId: req.params.id } })
  ]);

  const payload = { data: reviews, meta: { total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) } };
  setCache(cacheKey, payload, 30);
  res.json(payload);
});

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const result = reviewSchema.safeParse(req.body);
  if (!result.success) throw result.error;

  const userId = result.data.userId ?? authReq.userId;
  if (!userId) throw new AppError(401, 'Authentication required');

  const listing = await prisma.listing.findUnique({ where: { id: req.params.id }, select: { id: true } });
  if (!listing) throw new AppError(404, 'Listing not found');

  const review = await prisma.review.create({
    data: { rating: result.data.rating, comment: result.data.comment, userId, listingId: req.params.id },
    include: { user: { select: { name: true, avatar: true } } }
  });

  deleteCache(`ai:review-summary:${req.params.id}`);
  res.status(201).json(review);
});

export const deleteReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await prisma.review.delete({ where: { id: req.params.id } });
  deleteCache(`ai:review-summary:${review.listingId}`);
  res.json({ message: 'Review deleted successfully' });
});
