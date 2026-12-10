import bcrypt from 'bcryptjs';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { paginateQuery } from '../utils/queryBuilder.js';
import { withTransaction } from '../utils/transaction.js';
import { recordAuditLog } from './audit.service.js';

const SALT_ROUNDS = 12;

export const createUser = async (payload) => {
  const existing = await User.findOne({ email: payload.email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists.', HTTP_STATUS.CONFLICT);
  }

  const passwordHash = await bcrypt.hash(payload.password, SALT_ROUNDS);

  const user = await User.create({
    name: payload.name,
    email: payload.email,
    passwordHash,
    role: payload.role,
    affiliation: payload.affiliation,
    expertise: payload.expertise,
    orcid: payload.orcid || undefined,
  });

  return user.toJSON();
};

export const listUsers = async (query = {}) => {
  const filter = {};
  if (query.role) filter.role = query.role;
  if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';

  return paginateQuery(User, {
    filter,
    search: query.search,
    searchFields: ['name', 'email', 'affiliation'],
    page: query.page,
    limit: query.limit,
    sort: query.sort || '-createdAt',
    allowedSortFields: ['name', 'role', 'createdAt'],
  });
};

export const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    throw new AppError('User not found.', HTTP_STATUS.NOT_FOUND);
  }
  return user;
};

export const updateUserStatus = async (targetUserId, isActive, actor, ipAddress = '') => {
  return withTransaction(async (session) => {
    const user = await User.findById(targetUserId).session(session);
    if (!user) {
      throw new AppError('User not found.', HTTP_STATUS.NOT_FOUND);
    }
    if (String(user._id) === String(actor._id) && !isActive) {
      throw new AppError('Administrators cannot deactivate their own active account.', HTTP_STATUS.CONFLICT);
    }

    user.isActive = isActive;
    if (!isActive) {
      user.tokenVersion += 1;
      await RefreshToken.updateMany(
        { user: user._id, revokedAt: null },
        { revokedAt: new Date() },
        { session }
      );
    }
    await user.save({ session });

    await recordAuditLog(
      {
        actor: actor._id,
        actorRole: actor.role,
        action: isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
        entityType: 'User',
        entityId: user._id,
        ipAddress,
      },
      session
    );

    return user.toJSON();
  });
};

export const updateUserRole = async (targetUserId, newRole, actor, ipAddress = '') => {
  return withTransaction(async (session) => {
    const user = await User.findById(targetUserId).session(session);
    if (!user) {
      throw new AppError('User not found.', HTTP_STATUS.NOT_FOUND);
    }

    const previousRole = user.role;
    user.role = newRole;
    user.tokenVersion += 1;
    await user.save({ session });

    await RefreshToken.updateMany(
      { user: user._id, revokedAt: null },
      { revokedAt: new Date() },
      { session }
    );

    await recordAuditLog(
      {
        actor: actor._id,
        actorRole: actor.role,
        action: 'USER_ROLE_UPDATED',
        entityType: 'User',
        entityId: user._id,
        details: { from: previousRole, to: newRole },
        ipAddress,
      },
      session
    );

    return user.toJSON();
  });
};
