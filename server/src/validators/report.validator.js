import { z } from 'zod';
import { REPORT_REASONS, REPORT_STATUSES } from '../models/Report.js';
import { paginationQuerySchema } from './common.js';

export const createReportSchema = z.object({
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(600).default(''),
});

export const moderationReportQuerySchema = paginationQuerySchema.extend({
  status: z.enum(REPORT_STATUSES).optional(),
});

export const resolveReportSchema = z.object({
  action: z.enum(['DISMISS', 'FLAG_LISTING', 'REMOVE_LISTING', 'RESTORE_LISTING']),
  resolutionNote: z.string().trim().max(400).default(''),
});
