import { z } from 'zod';
import { MANUSCRIPT_STATUS } from '../constants/manuscriptStates.js';
import { REVIEW_RECOMMENDATIONS } from '../models/Review.js';
import { fileRefInputSchema, objectIdSchema, paginationQuerySchema } from './common.validator.js';

const authorInputSchema = z.object({
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().toLowerCase(),
  affiliation: z.string().trim().max(250).optional(),
  orcid: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/)
    .optional()
    .or(z.literal('')),
  isCorresponding: z.boolean().optional(),
});

export const createManuscriptSchema = z.object({
  title: z.string().trim().min(5).max(300),
  abstract: z.string().trim().min(20).max(5000),
  keywords: z.array(z.string().trim().min(1)).min(1).max(12),
  category: z.string().trim().min(2).max(120),
  authors: z.array(authorInputSchema).min(1),
  correspondingAuthor: objectIdSchema.optional(),
  files: z.object({
    blindedManuscript: fileRefInputSchema,
    titlePage: fileRefInputSchema.optional(),
    supplementary: z.array(fileRefInputSchema).max(5).optional(),
  }),
  status: z.enum([MANUSCRIPT_STATUS.DRAFT, MANUSCRIPT_STATUS.SUBMITTED]).optional(),
});

export const updateManuscriptStatusSchema = z.object({
  status: z.enum(Object.values(MANUSCRIPT_STATUS)),
  assignedEditor: objectIdSchema.optional().nullable(),
  decisionNotes: z.string().trim().max(3000).optional(),
});

export const assignReviewerSchema = z.object({
  reviewerId: objectIdSchema,
  dueDate: z.coerce.date().optional(),
});

export const listManuscriptsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(Object.values(MANUSCRIPT_STATUS)).optional(),
  category: z.string().trim().optional(),
  correspondingAuthor: objectIdSchema.optional(),
  assignedEditor: objectIdSchema.optional(),
});

export const createReviewSchema = z.object({
  manuscript: objectIdSchema,
  round: z.number().int().min(1).optional(),
  recommendation: z.enum(REVIEW_RECOMMENDATIONS),
  commentsToAuthor: z.string().trim().min(10).max(10000),
  confidentialComments: z.string().trim().max(10000).optional(),
  scores: z
    .object({
      originality: z.number().int().min(1).max(5).optional(),
      methodology: z.number().int().min(1).max(5).optional(),
      clarity: z.number().int().min(1).max(5).optional(),
      significance: z.number().int().min(1).max(5).optional(),
    })
    .optional(),
});
