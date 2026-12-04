export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function sendSuccess(res, data, statusCode = 200, message) {
  res.status(statusCode).json({
    success: true,
    ...(message ? { message } : {}),
    data,
  });
}

export function sendPaginated(res, items, meta, extra) {
  res.status(200).json({
    success: true,
    data: items,
    meta,
    ...(extra ? { extra } : {}),
  });
}
