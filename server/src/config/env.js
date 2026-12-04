import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/smile_lab'),
  MONGODB_FALLBACK_URI: z.string().optional().default(''),
  CLIENT_URL: z.string().min(1).default('http://localhost:5173'),
  ALLOW_VERCEL_PREVIEWS: z
    .enum(['true', 'false'])
    .optional()
    .default('true'),
  COOKIE_SAME_SITE: z.enum(['strict', 'lax', 'none']).optional(),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters')
    .default('smile_lab_dev_access_secret_key_change_in_production_2026_dau'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16, 'JWT_REFRESH_SECRET must be at least 16 characters')
    .default('smile_lab_dev_refresh_secret_key_change_in_production_2026_dau'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  ADMIN_SEED_EMAIL: z.string().email().default('admin@smilelab.local'),
  ADMIN_SEED_PASSWORD: z.string().min(8).default('SmileLab@Admin2026'),
  ADMIN_SEED_NAME: z.string().default('SMILE Lab Super Admin'),
  UPLOAD_MAX_IMAGE_MB: z.coerce.number().positive().default(5),
  UPLOAD_MAX_PDF_MB: z.coerce.number().positive().default(15),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');
