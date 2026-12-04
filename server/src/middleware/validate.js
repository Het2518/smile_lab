import { AppError } from '../utils/AppError.js';
import { isValidObjectId } from '../utils/sanitize.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(result.error);
      return;
    }
    req.body = result.data;
    next();
  };
}

export function validateObjectIdParam(paramName = 'id') {
  return (req, _res, next) => {
    const val = req.params[paramName];
    if (!val || !isValidObjectId(val)) {
      next(new AppError(`Invalid ${paramName}`, 400, 'INVALID_ID'));
      return;
    }
    next();
  };
}
