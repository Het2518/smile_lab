import { Router } from 'express';
import {
  deleteApplication,
  downloadApplicationCv,
  getApplicationById,
  listApplications,
  submitApplication,
  updateApplication,
} from '../controllers/applicationController.js';
import { requireAuth, requireRole, verifyCsrf } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/security.js';
import { memoryUpload } from '../middleware/upload.js';
import { validateBody, validateObjectIdParam } from '../middleware/validate.js';
import {
  applicationCreateSchema,
  applicationUpdateSchema,
} from '../validators/application.validators.js';

const router = Router();
const canReview = requireRole('super_admin', 'admin', 'editor');
const canDelete = requireRole('super_admin', 'admin');

router.post(
  '/applications',
  contactLimiter,
  memoryUpload.single('cv'),
  validateBody(applicationCreateSchema),
  submitApplication,
);

router.get('/applications', requireAuth, canReview, listApplications);
router.get('/applications/:id', requireAuth, canReview, validateObjectIdParam(), getApplicationById);
router.get(
  '/applications/:id/cv',
  requireAuth,
  canReview,
  validateObjectIdParam(),
  downloadApplicationCv,
);
router.patch(
  '/applications/:id',
  requireAuth,
  verifyCsrf,
  canReview,
  validateObjectIdParam(),
  validateBody(applicationUpdateSchema),
  updateApplication,
);
router.delete(
  '/applications/:id',
  requireAuth,
  verifyCsrf,
  canDelete,
  validateObjectIdParam(),
  deleteApplication,
);

export default router;
