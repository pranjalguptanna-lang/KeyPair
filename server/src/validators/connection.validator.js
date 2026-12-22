import { z } from 'zod';
import { CONNECTION_STATUSES, CONNECTION_TARGET_TYPES } from '../models/constants.js';
import { objectIdSchema, paginationQuerySchema } from './common.js';

export const createConnectionSchema = z.object({
  targetType: z.enum(CONNECTION_TARGET_TYPES),
  targetId: objectIdSchema,
  message: z.string().trim().max(500).default(''),
});

export const respondConnectionSchema = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED']),
});

export const connectionQuerySchema = paginationQuerySchema.extend({
  box: z.enum(['inbox', 'sent', 'all']).default('all'),
  status: z.enum(CONNECTION_STATUSES).optional(),
});
