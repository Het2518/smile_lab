import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_PDF_MIMES = new Set(['application/pdf']);

const maxBytes = Math.max(env.UPLOAD_MAX_IMAGE_MB, env.UPLOAD_MAX_PDF_MB) * 1024 * 1024;

export const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxBytes,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const mime = file.mimetype.toLowerCase();
    if (!ALLOWED_IMAGE_MIMES.has(mime) && !ALLOWED_PDF_MIMES.has(mime)) {
      cb(
        new AppError(
          'Unsupported file type. Only PNG, JPEG, WebP, GIF images and PDF files are allowed.',
          400,
          'INVALID_FILE_TYPE',
        ),
      );
      return;
    }
    cb(null, true);
  },
});
