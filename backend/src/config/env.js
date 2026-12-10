import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (rawOrigins) => {
  if (!rawOrigins) return ['http://localhost:5173'];
  return rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const resolveSecret = (envVarValue, label) => {
  if (envVarValue) return envVarValue;
  if (process.env.NODE_ENV === 'production') return '';
  const ephemeral = crypto.randomBytes(32).toString('hex');
  if (process.env.NODE_ENV !== 'test') {
    console.warn(`[security] ${label} is not set; using an ephemeral process secret for ${process.env.NODE_ENV || 'development'}.`);
  }
  return ephemeral;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || '',
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  jwt: {
    accessSecret: resolveSecret(process.env.JWT_ACCESS_SECRET, 'JWT_ACCESS_SECRET'),
    refreshSecret: resolveSecret(process.env.JWT_REFRESH_SECRET, 'JWT_REFRESH_SECRET'),
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  cookies: {
    sameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === 'production' ? 'strict' : 'lax'),
    secure: process.env.NODE_ENV === 'production',
  },
  requireEmailVerification: process.env.REQUIRE_EMAIL_VERIFICATION === 'true',
  storage: {
    endpoint: process.env.STORAGE_ENDPOINT || '',
    region: process.env.STORAGE_REGION || 'us-east-1',
    bucket: process.env.STORAGE_BUCKET || '',
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY || '',
    signedUrlTtlSeconds: Number(process.env.STORAGE_SIGNED_URL_TTL_SECONDS) || 180,
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'Editorial Office <noreply@example.org>',
  },
};

export const validateRuntimeEnv = () => {
  if (env.isProduction) {
    const required = [
      ['MONGODB_URI', env.mongodbUri],
      ['JWT_ACCESS_SECRET', env.jwt.accessSecret],
      ['JWT_REFRESH_SECRET', env.jwt.refreshSecret],
    ];
    const missing = required.filter(([, value]) => !value).map(([key]) => key);
    if (missing.length > 0) {
      throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
    }
  }
};
