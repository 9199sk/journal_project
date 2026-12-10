import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ROLES } from '../constants/roles.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import {
  generateOpaqueToken,
  hashOpaqueToken,
  parseDurationMs,
  signAccessToken,
} from '../utils/tokens.js';
import { withTransaction } from '../utils/transaction.js';
import { recordAuditLog } from './audit.service.js';
import { sendEmail } from './mail.service.js';

const SALT_ROUNDS = 12;
const DUMMY_PASSWORD_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO9W2s3mS9W9J8Z9Z9Z9Z9Z9Z9Z9Z9Z9u';

const issueSessionTokens = async (user, { userAgent = '', ipAddress = '' }, session = null) => {
  const rawRefreshToken = generateOpaqueToken(48);
  const csrfToken = generateOpaqueToken(24);
  const expiresAt = new Date(Date.now() + parseDurationMs(env.jwt.refreshExpiresIn));

  const refreshDoc = new RefreshToken({
    user: user._id,
    tokenHash: hashOpaqueToken(rawRefreshToken),
    expiresAt,
    userAgent,
    ipAddress,
  });

  if (session) {
    await refreshDoc.save({ session });
  } else {
    await refreshDoc.save();
  }

  const accessToken = signAccessToken({
    userId: user._id,
    role: user.role,
    tokenVersion: user.tokenVersion,
  });

  return {
    accessToken,
    refreshToken: rawRefreshToken,
    csrfToken,
  };
};

export const registerAuthor = async (payload, meta = {}) => {
  const existing = await User.findOne({ email: payload.email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists.', HTTP_STATUS.CONFLICT);
  }

  const passwordHash = await bcrypt.hash(payload.password, SALT_ROUNDS);
  const rawVerifyToken = generateOpaqueToken(32);

  const result = await withTransaction(async (session) => {
    const user = new User({
      name: payload.name,
      email: payload.email,
      passwordHash,
      // Never trust role supplied by client on public registration
      role: ROLES.AUTHOR,
      affiliation: payload.affiliation || '',
      expertise: payload.expertise || [],
      orcid: payload.orcid || undefined,
      isActive: true,
      emailVerified: false,
      emailVerificationTokenHash: hashOpaqueToken(rawVerifyToken),
      emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      lastLoginAt: new Date(),
    });

    await user.save({ session });

    const tokens = await issueSessionTokens(user, meta, session);

    await recordAuditLog(
      {
        actor: user._id,
        actorRole: user.role,
        action: 'USER_REGISTERED',
        entityType: 'User',
        entityId: user._id,
        details: { email: user.email },
        ipAddress: meta.ipAddress || '',
      },
      session
    );

    return { user: user.toJSON(), ...tokens };
  });

  await sendEmail({
    to: result.user.email,
    subject: 'Verify your Academic Journal account',
    text: `Welcome ${result.user.name}. Verify your email using token: ${rawVerifyToken}\nLink: ${env.frontendUrl}/verify-email?token=${rawVerifyToken}`,
  });

  return result;
};

export const loginUser = async ({ email, password }, meta = {}) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  const hashToCompare = user ? user.passwordHash : DUMMY_PASSWORD_HASH;
  const passwordMatches = await bcrypt.compare(password, hashToCompare);

  if (!user || !passwordMatches) {
    throw new AppError('Invalid email or password.', HTTP_STATUS.UNAUTHORIZED);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated. Contact administrator.', HTTP_STATUS.FORBIDDEN);
  }

  if (env.requireEmailVerification && !user.emailVerified) {
    throw new AppError('Please verify your email address before signing in.', HTTP_STATUS.FORBIDDEN);
  }

  return withTransaction(async (session) => {
    user.lastLoginAt = new Date();
    await user.save({ session });

    const tokens = await issueSessionTokens(user, meta, session);

    await recordAuditLog(
      {
        actor: user._id,
        actorRole: user.role,
        action: 'USER_LOGIN',
        entityType: 'User',
        entityId: user._id,
        ipAddress: meta.ipAddress || '',
      },
      session
    );

    return { user: user.toJSON(), ...tokens };
  });
};

