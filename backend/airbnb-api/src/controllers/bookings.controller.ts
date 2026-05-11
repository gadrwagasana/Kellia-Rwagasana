import { BookingStatus } from '@prisma/client';
import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { sendEmail } from '../config/email.js';
import { bookingCancellationEmail, bookingConfirmationEmail } from '../templates/emails.js';
import { AppError, asyncHandler } from '../middlewares/errorHandler.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { bookingSchema, paginationSchema } from '../validators/bookings.validator.js';

export const createBooking = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const result = bookingSchema.safeParse(req.body);
  if (!result.success) throw result.error;

  const userId = result.data.userId ?? authReq.userId;
  if (!userId) throw new AppError(401, 'Authentication required');

  const booking = await prisma.$transaction(async (tx) => {
    const [user, listing] = await Promise.all([
      tx.user.findUnique({ where: { id: userId } }),
      tx.listing.findUnique({ where: { id: result.data.listingId } })
    ]);

    if (!user) throw new AppError(404, 'User not found');
    if (!listing) throw new AppError(404, 'Listing not found');

    const conflict = await tx.booking.findFirst({
      where: {
        listingId: listing.id,
        status: { not: BookingStatus.CANCELLED },
        checkIn: { lt: result.data.checkOut },
        checkOut: { gt: result.data.checkIn }
      }
    });
    if (conflict) throw new AppError(400, 'Listing is already booked for those dates');

    const nights = Math.ceil((result.data.checkOut.getTime() - result.data.checkIn.getTime()) / 86400000);
    return tx.booking.create({
      data: {
        userId,
        listingId: listing.id,
        checkIn: result.data.checkIn,
        checkOut: result.data.checkOut,
        guests: result.data.guests,
        total: listing.pricePerNight * nights
      },
      include: { user: true, listing: true }
    });
  });

  void sendEmail(booking.user.email, 'Booking confirmed', bookingConfirmationEmail(booking.listing.title));
  res.status(201).json(booking);
});

export const getBookings = asyncHandler(async (req: Request, res: Response) => {
  const query = paginationSchema.parse(req.query);
  const skip = (query.page - 1) * query.limit;
  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      skip,
      take: query.limit,
      include: {
        user: { select: { name: true, email: true } },
        listing: { select: { title: true, location: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.booking.count()
  ]);

  res.json({ data: bookings, meta: { total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) } });
});

export const getBookingById = asyncHandler(async (req: Request, res: Response) => {
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: { user: true, listing: true }
  });
  if (!booking) throw new AppError(404, 'Booking not found');
  res.json(booking);
});

export const cancelBooking = asyncHandler(async (req: Request, res: Response) => {
  const booking = await prisma.booking.update({
    where: { id: req.params.id },
    data: { status: BookingStatus.CANCELLED },
    include: { user: true, listing: true }
  });

  void sendEmail(booking.user.email, 'Booking cancelled', bookingCancellationEmail(booking.listing.title));
  res.json({ message: 'Booking cancelled successfully' });
});
