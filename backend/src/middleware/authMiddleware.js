import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import {
  CSRF_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  safeTokenEquals,
  verifyAccessToken,
} from '../utils/tokens.js';

const loadAuthenticatedUser = async (token) => {
  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Access token has expired.'
        : 'Invalid authentication token.';
    throw new AppError(message, HTTP_STATUS.UNAUTHORIZED);
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new AppError('Authenticated account no longer exists.', HTTP_STATUS.UNAUTHORIZED);
  }
  if (!user.isActive) {
    throw new AppError('Account is deactivated. Contact administrator.', HTTP_STATUS.FORBIDDEN);
  }
  if (user.tokenVersion !== payload.tokenVersion) {
    throw new AppError('Session has been invalidated. Please sign in again.', HTTP_STATUS.UNAUTHORIZED);
  }

  return user;
};

export const authenticateUser = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required.', HTTP_STATUS.UNAUTHORIZED);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Authentication token is missing.', HTTP_STATUS.UNAUTHORIZED);
    }

    req.user = await loadAuthenticatedUser(token);
    return next();
  } catch (err) {
    return next(err);
  }
};

export const optionalAuthenticateUser = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (token) {
        req.user = await loadAuthenticatedUser(token);
      }
    }
    return next();
  } catch (err) {
    return next(err);
  }
};

export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', HTTP_STATUS.UNAUTHORIZED));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError('You do not have permission to perform this action.', HTTP_STATUS.FORBIDDEN)
    );
  }

  return next();
};

/**
 * Verifies resource ownership or assignment for row-level access control.
 * - `loadResource(req)` loads the target document (should throw 404 if missing).
 * - `bypassRoles` (e.g., ['super_admin', 'editor_in_chief']) bypass ownership checks.
 * - `checkAccess(resource, user, req)` returns true/false for role-specific access.
 */
export const authorizeResourceOwnership = ({
  loadResource,
  bypassRoles = [],
  checkAccess,
}) => async (req, _res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', HTTP_STATUS.UNAUTHORIZED);
    }

    const resource = await loadResource(req);
    if (!resource) {
      throw new AppError('Requested resource not found.', HTTP_STATUS.NOT_FOUND);
    }

    req.resource = resource;

    if (bypassRoles.includes(req.user.role)) {
      return next();
    }

    const allowed = await checkAccess(resource, req.user, req);
    if (!allowed) {
      throw new AppError(
        'You are not authorized to access this resource.',
        HTTP_STATUS.FORBIDDEN
      );
    }

    return next();
  } catch (err) {
    return next(err);
  }
};

/**
 * Protects cookie-authenticated endpoints (/refresh, /logout) from CSRF attacks
 * using Origin verification + Double-Submit Cookie (X-CSRF-Token vs jms_csrf_token).
 */
export const verifyCsrfProtection = (req, _res, next) => {
  const origin = req.headers.origin;
  if (origin && !env.corsOrigins.includes(origin)) {
    return next(new AppError('Origin rejected by CSRF policy.', HTTP_STATUS.FORBIDDEN));
  }

  const hasRefreshCookie = Boolean(req.cookies?.[REFRESH_COOKIE_NAME]);
  if (hasRefreshCookie) {
    const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
    const headerToken = req.get('x-csrf-token') || req.get('x-xsrf-token');

    if (!safeTokenEquals(cookieToken, headerToken)) {
      return next(new AppError('Invalid or missing CSRF token.', HTTP_STATUS.FORBIDDEN));
    }
  }

  return next();
};
