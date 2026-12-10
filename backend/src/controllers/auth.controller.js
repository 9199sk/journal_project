import { HTTP_STATUS } from '../constants/httpStatus.js';
import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookies, REFRESH_COOKIE_NAME, setAuthCookies } from '../utils/tokens.js';

const extractRequestMeta = (req) => ({
  userAgent: req.get('user-agent') || '',
  ipAddress: req.ip || '',
});

export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken, csrfToken } = await authService.registerAuthor(
    req.body,
    extractRequestMeta(req)
  );

  setAuthCookies(res, { refreshToken, csrfToken });

  return sendSuccess(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Registration successful. Please verify your email address.',
    data: { user, accessToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken, csrfToken } = await authService.loginUser(
    req.body,
    extractRequestMeta(req)
  );

  setAuthCookies(res, { refreshToken, csrfToken });

  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Signed in successfully.',
    data: { user, accessToken },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  const { user, accessToken, refreshToken, csrfToken } = await authService.refreshSession(
    rawRefreshToken,
    extractRequestMeta(req)
  );

  setAuthCookies(res, { refreshToken, csrfToken });

  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Session refreshed successfully.',
    data: { user, accessToken },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  await authService.logoutUser(rawRefreshToken, req.user || null, req.ip || '');
  clearAuthCookies(res);

  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Authenticated profile retrieved.',
    data: req.user,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'If an active account exists for that email, a password reset link has been sent.',
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body, req.ip || '');
  clearAuthCookies(res);

  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Password reset successful. Please sign in with your new password.',
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body, req.ip || '');
  clearAuthCookies(res);

  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Password changed successfully. Please sign in again.',
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmail(req.body.token, req.ip || '');
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Email address verified successfully.',
    data: user,
  });
});

export const resendVerification = asyncHandler(async (req, res) => {
  await authService.resendVerificationEmail(req.body.email);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'If your account requires verification, a new verification email has been sent.',
  });
});
