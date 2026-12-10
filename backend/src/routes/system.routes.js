import { Router } from 'express';
import { z } from 'zod';
import { ROLES } from '../constants/roles.js';
import * as systemController from '../controllers/system.controller.js';
import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { idParamSchema, objectIdSchema, paginationQuerySchema } from '../validators/common.validator.js';

export const notificationRoutes = Router();
notificationRoutes.use(authenticateUser);
notificationRoutes.get(
  '/',
  validate({
    query: paginationQuerySchema.extend({
      recipient: objectIdSchema.optional(),
      isRead: z.enum(['true', 'false']).optional(),
    }),
  }),
  systemController.listNotifications
);
notificationRoutes.patch(
  '/:id/read',
  validate({ params: idParamSchema }),
  systemController.markNotificationRead
);

export const auditLogRoutes = Router();
auditLogRoutes.use(authenticateUser, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_IN_CHIEF));
auditLogRoutes.get(
  '/',
  validate({
    query: paginationQuerySchema.extend({
      entityType: z.string().trim().optional(),
      entityId: objectIdSchema.optional(),
      actor: objectIdSchema.optional(),
    }),
  }),
  systemController.listAuditLogs
);
