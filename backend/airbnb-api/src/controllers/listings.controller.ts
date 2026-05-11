import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { deleteCacheByPrefix, getCache, setCache } from '../config/cache.js';
import { AppError, asyncHandler } from '../middlewares/errorHandler.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { listingQuerySchema, listingSchema, updateListingSchema } from '../validators/listings.validator.js';

function buildListingWhere(query: ReturnType<typeof listingQuerySchema.parse>): Prisma.ListingWhereInput {
  return {
    ...(query.location ? { location: { contains: query.location, mode: 'insensitive' } } : {}),
    ...(query.type ? { type: query.type } : {}),
    ...(query.guests ? { guests: { gte: query.guests } } : {}),
    ...(query.minPrice || query.maxPrice
      ? {
          pricePerNight: {
            ...(query.minPrice ? { gte: query.minPrice } : {}),
            ...(query.maxPrice ? { lte: query.maxPrice } : {})
          }
        }
      : {})
  };
}

export const getListings = asyncHandler(async (req: Request, res: Response) => {
  const query = listingQuerySchema.parse(req.query);
  const cacheKey = `listings:${JSON.stringify(query)}`;
  const cached = getCache<unknown>(cacheKey);
  if (cached) {
    res.json(cached);
    return;
  }

  const where = buildListingWhere(query);
  const skip = (query.page - 1) * query.limit;
  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      skip,
      take: query.limit,
      orderBy: { [query.sortBy]: query.order },
      include: { user: { select: { name: true, email: true } }, _count: { select: { bookings: true, reviews: true } } }
    }),
    prisma.listing.count({ where })
  ]);

  const payload = { data: listings, meta: { total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) } };
  setCache(cacheKey, payload, 60);
  res.json(payload);
});

export const searchListings = getListings;

export const getListingById = asyncHandler(async (req: Request, res: Response) => {
  const listing = await prisma.listing.findUnique({
    where: { id: req.params.id },
    include: {
      user: { select: { id: true, name: true, email: true, username: true, phone: true, role: true, avatar: true, bio: true, createdAt: true } },
      photos: true,
      reviews: { include: { user: { select: { name: true, avatar: true } } } }
    }
  });

  if (!listing) throw new AppError(404, 'Listing not found');
  res.json(listing);
});

export const createListing = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const result = listingSchema.safeParse(req.body);
  if (!result.success) throw result.error;
  if (!authReq.userId) throw new AppError(401, 'Authentication required');

  const listing = await prisma.listing.create({
    data: { ...result.data, userId: authReq.userId },
    include: { user: { select: { name: true, email: true } } }
  });

  deleteCacheByPrefix('listings:');
  res.status(201).json(listing);
});

export const updateListing = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const result = updateListingSchema.safeParse(req.body);
  if (!result.success) throw result.error;

  const existing = await prisma.listing.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError(404, 'Listing not found');
  if (authReq.role !== 'ADMIN' && existing.userId !== authReq.userId) throw new AppError(403, 'You can only update your own listings');

  const listing = await prisma.listing.update({
    where: { id: req.params.id },
    data: result.data,
    include: { user: { select: { name: true, email: true } } }
  });

  deleteCacheByPrefix('listings:');
  res.json(listing);
});

export const deleteListing = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const existing = await prisma.listing.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError(404, 'Listing not found');
  if (authReq.role !== 'ADMIN' && existing.userId !== authReq.userId) throw new AppError(403, 'You can only delete your own listings');

  await prisma.listing.delete({ where: { id: req.params.id } });
  deleteCacheByPrefix('listings:');
  res.json({ message: 'Listing deleted successfully' });
});

export const getListingStats = asyncHandler(async (_req: Request, res: Response) => {
  const cached = getCache<unknown>('listings:stats');
  if (cached) {
    res.json(cached);
    return;
  }

  const [totalListings, average, byLocation, byType] = await Promise.all([
    prisma.listing.count(),
    prisma.listing.aggregate({ _avg: { pricePerNight: true } }),
    prisma.listing.groupBy({ by: ['location'], _count: { location: true } }),
    prisma.listing.groupBy({ by: ['type'], _count: { type: true } })
  ]);

  const payload = { totalListings, averagePrice: average._avg.pricePerNight ?? 0, byLocation, byType };
  setCache('listings:stats', payload, 300);
  res.json(payload);
});
