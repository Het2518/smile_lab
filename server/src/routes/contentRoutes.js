import { Router } from 'express';
import {
  createResearcher,
  deleteResearcher,
  getResearcherBySlug,
  listResearchers,
  updateResearcher,
} from '../controllers/researcherController.js';
import {
  createResearchArea,
  deleteResearchArea,
  getResearchAreaBySlug,
  listResearchAreas,
  updateResearchArea,
} from '../controllers/researchAreaController.js';
import {
  createProject,
  deleteProject,
  getProjectBySlug,
  listProjects,
  updateProject,
} from '../controllers/projectController.js';
import {
  createPublication,
  deletePublication,
  getPublicationBySlug,
  listPublications,
  updatePublication,
} from '../controllers/publicationController.js';
import {
  createEvent,
  createFacility,
  createNews,
  deleteEvent,
  deleteFacility,
  deleteNews,
  getNewsBySlug,
  listEvents,
  listFacilities,
  listNews,
  updateEvent,
  updateFacility,
  updateNews,
} from '../controllers/newsEventController.js';
import { optionalAuth, requireAuth, requireRole, verifyCsrf } from '../middleware/auth.js';
import { validateBody, validateObjectIdParam } from '../middleware/validate.js';
import {
  eventSchema,
  facilitySchema,
  newsSchema,
  projectSchema,
  publicationSchema,
  researchAreaSchema,
  researcherSchema,
} from '../validators/content.validators.js';

const router = Router();
const canEdit = requireRole('super_admin', 'admin', 'editor');
const canDelete = requireRole('super_admin', 'admin');

// Researchers / People
router.get('/researchers', optionalAuth, listResearchers);
router.get('/researchers/:slug', optionalAuth, getResearcherBySlug);
router.post('/researchers', requireAuth, verifyCsrf, canEdit, validateBody(researcherSchema), createResearcher);
router.patch(
  '/researchers/:id',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateObjectIdParam(),
  validateBody(researcherSchema.partial()),
  updateResearcher,
);
router.delete('/researchers/:id', requireAuth, verifyCsrf, canDelete, validateObjectIdParam(), deleteResearcher);

// Research Areas
router.get('/research-areas', optionalAuth, listResearchAreas);
router.get('/research-areas/:slug', getResearchAreaBySlug);
router.post(
  '/research-areas',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateBody(researchAreaSchema),
  createResearchArea,
);
router.patch(
  '/research-areas/:id',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateObjectIdParam(),
  validateBody(researchAreaSchema.partial()),
  updateResearchArea,
);
router.delete(
  '/research-areas/:id',
  requireAuth,
  verifyCsrf,
  canDelete,
  validateObjectIdParam(),
  deleteResearchArea,
);

// Projects
router.get('/projects', optionalAuth, listProjects);
router.get('/projects/:slug', getProjectBySlug);
router.post('/projects', requireAuth, verifyCsrf, canEdit, validateBody(projectSchema), createProject);
router.patch(
  '/projects/:id',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateObjectIdParam(),
  validateBody(projectSchema.partial()),
  updateProject,
);
router.delete('/projects/:id', requireAuth, verifyCsrf, canDelete, validateObjectIdParam(), deleteProject);

// Publications
router.get('/publications', optionalAuth, listPublications);
router.get('/publications/:slug', getPublicationBySlug);
router.post(
  '/publications',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateBody(publicationSchema),
  createPublication,
);
router.patch(
  '/publications/:id',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateObjectIdParam(),
  validateBody(publicationSchema.partial()),
  updatePublication,
);
router.delete(
  '/publications/:id',
  requireAuth,
  verifyCsrf,
  canDelete,
  validateObjectIdParam(),
  deletePublication,
);

// News
router.get('/news', optionalAuth, listNews);
router.get('/news/:slug', getNewsBySlug);
router.post('/news', requireAuth, verifyCsrf, canEdit, validateBody(newsSchema), createNews);
router.patch(
  '/news/:id',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateObjectIdParam(),
  validateBody(newsSchema.partial()),
  updateNews,
);
router.delete('/news/:id', requireAuth, verifyCsrf, canDelete, validateObjectIdParam(), deleteNews);

// Events
router.get('/events', optionalAuth, listEvents);
router.post('/events', requireAuth, verifyCsrf, canEdit, validateBody(eventSchema), createEvent);
router.patch(
  '/events/:id',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateObjectIdParam(),
  validateBody(eventSchema.partial()),
  updateEvent,
);
router.delete('/events/:id', requireAuth, verifyCsrf, canDelete, validateObjectIdParam(), deleteEvent);

// Facilities
router.get('/facilities', optionalAuth, listFacilities);
router.post('/facilities', requireAuth, verifyCsrf, canEdit, validateBody(facilitySchema), createFacility);
router.patch(
  '/facilities/:id',
  requireAuth,
  verifyCsrf,
  canEdit,
  validateObjectIdParam(),
  validateBody(facilitySchema.partial()),
  updateFacility,
);
router.delete('/facilities/:id', requireAuth, verifyCsrf, canDelete, validateObjectIdParam(), deleteFacility);

export default router;
