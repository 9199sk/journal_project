import { z } from 'zod';
import { ALL_ROLES } from '../constants/roles.js';
import { paginationQuerySchema } from './common.validator.js';

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  role: z.enum(ALL_ROLES).optional(),
  affiliation: z.string().trim().max(200).optional(),
  expertise: z.array(z.string().trim().min(1)).max(20).optional(),
  orcid: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/, 'Invalid ORCID format.')
    .optional()
    .or(z.literal('')),
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(ALL_ROLES),
});

export const listUsersQuerySchema = paginationQuerySchema.extend({
  role: z.enum(ALL_ROLES).optional(),
  isActive: z.enum(['true', 'false']).optional(),
});
