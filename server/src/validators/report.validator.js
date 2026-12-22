import { z } from 'zod';
import { CONNECTION_STATUSES, CONNECTION_TARGET_TYPES } from '../models/constants.js';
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

export const adminConnectionsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(CONNECTION_STATUSES).optional(),
  targetType: z.enum(CONNECTION_TARGET_TYPES).optional(),
});

export const adminReplyConnectionSchema = z
  .object({
    reply: z.string().trim().max(1000).optional(),
    status: z.enum(['ACCEPTED', 'REJECTED']).optional(),
    sendEmail: z.boolean().default(false),
  })
  .refine((data) => Boolean(data.reply?.trim()) || Boolean(data.status), {
    message: 'Provide a reply message or choose Accept / Reject',
  });
