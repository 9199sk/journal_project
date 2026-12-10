import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import {
  authenticateUser,
  optionalAuthenticateUser,
  verifyCsrfProtection,
} from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authRateLimiter, validate({ body: registerSchema }), authController.register);
router.post('/login', authRateLimiter, validate({ body: loginSchema }), authController.login);
router.post('/refresh', authRateLimiter, verifyCsrfProtection, authController.refresh);
router.post('/logout', verifyCsrfProtection, optionalAuthenticateUser, authController.logout);
router.get('/me', authenticateUser, authController.getMe);
router.post(
  '/forgot-password',
  authRateLimiter,
  validate({ body: forgotPasswordSchema }),
  authController.forgotPassword
);
router.post(
  '/reset-password',
  authRateLimiter,
  validate({ body: resetPasswordSchema }),
  authController.resetPassword
);
router.post(
  '/change-password',
  authenticateUser,
  validate({ body: changePasswordSchema }),
  authController.changePassword
);
router.post(
  '/verify-email',
  authRateLimiter,
  validate({ body: verifyEmailSchema }),
  authController.verifyEmail
);
router.post(
  '/resend-verification',
  authRateLimiter,
  validate({ body: resendVerificationSchema }),
  authController.resendVerification
);

export default router;
