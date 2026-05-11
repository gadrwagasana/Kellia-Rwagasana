import { z } from 'zod';

export const profileSchema = z.object({
  bio: z.string().max(500).nullable().optional(),
  avatar: z.string().url().nullable().optional()
});

export const reviewSchema = z.object({
  userId: z.string().uuid().optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(2)
});

export const aiSearchSchema = z.object({
  query: z.string().min(3)
});

export const aiChatSchema = z.object({
  sessionId: z.string().min(1),
  listingId: z.string().uuid().optional(),
  message: z.string().min(1)
});

export const aiToneSchema = z.object({
  tone: z.enum(['professional', 'casual', 'luxury']).default('professional')
});
