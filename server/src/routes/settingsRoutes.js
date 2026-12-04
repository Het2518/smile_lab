import { Router } from 'express';
import {
  createHomepageSection,
  createNavigation,
  deleteHomepageSection,
  deleteNavigation,
  getPublicBootstrap,
  getSettings,
  listHomepageSections,
  listNavigation,
  reorderHomepageSections,
  updateHomepageSection,
  updateNavigation,
  updateSettings,
} from '../controllers/settingsController.js';
import { getDashboardOverview } from '../controllers/dashboardController.js';
import { requireAuth, requireRole, verifyCsrf } from '../middleware/auth.js';
import { validateBody, validateObjectIdParam } from '../middleware/validate.js';
import {
  homepageSectionSchema,
  navigationMenuSchema,
  reorderSectionsSchema,
  websiteSettingsUpdateSchema,
} from '../validators/settings.validators.js';

const router = Router();

// Public bootstrap & settings
router.get('/public/bootstrap', getPublicBootstrap);
router.get('/settings', getSettings);
router.patch(
  '/settings',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin', 'admin'),
  validateBody(websiteSettingsUpdateSchema),
  updateSettings,
);

// Dashboard overview
router.get(
  '/admin/overview',
  requireAuth,
  requireRole('super_admin', 'admin', 'editor'),
  getDashboardOverview,
);

// Homepage sections
router.get('/homepage-sections', listHomepageSections);
router.post(
  '/homepage-sections',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin', 'admin'),
  validateBody(homepageSectionSchema),
  createHomepageSection,
);
router.patch(
  '/homepage-sections/reorder',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin', 'admin'),
  validateBody(reorderSectionsSchema),
  reorderHomepageSections,
);
router.patch(
  '/homepage-sections/:id',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin', 'admin'),
  validateObjectIdParam(),
  validateBody(homepageSectionSchema.partial()),
  updateHomepageSection,
);
router.delete(
  '/homepage-sections/:id',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin', 'admin'),
  validateObjectIdParam(),
  deleteHomepageSection,
);

// Navigation menus
router.get('/navigation', listNavigation);
router.post(
  '/navigation',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin', 'admin'),
  validateBody(navigationMenuSchema),
  createNavigation,
);
router.patch(
  '/navigation/:id',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin', 'admin'),
  validateObjectIdParam(),
  validateBody(navigationMenuSchema.partial()),
  updateNavigation,
);
router.delete(
  '/navigation/:id',
  requireAuth,
  verifyCsrf,
  requireRole('super_admin', 'admin'),
  validateObjectIdParam(),
  deleteNavigation,
);

export default router;
