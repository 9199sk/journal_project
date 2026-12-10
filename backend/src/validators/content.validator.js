import { z } from 'zod';
import { ENQUIRY_STATUS } from '../models/ContactEnquiry.js';
import { BOARD_TYPES } from '../models/EditorialMember.js';
import { JOURNAL_SECTIONS } from '../models/JournalContent.js';
import { paginationQuerySchema } from './common.validator.js';

export const createJournalContentSchema = z.object({
  section: z.enum(JOURNAL_SECTIONS),
  title: z.string().trim().min(2).max(200),
  content: z.string().trim().min(1),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case.'),
  published: z.boolean().optional(),
  isPlaceholder: z.boolean().optional(),
  updatedBy: z.string().trim().optional(),
});

export const updateJournalContentSchema = createJournalContentSchema.partial();

export const listJournalContentQuerySchema = paginationQuerySchema.extend({
  section: z.enum(JOURNAL_SECTIONS).optional(),
  published: z.enum(['true', 'false']).optional(),
});

export const createEditorialMemberSchema = z.object({
  boardType: z.enum(BOARD_TYPES).optional(),
  name: z.string().trim().min(2).max(150),
  designation: z.string().trim().min(2).max(150),
  biography: z.string().trim().max(3000).optional(),
  affiliation: z.string().trim().min(2).max(250),
  image: z.string().trim().optional(),
  email: z.string().trim().email().toLowerCase().optional().or(z.literal('')),
  showEmail: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const updateEditorialMemberSchema = createEditorialMemberSchema.partial();

export const listEditorialMembersQuerySchema = paginationQuerySchema.extend({
  boardType: z.enum(BOARD_TYPES).optional(),
  isActive: z.enum(['true', 'false']).optional(),
});

export const createFaqSchema = z.object({
  question: z.string().trim().min(5).max(500),
  answer: z.string().trim().min(2).max(5000),
  category: z.string().trim().max(100).optional(),
  displayOrder: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
});

export const updateFaqSchema = createFaqSchema.partial();

export const listFaqQuerySchema = paginationQuerySchema.extend({
  category: z.string().trim().optional(),
  isPublished: z.enum(['true', 'false']).optional(),
});

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(3).max(250),
  summary: z.string().trim().max(500).optional(),
  content: z.string().trim().min(3),
  category: z.enum(['call_for_papers', 'news', 'notice', 'event']).optional(),
  isPinned: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  expiresAt: z.coerce.date().optional().nullable(),
});

export const updateAnnouncementSchema = createAnnouncementSchema.partial();

export const listAnnouncementQuerySchema = paginationQuerySchema.extend({
  category: z.enum(['call_for_papers', 'news', 'notice', 'event']).optional(),
  isPublished: z.enum(['true', 'false']).optional(),
});

export const createEnquirySchema = z.object({
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().toLowerCase(),
  subject: z.string().trim().min(3).max(250),
  category: z.enum(['general', 'submission', 'editorial', 'technical', 'permissions']).optional(),
  message: z.string().trim().min(10).max(5000),
});

export const updateEnquirySchema = z.object({
  status: z.enum(ENQUIRY_STATUS).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const listEnquiryQuerySchema = paginationQuerySchema.extend({
  status: z.enum(ENQUIRY_STATUS).optional(),
});
