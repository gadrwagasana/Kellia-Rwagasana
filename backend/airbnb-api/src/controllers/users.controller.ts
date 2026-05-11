import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { getCache, setCache } from '../config/cache.js';
import { AppError, asyncHandler } from '../middlewares/errorHandler.js';
import { paginationSchema } from '../validators/bookings.validator.js';
import { updateUserSchema } from '../validators/users.validator.js';

const userSelect = {
  id: true,
  name: true,
  email: true,
  username: true,
  phone: true,
  role: true,
  avatar: true,
  bio: true,
  createdAt: true
};

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const query = paginationSchema.parse(req.query);
  const skip = (query.page - 1) * query.limit;
  const [users, total] = await Promise.all([
    prisma.user.findMany({ skip, take: query.limit, select: userSelect, orderBy: { createdAt: 'desc' } }),
    prisma.user.count()
  ]);

  res.json({ data: users, meta: { total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) } });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id }, select: userSelect });
  if (!user) throw new AppError(404, 'User not found');
  res.json(user);
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const result = updateUserSchema.safeParse(req.body);
  if (!result.success) throw result.error;

  const user = await prisma.user.update({ where: { id: req.params.id }, data: result.data, select: userSelect });
  res.json(user);
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ message: 'User deleted successfully' });
});

export const getUserBookings = asyncHandler(async (req: Request, res: Response) => {
  const query = paginationSchema.parse(req.query);
  const user = await prisma.user.findUnique({ where: { id: req.params.id }, select: { id: true } });
  if (!user) throw new AppError(404, 'User not found');

  const skip = (query.page - 1) * query.limit;
  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where: { userId: req.params.id },
      skip,
      take: query.limit,
      include: { listing: { select: { title: true, location: true } } },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.booking.count({ where: { userId: req.params.id } })
  ]);

  res.json({ data: bookings, meta: { total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) } });
});

export const getUserStats = asyncHandler(async (_req: Request, res: Response) => {
  const cached = getCache<unknown>('users:stats');
  if (cached) {
    res.json(cached);
    return;
  }

  const [totalUsers, byRole] = await Promise.all([
    prisma.user.count(),
    prisma.user.groupBy({ by: ['role'], _count: { role: true } })
  ]);

  const payload = { totalUsers, byRole };
  setCache('users:stats', payload, 300);
  res.json(payload);
});
