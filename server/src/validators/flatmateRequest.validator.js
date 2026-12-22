import { z } from 'zod';
import { GENDER_PREFERENCES, PROPERTY_TYPES, REQUEST_STATUSES } from '../models/constants.js';
import { geoPointSchema, lifestyleSchema, paginationQuerySchema } from './common.js';

const budgetSchema = z.object({
  min: z.coerce.number().finite().min(0, 'budget.min cannot be negative'),
  max: z.coerce.number().finite().min(0, 'budget.max cannot be negative'),
});

const flatmateRequestObjectSchema = z.object({
  title: z.string().trim().min(5).max(120),
  bio: z.string().trim().min(20).max(1200),
  city: z.string().trim().min(2).max(80),
  targetAreas: z
    .array(z.string().trim().min(2).max(80))
    .min(1, 'Select at least one target area')
    .max(8, 'At most 8 target areas allowed'),
  location: geoPointSchema.optional(),
  budget: budgetSchema,
  moveInDate: z.coerce.date(),
  preferredPropertyTypes: z.array(z.enum(PROPERTY_TYPES)).max(4).default([]),
  preferredGender: z.enum(GENDER_PREFERENCES).default('ANY'),
  lifestyle: lifestyleSchema.optional(),
});

export const createFlatmateRequestSchema = flatmateRequestObjectSchema.refine(
  (data) => data.budget.max >= data.budget.min,
  {
    message: 'budget.max must be greater than or equal to budget.min',
    path: ['budget', 'max'],
  }
);

export const updateFlatmateRequestSchema = flatmateRequestObjectSchema
  .partial()
  .extend({
    status: z.enum(['ACTIVE', 'PAUSED', 'FULFILLED']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  })
  .refine(
    (data) => !data.budget || data.budget.max >= data.budget.min,
    {
      message: 'budget.max must be greater than or equal to budget.min',
      path: ['budget', 'max'],
    }
  );

export const flatmateRequestQuerySchema = paginationQuerySchema
  .extend({
    q: z.string().trim().max(120).optional(),
    city: z.string().trim().max(80).optional(),
    area: z.string().trim().max(100).optional(),
    propertyType: z.enum(PROPERTY_TYPES).optional(),
    preferredGender: z.enum(GENDER_PREFERENCES).optional(),
    status: z.enum(REQUEST_STATUSES).optional(),
    minBudget: z.coerce.number().finite().min(0).optional(),
    maxBudget: z.coerce.number().finite().min(0).optional(),
    moveInBefore: z.coerce.date().optional(),
    tags: z.string().trim().max(300).optional(),
    lat: z.coerce.number().finite().min(-90).max(90).optional(),
    lng: z.coerce.number().finite().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().finite().min(0.1).max(100).default(10),
    sort: z.enum(['newest', 'budget_asc', 'move_in', 'distance']).optional(),
  })
  .refine((q) => (q.lat === undefined) === (q.lng === undefined), {
    message: 'Both lat and lng must be provided together for geo search',
    path: ['lat'],
  })
  .refine(
    (q) =>
      q.minBudget === undefined || q.maxBudget === undefined || q.maxBudget >= q.minBudget,
    {
      message: 'maxBudget must be greater than or equal to minBudget',
      path: ['maxBudget'],
    }
  );
