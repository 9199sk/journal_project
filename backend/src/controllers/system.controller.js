import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ROLES } from '../constants/roles.js';
import { Notification } from '../models/Notification.js';
import * as auditService from '../services/audit.service.js';
import * as notificationService from '../services/notification.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const scopedQuery = {
    ...req.query,
    recipient:
      req.user.role === ROLES.SUPER_ADMIN && req.query.recipient
        ? req.query.recipient
        : String(req.user._id),
  };

  const result = await notificationService.listNotifications(scopedQuery);
  return sendSuccess(res, {
    message: 'Notifications retrieved.',
    data: result.items,
    meta: result.meta,
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const existing = await Notification.findById(req.params.id);
  if (!existing) {
    throw new AppError('Notification not found.', HTTP_STATUS.NOT_FOUND);
  }
  if (
    req.user.role !== ROLES.SUPER_ADMIN &&
    String(existing.recipient) !== String(req.user._id)
  ) {
    throw new AppError('You are not authorized to modify this notification.', HTTP_STATUS.FORBIDDEN);
  }

  const item = await notificationService.markNotificationRead(req.params.id);
  return sendSuccess(res, {
    message: 'Notification marked as read.',
    data: item,
  });
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const result = await auditService.listAuditLogs(req.query);
  return sendSuccess(res, {
    message: 'Audit logs retrieved.',
    data: result.items,
    meta: result.meta,
  });
});
