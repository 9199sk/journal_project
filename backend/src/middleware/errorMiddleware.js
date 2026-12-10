import { HTTP_STATUS } from '../constants/httpStatus.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, HTTP_STATUS.NOT_FOUND));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message = err.message || 'An unexpected error occurred.';
  let details = err.details || null;

  if (err.name === 'ValidationError') {
    statusCode = HTTP_STATUS.UNPROCESSABLE_ENTITY;
    message = 'Validation failed.';
    details = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = HTTP_STATUS.CONFLICT;
    const duplicateFields = Object.keys(err.keyPattern || {});
    message = `Duplicate value for field(s): ${duplicateFields.join(', ') || 'unique field'}`;
  }

  if (!env.isProduction && statusCode >= 500) {
    console.error('[error]', err);
  }

  const response = {
    success: false,
    message,
  };

  if (details) {
    response.details = details;
  }

  if (!env.isProduction && err.stack && !err.isOperational) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};
