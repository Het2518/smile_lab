import { ResearchArea } from '../models/ResearchArea.js';
import { Project } from '../models/Project.js';
import { Publication } from '../models/Publication.js';
import { AppError, sendSuccess } from '../utils/AppError.js';
import { slugify } from '../utils/sanitize.js';
import { recordAudit } from '../utils/audit.js';

export async function listResearchAreas(req, res, next) {
  try {
    const includeDraft = req.query.all === 'true' && Boolean(req.user);
    const filter = includeDraft ? {} : { isPublished: true };
    const items = await ResearchArea.find(filter)
      .sort({ displayOrder: 1, title: 1 })
      .populate('researcherIds', 'name slug designation photoUrl category')
      .lean();
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}

export async function getResearchAreaBySlug(req, res, next) {
  try {
    const area = await ResearchArea.findOne({ slug: req.params.slug, isPublished: true })
      .populate('researcherIds', 'name slug designation photoUrl category shortBio')
      .lean();
    if (!area) {
      throw new AppError('Research area not found', 404, 'NOT_FOUND');
    }

    const [projects, publications] = await Promise.all([
      Project.find({ researchAreaIds: area._id, isPublished: true })
        .sort({ displayOrder: 1 })
        .populate('teamIds', 'name slug designation photoUrl')
        .lean(),
      Publication.find({ researchAreaIds: area._id, isPublished: true })
        .sort({ year: -1, createdAt: -1 })
        .lean(),
    ]);

    sendSuccess(res, { area, projects, publications });
  } catch (err) {
    next(err);
  }
}

export async function createResearchArea(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.slug) {
      payload.slug = slugify(payload.title);
    }
    const created = await ResearchArea.create(payload);

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'RESEARCH_AREA_CREATE',
      entityType: 'ResearchArea',
      entityId: created._id.toString(),
      summary: `Created research area "${created.title}"`,
      req,
    });

    sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateResearchArea(req, res, next) {
  try {
    const updated = await ResearchArea.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new AppError('Research area not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'RESEARCH_AREA_UPDATE',
      entityType: 'ResearchArea',
      entityId: updated._id.toString(),
      summary: `Updated research area "${updated.title}"`,
      req,
    });

    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteResearchArea(req, res, next) {
  try {
    const deleted = await ResearchArea.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Research area not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'RESEARCH_AREA_DELETE',
      entityType: 'ResearchArea',
      entityId: req.params.id,
      summary: `Deleted research area "${deleted.title}"`,
      req,
    });

    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
