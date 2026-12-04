import { Router } from 'express';
import {
  changePassword,
  createUser,
  deleteUser,
  getMe,
  listAuditLogs,
  listUsers,
  login,
  logout,
  refresh,
  updateUser,
} from '../controllers/authController.js';
import { requireAuth, requireRole, verifyCsrf } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/security.js';
import { validateBody, validateObjectIdParam } from '../middleware/validate.js';
import {
  changePasswordSchema,
  createUserSchema,
  loginSchema,
  updateUserSchema,
} from '../validators/auth.validators.js';

const router = Router();

router.post('/login', loginLimiter, validateBody(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', requireAuth, verifyCsrf, logout);
router.get('/me', requireAuth, getMe);
router.post(
  '/change-password',
  requireAuth,
  verifyCsrf,
  validateBody(changePasswordSchema),
  changePassword,
);

// Super Admin User Management & Audit Logs
router.get('/users', requireAuth, requireRole('super_admin'), listUsers);
router.post(
  '/users',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin'),
  validateBody(createUserSchema),
  createUser,
);
router.patch(
  '/users/:id',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin'),
  validateObjectIdParam(),
  validateBody(updateUserSchema),
  updateUser,
);
router.delete(
  '/users/:id',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin'),
  validateObjectIdParam(),
  deleteUser,
);

router.get('/audit-logs', requireAuth, requireRole('super_admin', 'admin'), listAuditLogs);

export default router;
