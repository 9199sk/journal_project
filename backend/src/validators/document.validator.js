import { z } from 'zod';
import { paginationQuerySchema } from './common.validator.js';

const optionalPositiveInt = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? undefined : val),
  z.coerce.number().int().min(1).optional()
);

const booleanFromForm = z.preprocess((val) => {
  if (typeof val === 'boolean') return val;
  if (val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0' || val === '' || val === undefined) return false;
  return val;
}, z.boolean());

export const createDocumentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(300),
  abstract: z.string().trim().min(10, 'Abstract must be at least 10 characters.').max(5000),
  authorName: z.string().trim().min(2, 'Author name is required.').max(200),
  publicationYear: z.coerce.number().int().min(1900).max(2100),
  category: z.string().trim().min(2, 'Category is required.').max(120),
  volume: optionalPositiveInt,
  issueNumber: optionalPositiveInt,
  isCurrentIssue: booleanFromForm.optional().default(false),
  isPublished: booleanFromForm.optional().default(false),
});

export const updateDocumentMetaSchema = z.object({
  title: z.string().trim().min(3).max(300).optional(),
  abstract: z.string().trim().min(10).max(5000).optional(),
  authorName: z.string().trim().min(2).max(200).optional(),
  publicationYear: z.coerce.number().int().min(1900).max(2100).optional(),
  category: z.string().trim().min(2).max(120).optional(),
  volume: optionalPositiveInt.nullable(),
  issueNumber: optionalPositiveInt.nullable(),
  isCurrentIssue: z.boolean().optional(),
});

export const listDocumentsQuerySchema = paginationQuerySchema.extend({
  category: z.string().trim().optional(),
  publicationYear: z.coerce.number().int().optional(),
  isPublished: z.enum(['true', 'false']).optional(),
  isCurrentIssue: z.enum(['true', 'false']).optional(),
});
