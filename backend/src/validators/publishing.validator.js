import { z } from 'zod';
import { ISSUE_STATUS } from '../models/JournalIssue.js';
import { fileRefInputSchema, objectIdSchema, paginationQuerySchema } from './common.validator.js';

export const createIssueSchema = z.object({
  volume: z.number().int().min(1),
  issueNumber: z.number().int().min(1),
  publicationYear: z.number().int().min(1900).max(2100),
  title: z.string().trim().min(2).max(250),
  coverImage: z.string().trim().optional(),
  publicationDate: z.coerce.date().optional().nullable(),
  status: z.enum(ISSUE_STATUS).optional(),
  isCurrentIssue: z.boolean().optional(),
});

export const updateIssueSchema = createIssueSchema.partial();

export const listIssuesQuerySchema = paginationQuerySchema.extend({
  status: z.enum(ISSUE_STATUS).optional(),
  publicationYear: z.coerce.number().int().optional(),
});

export const publishArticleSchema = z.object({
  manuscript: objectIdSchema.optional().nullable(),
  journalIssue: objectIdSchema,
  title: z.string().trim().min(5).max(300),
  abstract: z.string().trim().min(20).max(5000),
  authors: z
    .array(
      z.object({
        name: z.string().trim().min(2),
        affiliation: z.string().trim().optional(),
        orcid: z.string().trim().optional(),
        isCorresponding: z.boolean().optional(),
      })
    )
    .min(1),
  keywords: z.array(z.string().trim().min(1)).optional(),
  DOI: z.string().trim().max(150).optional(),
  PDF: fileRefInputSchema,
  pageStart: z.number().int().min(1).optional(),
  pageEnd: z.number().int().min(1).optional(),
  actorId: objectIdSchema.optional(),
});

export const listArticlesQuerySchema = paginationQuerySchema.extend({
  journalIssue: objectIdSchema.optional(),
});
