import { Researcher } from '../models/Researcher.js';
import { Project } from '../models/Project.js';
import { Publication } from '../models/Publication.js';
import { AppError, sendSuccess } from '../utils/AppError.js';
import { slugify } from '../utils/sanitize.js';
import { recordAudit } from '../utils/audit.js';

export async function listResearchers(req, res, next) {
  try {
    const includeHidden = req.query.all === 'true' && Boolean(req.user);
    const filter = includeHidden ? {} : { isVisible: true };
    if (req.query.category && req.query.category !== 'all') {
      filter.category = String(req.query.category);
    }
    const items = await Researcher.find(filter).sort({ displayOrder: 1, name: 1 }).lean();
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}

export async function getResearcherBySlug(req, res, next) {
  try {
    const includeHidden = Boolean(req.user);
    const query = includeHidden
      ? { slug: req.params.slug }
      : { slug: req.params.slug, isVisible: true };
    const researcher = await Researcher.findOne(query).lean();
    if (!researcher) {
      throw new AppError('Researcher profile not found', 404, 'NOT_FOUND');
    }

    const [projects, publications] = await Promise.all([
      Project.find({ teamIds: researcher._id, isPublished: true })
        .select('slug title status overview coverImageUrl')
        .lean(),
      Publication.find({
        isPublished: true,
        $or: [
          { researcherIds: researcher._id },
          { authors: { $regex: researcher.name.split(' ').slice(-1)[0], $options: 'i' } },
        ],
      })
        .sort({ year: -1, createdAt: -1 })
        .limit(30)
        .lean(),
    ]);

    sendSuccess(res, { researcher, projects, publications });
  } catch (err) {
    next(err);
  }
}

export async function createResearcher(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.slug) {
      payload.slug = slugify(payload.name);
    }
    if (!payload.photoMediaId) delete payload.photoMediaId;

    const created = await Researcher.create(payload);

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'RESEARCHER_CREATE',
      entityType: 'Researcher',
      entityId: created._id.toString(),
      summary: `Created researcher profile "${created.name}" (${created.category})`,
      req,
    });

    sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateResearcher(req, res, next) {
  try {
    const payload = { ...req.body };
    if (payload.photoMediaId === '') payload.photoMediaId = null;

    const updated = await Researcher.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true },
    ).lean();

    if (!updated) {
      throw new AppError('Researcher not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'RESEARCHER_UPDATE',
      entityType: 'Researcher',
      entityId: updated._id.toString(),
      summary: `Updated researcher profile "${updated.name}"`,
      req,
    });

    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteResearcher(req, res, next) {
  try {
    const deleted = await Researcher.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Researcher not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'RESEARCHER_DELETE',
      entityType: 'Researcher',
      entityId: req.params.id,
      summary: `Deleted researcher profile "${deleted.name}"`,
      req,
    });

    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
