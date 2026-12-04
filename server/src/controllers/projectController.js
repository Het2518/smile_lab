import { Project } from '../models/Project.js';
import { AppError, sendPaginated, sendSuccess } from '../utils/AppError.js';
import { slugify } from '../utils/sanitize.js';
import { recordAudit } from '../utils/audit.js';

export async function listProjects(req, res, next) {
  try {
    const includeDraft = req.query.all === 'true' && Boolean(req.user);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const filter = includeDraft ? {} : { isPublished: true };

    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status);
    }
    if (req.query.featured === 'true') {
      filter.isFeatured = true;
    }
    if (req.query.area) {
      filter.researchAreaIds = String(req.query.area);
    }

    const [items, total] = await Promise.all([
      Project.find(filter)
        .sort({ displayOrder: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('researchAreaIds', 'slug title shortTitle')
        .populate('teamIds', 'slug name designation photoUrl category')
        .lean(),
      Project.countDocuments(filter),
    ]);

    sendPaginated(res, items, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    next(err);
  }
}

export async function getProjectBySlug(req, res, next) {
  try {
    const project = await Project.findOne({ slug: req.params.slug, isPublished: true })
      .populate('researchAreaIds', 'slug title shortTitle summary')
      .populate('teamIds', 'slug name designation photoUrl category email')
      .populate('publicationIds', 'slug title category year authors venue doi externalUrl pdfUrl')
      .lean();
    if (!project) {
      throw new AppError('Project not found', 404, 'NOT_FOUND');
    }
    sendSuccess(res, project);
  } catch (err) {
    next(err);
  }
}

export async function createProject(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.slug) {
      payload.slug = slugify(payload.title);
    }
    const created = await Project.create(payload);

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'PROJECT_CREATE',
      entityType: 'Project',
      entityId: created._id.toString(),
      summary: `Created project "${created.title}" (${created.status})`,
      req,
    });

    sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new AppError('Project not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'PROJECT_UPDATE',
      entityType: 'Project',
      entityId: updated._id.toString(),
      summary: `Updated project "${updated.title}"`,
      req,
    });

    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Project not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'PROJECT_DELETE',
      entityType: 'Project',
      entityId: req.params.id,
      summary: `Deleted project "${deleted.title}"`,
      req,
    });

    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
