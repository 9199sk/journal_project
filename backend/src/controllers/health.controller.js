import { getDatabaseStatus } from '../config/db.js';
import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getHealthStatus = (_req, res) => {
  const dbStatus = getDatabaseStatus();

  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'API service is running.',
    data: {
      service: 'journal-management-api',
      environment: env.nodeEnv,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database: dbStatus,
    },
  });
};
