import { z } from 'zod';
import { GENDERS } from '../models/constants.js';
import { lifestyleSchema } from './common.js';

export const updateUserProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[1-9]\d{7,14}$/, 'Phone must be a valid international number')
      .optional(),
    bio: z.string().trim().max(400).optional(),
    occupation: z.string().trim().max(80).optional(),
    city: z.string().trim().max(80).optional(),
    gender: z.enum(GENDERS).optional(),
    avatarUrl: z.string().trim().url('avatarUrl must be a valid URL').or(z.literal('')).optional(),
    lifestyle: lifestyleSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one profile field must be provided',
  });

export const updateUserLifestyleSchema = lifestyleSchema.refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one lifestyle preference must be provided' }
);
