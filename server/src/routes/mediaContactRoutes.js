import { Router } from 'express';
import {
  deleteMedia,
  listMedia,
  replaceMedia,
  updateMediaMeta,
  uploadMedia,
} from '../controllers/mediaController.js';
import {
  deleteMessage,
  listMessages,
  submitContact,
  updateMessage,
} from '../controllers/contactController.js';
import { requireAuth, requireRole, verifyCsrf } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/security.js';
import { memoryUpload } from '../middleware/upload.js';
import { validateBody, validateObjectIdParam } from '../middleware/validate.js';
import { contactCreateSchema, contactUpdateSchema } from '../validators/content.validators.js';

const router = Router();
const canEdit = requireRole('super_admin', 'admin', 'editor');
const canManage = requireRole('super_admin', 'admin');

// Media Library
router.get('/media', requireAuth, canEdit, listMedia);
router.post('/media/upload', requireAuth, verifyCsrf, canEdit, memoryUpload.single('file'), uploadMedia);
router.put(
  '/media/:id/replace',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateObjectIdParam(),
  memoryUpload.single('file'),
  replaceMedia,
);
router.patch('/media/:id', requireAuth, verifyCsrf, canEdit, validateObjectIdParam(), updateMediaMeta);
router.delete('/media/:id', requireAuth, verifyCsrf, canManage, validateObjectIdParam(), deleteMedia);

// Contact Inquiries
router.post('/contact', contactLimiter, validateBody(contactCreateSchema), submitContact);
router.get('/contact', requireAuth, canEdit, listMessages);
router.patch(
  '/contact/:id',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateObjectIdParam(),
  validateBody(contactUpdateSchema),
  updateMessage,
);
router.delete('/contact/:id', requireAuth, verifyCsrf, canManage, validateObjectIdParam(), deleteMessage);

export default router;
