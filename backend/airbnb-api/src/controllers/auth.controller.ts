import bcrypt from 'bcrypt';
import crypto from 'crypto';
import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { sendEmail } from '../config/email.js';
import { passwordResetEmail, welcomeEmail } from '../templates/emails.js';
import { AppError, asyncHandler } from '../middlewares/errorHandler.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema
} from '../validators/users.validator.js';

const JWT_SECRET = process.env.JWT_SECRET ?? 'development-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '7d';

function signToken(userId: string, role: string) {
  const options: SignOptions = { expiresIn: JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign({ userId, role }, JWT_SECRET, options);
}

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

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) throw result.error;

  const password = await bcrypt.hash(result.data.password, 12);
  const user = await prisma.user.create({
    data: { ...result.data, password },
    select: userSelect
  });

  void sendEmail(user.email, 'Welcome to Airbnb API', welcomeEmail(user.name));
  res.status(201).json(user);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) throw result.error;

  const user = await prisma.user.findUnique({ where: { email: result.data.email } });
  if (!user) throw new AppError(401, 'Invalid email or password');

  const passwordMatches = await bcrypt.compare(result.data.password, user.password);
  if (!passwordMatches) throw new AppError(401, 'Invalid email or password');

  const token = signToken(user.id, user.role);
  const { password: _password, resetToken: _resetToken, resetTokenExpires: _expires, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const user = await prisma.user.findUnique({ where: { id: authReq.userId }, select: userSelect });
  if (!user) throw new AppError(404, 'User not found');
  res.json(user);
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const result = changePasswordSchema.safeParse(req.body);
  if (!result.success) throw result.error;

  const user = await prisma.user.findUnique({ where: { id: authReq.userId } });
  if (!user) throw new AppError(404, 'User not found');

  const passwordMatches = await bcrypt.compare(result.data.currentPassword, user.password);
  if (!passwordMatches) throw new AppError(400, 'Current password is incorrect');

  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(result.data.newPassword, 12) }
  });

  res.json({ message: 'Password changed successfully' });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const result = forgotPasswordSchema.safeParse(req.body);
  if (!result.success) throw result.error;

  const user = await prisma.user.findUnique({ where: { email: result.data.email } });
  if (user) {
    const resetToken = crypto.randomBytes(32).toString('hex');
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpires: new Date(Date.now() + 1000 * 60 * 15) }
    });

    const resetUrl = `${process.env.API_URL ?? 'http://localhost:3000'}/reset-password/${resetToken}`;
    void sendEmail(user.email, 'Reset your password', passwordResetEmail(resetUrl));
  }

  res.json({ message: 'If the email exists, a reset link has been sent' });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const result = resetPasswordSchema.safeParse(req.body);
  if (!result.success) throw result.error;

  const user = await prisma.user.findFirst({
    where: {
      resetToken: req.params.token,
      resetTokenExpires: { gt: new Date() }
    }
  });

  if (!user) throw new AppError(400, 'Invalid or expired reset token');

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: await bcrypt.hash(result.data.password, 12),
      resetToken: null,
      resetTokenExpires: null
    }
  });

  res.json({ message: 'Password reset successfully' });
});
