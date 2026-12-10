import { z } from 'zod';
import { isValidObjectId } from '../middleware/validateMiddleware.js';

export const objectIdSchema = z.string().refine((val) => isValidObjectId(val), {
  message: 'Invalid MongoDB ObjectId.',
});

export const idParamSchema = z.object({
  id: objectIdSchema,
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z.string().trim().optional(),
  search: z.string().trim().max(150).optional(),
});

export const fileRefInputSchema = z.object({
  storageKey: z.string().trim().min(1, 'Storage key is required.'),
  originalName: z.string().trim().max(255).optional(),
  mimeType: z.string().trim().max(120).optional(),
  sizeBytes: z.number().nonnegative().optional(),
});
