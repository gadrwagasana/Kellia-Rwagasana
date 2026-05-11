import { ListingType } from '@prisma/client';
import { z } from 'zod';

export const listingSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(10),
  location: z.string().min(2),
  pricePerNight: z.number().positive(),
  guests: z.number().int().min(1),
  type: z.nativeEnum(ListingType),
  amenities: z.array(z.string()).default([])
});

export const updateListingSchema = listingSchema.partial();

export const listingQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  location: z.string().optional(),
  type: z.nativeEnum(ListingType).optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  guests: z.coerce.number().int().optional(),
  sortBy: z.enum(['createdAt', 'pricePerNight', 'rating']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc')
});
