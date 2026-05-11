import { z } from 'zod';

export const bookingSchema = z
  .object({
    userId: z.string().uuid().optional(),
    listingId: z.string().uuid(),
    checkIn: z.coerce.date(),
    checkOut: z.coerce.date(),
    guests: z.number().int().min(1)
  })
  .refine((data) => data.checkIn > new Date(), {
    path: ['checkIn'],
    message: 'Check-in must be in the future'
  })
  .refine((data) => data.checkOut > data.checkIn, {
    path: ['checkOut'],
    message: 'Check-out must be after check-in'
  });

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
});
