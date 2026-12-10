import crypto from 'node:crypto';

export const generateTrackingCode = (prefix = 'JMS') => {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${year}-${suffix}`;
};
