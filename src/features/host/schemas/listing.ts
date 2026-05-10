import { z } from 'zod';

export const listingSchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters'),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  location: z.string().min(2, 'Location is required'),
  price: z.number().min(10, 'Price must be at least $10'),
  category: z.enum(['beach', 'mountain', 'city', 'countryside']),
  superhost: z.boolean(),
  available: z.boolean(),
  availableFrom: z.string().min(1, 'Available date is required'),
  img: z.string().min(1, 'Image preview is required'),
  imageFile: z
    .custom<FileList>()
    .optional()
    .refine((files) => !files?.[0] || files[0].size <= 5 * 1024 * 1024, 'Image must be under 5MB'),
});

export type ListingFormValues = z.infer<typeof listingSchema>;
