import { Role } from '@prisma/client';
import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  username: z.string().min(3),
  phone: z.string().min(7),
  password: z.string().min(8),
  role: z.nativeEnum(Role).default(Role.GUEST)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const updateUserSchema = registerSchema
  .omit({ password: true })
  .extend({
    avatar: z.string().url().nullable().optional(),
    bio: z.string().nullable().optional()
  })
  .partial();

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8)
});

export const forgotPasswordSchema = z.object({
  email: z.string().email()
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8)
});
