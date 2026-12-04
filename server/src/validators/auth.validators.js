import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email().max(160).trim().toLowerCase(),
  password: z.string().min(1).max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
});

export const createUserSchema = z.object({
  name: z.string().min(2).max(120).trim(),
  email: z.string().email().max(160).trim().toLowerCase(),
  password: z.string().min(8).max(128),
  role: z.enum(['super_admin', 'admin', 'editor']).default('editor'),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(120).trim().optional(),
  role: z.enum(['super_admin', 'admin', 'editor']).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).max(128).optional(),
});
