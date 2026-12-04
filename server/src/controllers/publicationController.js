import { Publication } from '../models/Publication.js';
import { AppError, sendPaginated, sendSuccess } from '../utils/AppError.js';
import { slugify } from '../utils/sanitize.js';
import { recordAudit } from '../utils/audit.js';

export async function listPublications(req, res, next) {
  try {
    const includeDraft = req.query.all === 'true' && Boolean(req.user);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const filter = includeDraft ? {} : { isPublished: true };

    if (req.query.category && req.query.category !== 'all') {
      filter.category = String(req.query.category);
    }
    if (req.query.year && req.query.year !== 'all') {
      const y = Number(req.query.year);
      if (!Number.isNaN(y)) filter.year = y;
    }
    if (req.query.featured === 'true') {
      filter.isFeatured = true;
    }
    if (req.query.q) {
      const raw = String(req.query.q).trim().slice(0, 120);
      if (raw) {
        const safeRegex = new RegExp(raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [
          { title: safeRegex },
          { venue: safeRegex },
          { authors: safeRegex },
          { keywords: safeRegex },
          { doi: safeRegex },
        ];
      }
    }

    const sortOption =
      req.query.sort === 'year_asc'
        ? { year: 1, title: 1 }
        : req.query.sort === 'title'
          ? { title: 1 }
          : { year: -1, isFeatured: -1, createdAt: 1 };

    const [items, total, categoryBreakdown] = await Promise.all([
      Publication.find(filter)
        .sort(sortOption)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('researchAreaIds', 'slug title shortTitle')
        .lean(),
      Publication.countDocuments(filter),
      Publication.aggregate([
        { $match: includeDraft ? {} : { isPublished: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const counts = { Journal: 0, Conference: 0, Chapter: 0, Patent: 0, Preprint: 0 };
    for (const row of categoryBreakdown) {
      if (row._id in counts) counts[row._id] = row.count;
    }

    sendPaginated(
      res,
      items,
      { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      { counts },
    );
  } catch (err) {
    next(err);
  }
}

export async function getPublicationBySlug(req, res, next) {
  try {
    const pub = await Publication.findOne({ slug: req.params.slug, isPublished: true })
      .populate('researchAreaIds', 'slug title shortTitle')
      .populate('researcherIds', 'slug name designation photoUrl')
      .lean();
    if (!pub) {
      throw new AppError('Publication not found', 404, 'NOT_FOUND');
    }
    sendSuccess(res, pub);
  } catch (err) {
    next(err);
  }
}

export async function createPublication(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.slug) {
      payload.slug = `${slugify(payload.title).slice(0, 80)}-${Date.now().toString(36)}`;
    }
    if (!payload.pdfMediaId) delete payload.pdfMediaId;

    const created = await Publication.create(payload);

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'PUBLICATION_CREATE',
      entityType: 'Publication',
      entityId: created._id.toString(),
      summary: `Added ${created.category} publication "${created.title.slice(0, 70)}"`,
      req,
    });

    sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updatePublication(req, res, next) {
  try {
    const payload = { ...req.body };
    if (payload.pdfMediaId === '') payload.pdfMediaId = null;

    const updated = await Publication.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new AppError('Publication not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'PUBLICATION_UPDATE',
      entityType: 'Publication',
      entityId: updated._id.toString(),
      summary: `Updated publication "${updated.title.slice(0, 70)}"`,
      req,
    });

    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deletePublication(req, res, next) {
  try {
    const deleted = await Publication.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Publication not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'PUBLICATION_DELETE',
      entityType: 'Publication',
      entityId: req.params.id,
      summary: `Deleted publication "${deleted.title.slice(0, 70)}"`,
      req,
    });

    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
