import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const REFRESH_COOKIE_NAME = 'jms_refresh_token';
export const CSRF_COOKIE_NAME = 'jms_csrf_token';

const DURATION_UNITS_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

export const parseDurationMs = (value, fallbackMs = 7 * 24 * 60 * 60 * 1000) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const match = String(value || '').trim().match(/^(\d+)([smhd])$/i);
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = DURATION_UNITS_MS[match[2].toLowerCase()];
  return amount * unit;
};

export const signAccessToken = ({ userId, role, tokenVersion }) => {
  return jwt.sign(
    {
      sub: String(userId),
      role,
      tokenVersion,
      type: 'access',
    },
    env.jwt.accessSecret,
    { expiresIn: env.jwt.accessExpiresIn }
  );
};

export const verifyAccessToken = (token) => {
  const payload = jwt.verify(token, env.jwt.accessSecret);
  if (payload?.type !== 'access' || !payload?.sub) {
    throw new Error('Invalid access token payload.');
  }
  return payload;
};

export const generateOpaqueToken = (bytes = 48) => crypto.randomBytes(bytes).toString('hex');

export const hashOpaqueToken = (rawToken) =>
  crypto.createHash('sha256').update(String(rawToken)).digest('hex');

export const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.cookies.secure,
  sameSite: env.cookies.sameSite,
  path: '/api',
  maxAge: parseDurationMs(env.jwt.refreshExpiresIn),
});

export const getCsrfCookieOptions = () => ({
  httpOnly: false,
  secure: env.cookies.secure,
  sameSite: env.cookies.sameSite,
  path: '/',
  maxAge: parseDurationMs(env.jwt.refreshExpiresIn),
});

export const clearAuthCookies = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.cookies.secure,
    sameSite: env.cookies.sameSite,
    path: '/api',
  });
  res.clearCookie(CSRF_COOKIE_NAME, {
    httpOnly: false,
    secure: env.cookies.secure,
    sameSite: env.cookies.sameSite,
    path: '/',
  });
};

export const setAuthCookies = (res, { refreshToken, csrfToken }) => {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
  res.cookie(CSRF_COOKIE_NAME, csrfToken, getCsrfCookieOptions());
};

export const safeTokenEquals = (a, b) => {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};
