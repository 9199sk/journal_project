import { HTTP_STATUS } from '../constants/httpStatus.js';
import { Notification } from '../models/Notification.js';
import { AppError } from '../utils/AppError.js';
import { paginateQuery } from '../utils/queryBuilder.js';

export const createNotification = async (
  { recipient, type = 'system', title, message, relatedManuscript = null },
  session = null
) => {
  const doc = new Notification({
    recipient,
    type,
    title,
    message,
    relatedManuscript,
  });

  return session ? doc.save({ session }) : doc.save();
};

export const listNotifications = async (query = {}) => {
  const filter = {};
  if (query.recipient) filter.recipient = query.recipient;
  if (query.isRead !== undefined) filter.isRead = query.isRead === 'true';

  return paginateQuery(Notification, {
    filter,
    page: query.page,
    limit: query.limit,
    sort: '-createdAt',
    allowedSortFields: ['createdAt', 'isRead'],
  });
};

export const markNotificationRead = async (id) => {
  const updated = await Notification.findByIdAndUpdate(
    id,
    { isRead: true, readAt: new Date() },
    { new: true }
  );

  if (!updated) {
    throw new AppError('Notification not found.', HTTP_STATUS.NOT_FOUND);
  }

  return updated;
};
