import { AuditLog } from '../models/AuditLog.js';
import { paginateQuery } from '../utils/queryBuilder.js';

export const recordAuditLog = async (
  { actor = null, actorRole = 'system', action, entityType, entityId, details = {}, ipAddress = '' },
  session = null
) => {
  const doc = new AuditLog({
    actor,
    actorRole,
    action,
    entityType,
    entityId,
    details,
    ipAddress,
  });

  return session ? doc.save({ session }) : doc.save();
};

export const listAuditLogs = async (query = {}) => {
  const filter = {};
  if (query.entityType) filter.entityType = query.entityType;
  if (query.entityId) filter.entityId = query.entityId;
  if (query.actor) filter.actor = query.actor;

  return paginateQuery(AuditLog, {
    filter,
    page: query.page,
    limit: query.limit,
    sort: query.sort || '-createdAt',
    allowedSortFields: ['createdAt', 'action', 'entityType'],
    populate: { path: 'actor', select: 'name email role' },
  });
};
