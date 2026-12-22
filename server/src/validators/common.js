import { z } from 'zod';
import {
  CLEANLINESS_LEVELS,
  DIET_TYPES,
  GUEST_PREFERENCES,
  HABIT_LEVELS,
  PET_PREFERENCES,
  SLEEP_SCHEDULES,
  WORK_MODES,
} from '../models/constants.js';

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, 'Must be a valid 24-character ObjectId');

export const idParamSchema = z.object({
  id: objectIdSchema,
});

export const geoPointSchema = z.object({
  type: z.literal('Point').default('Point'),
  coordinates: z
    .tuple([
      z.coerce.number().finite().min(-180, 'Longitude must be >= -180').max(180, 'Longitude must be <= 180'),
      z.coerce.number().finite().min(-90, 'Latitude must be >= -90').max(90, 'Latitude must be <= 90'),
    ])
    .describe('[longitude, latitude]'),
});

export const lifestyleTagsSchema = z
  .array(z.string().trim().toLowerCase().min(1).max(30))
  .max(12, 'At most 12 lifestyle tags allowed')
  .transform((tags) => [...new Set(tags)]);

export const lifestyleSchema = z.object({
  sleepSchedule: z.enum(SLEEP_SCHEDULES).optional(),
  smoking: z.enum(HABIT_LEVELS).optional(),
  drinking: z.enum(HABIT_LEVELS).optional(),
  diet: z.enum(DIET_TYPES).optional(),
  cleanliness: z.enum(CLEANLINESS_LEVELS).optional(),
  workMode: z.enum(WORK_MODES).optional(),
  guests: z.enum(GUEST_PREFERENCES).optional(),
  pets: z.enum(PET_PREFERENCES).optional(),
  tags: lifestyleTagsSchema.optional(),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});
