import mongoose from 'mongoose';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { AppError } from '../utils/AppError.js';

export const validate = (schemas = {}) => (req, _res, next) => {
  const errors = [];

  for (const target of ['params', 'query', 'body']) {
    const schema = schemas[target];
    if (!schema) continue;

    const parsed = schema.safeParse(req[target]);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push({
          location: target,
          field: issue.path.join('.') || target,
          message: issue.message,
        });
      }
    } else {
      req[target] = parsed.data;
    }
  }

  if (errors.length > 0) {
    return next(new AppError('Request validation failed.', HTTP_STATUS.UNPROCESSABLE_ENTITY, errors));
  }

  return next();
};

export const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);