export const refreshSession = async (rawRefreshToken, meta = {}) => {
  if (!rawRefreshToken) {
    throw new AppError('Refresh token is missing.', HTTP_STATUS.UNAUTHORIZED);
  }

  const incomingHash = hashOpaqueToken(rawRefreshToken);
  const existingToken = await RefreshToken.findOne({ tokenHash: incomingHash });

  if (!existingToken) {
    throw new AppError('Invalid refresh session.', HTTP_STATUS.UNAUTHORIZED);
  }

  if (existingToken.revokedAt) {
    // Reuse detection: revoke all active sessions for this user
    await RefreshToken.updateMany(
      { user: existingToken.user, revokedAt: null },
      { revokedAt: new Date() }
    );
    await recordAuditLog({
      actor: existingToken.user,
      actorRole: 'unknown',
      action: 'REFRESH_TOKEN_REUSE_DETECTED',
      entityType: 'User',
      entityId: existingToken.user,
      ipAddress: meta.ipAddress || '',
    });
    throw new AppError('Refresh token reuse detected. All sessions revoked.', HTTP_STATUS.UNAUTHORIZED);
  }

  if (existingToken.expiresAt <= new Date()) {
    existingToken.revokedAt = new Date();
    await existingToken.save();
    throw new AppError('Refresh token has expired. Please sign in again.', HTTP_STATUS.UNAUTHORIZED);
  }

  const user = await User.findById(existingToken.user);
  if (!user) {
    throw new AppError('User account no longer exists.', HTTP_STATUS.UNAUTHORIZED);
  }
  if (!user.isActive) {
    throw new AppError('Account is deactivated. Contact administrator.', HTTP_STATUS.FORBIDDEN);
  }

  return withTransaction(async (session) => {
    const tokens = await issueSessionTokens(user, meta, session);

    existingToken.revokedAt = new Date();
    existingToken.replacedByTokenHash = hashOpaqueToken(tokens.refreshToken);
    await existingToken.save({ session });

    return { user: user.toJSON(), ...tokens };
  });
};

export const logoutUser = async (rawRefreshToken, actor = null, ipAddress = '') => {
  if (rawRefreshToken) {
    const tokenHash = hashOpaqueToken(rawRefreshToken);
    const tokenDoc = await RefreshToken.findOneAndUpdate(
      { tokenHash, revokedAt: null },
      { revokedAt: new Date() },
      { new: true }
    );

    if (tokenDoc) {
      await recordAuditLog({
        actor: actor?._id || tokenDoc.user,
        actorRole: actor?.role || 'unknown',
        action: 'USER_LOGOUT',
        entityType: 'User',
        entityId: tokenDoc.user,
        ipAddress,
      });
    }
  }
};

export const forgotPassword = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
  if (!user) {
    return;
  }

  const rawResetToken = generateOpaqueToken(32);
  user.passwordResetTokenHash = hashOpaqueToken(rawResetToken);
  user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'Reset your Academic Journal password',
    text: `Use this token to reset your password (valid for 30 minutes): ${rawResetToken}\nLink: ${env.frontendUrl}/reset-password?token=${rawResetToken}`,
  });
};

export const resetPassword = async ({ token, password }, ipAddress = '') => {
  const tokenHash = hashOpaqueToken(token);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', HTTP_STATUS.BAD_REQUEST);
  }

  const newHash = await bcrypt.hash(password, SALT_ROUNDS);

  await withTransaction(async (session) => {
    user.passwordHash = newHash;
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    user.tokenVersion += 1;
    await user.save({ session });

    await RefreshToken.updateMany(
      { user: user._id, revokedAt: null },
      { revokedAt: new Date() },
      { session }
    );

    await recordAuditLog(
      {
        actor: user._id,
        actorRole: user.role,
        action: 'PASSWORD_RESET',
        entityType: 'User',
        entityId: user._id,
        ipAddress,
      },
      session
    );
  });
};

export const changePassword = async (userId, { currentPassword, newPassword }, ipAddress = '') => {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new AppError('User not found.', HTTP_STATUS.NOT_FOUND);
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new AppError('Current password is incorrect.', HTTP_STATUS.UNAUTHORIZED);
  }

  const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await withTransaction(async (session) => {
    user.passwordHash = newHash;
    user.tokenVersion += 1;
    await user.save({ session });

    await RefreshToken.updateMany(
      { user: user._id, revokedAt: null },
      { revokedAt: new Date() },
      { session }
    );

    await recordAuditLog(
      {
        actor: user._id,
        actorRole: user.role,
        action: 'PASSWORD_CHANGED',
        entityType: 'User',
        entityId: user._id,
        ipAddress,
      },
      session
    );
  });
};

export const verifyEmail = async (token, ipAddress = '') => {
  const tokenHash = hashOpaqueToken(token);
  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: { $gt: new Date() },
  }).select('+emailVerificationTokenHash +emailVerificationExpiresAt');

  if (!user) {
    throw new AppError('Email verification token is invalid or has expired.', HTTP_STATUS.BAD_REQUEST);
  }

  user.emailVerified = true;
  user.emailVerificationTokenHash = null;
  user.emailVerificationExpiresAt = null;
  await user.save();

  await recordAuditLog({
    actor: user._id,
    actorRole: user.role,
    action: 'EMAIL_VERIFIED',
    entityType: 'User',
    entityId: user._id,
    ipAddress,
  });

  return user.toJSON();
};

export const resendVerificationEmail = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
  if (!user || user.emailVerified) {
    return;
  }

  const rawVerifyToken = generateOpaqueToken(32);
  user.emailVerificationTokenHash = hashOpaqueToken(rawVerifyToken);
  user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'Verify your Academic Journal account',
    text: `Verify your email using token: ${rawVerifyToken}\nLink: ${env.frontendUrl}/verify-email?token=${rawVerifyToken}`,
  });
};
