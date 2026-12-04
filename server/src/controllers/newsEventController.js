import { NewsItem } from '../models/NewsItem.js';
import { EventItem } from '../models/EventItem.js';
import { Facility } from '../models/Facility.js';
import { AppError, sendPaginated, sendSuccess } from '../utils/AppError.js';
import { slugify } from '../utils/sanitize.js';
import { recordAudit } from '../utils/audit.js';

export async function listNews(req, res, next) {
  try {
    const includeDraft = req.query.all === 'true' && Boolean(req.user);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const filter = includeDraft ? {} : { status: 'published' };
    if (req.query.type && req.query.type !== 'all') {
      filter.type = String(req.query.type);
    }

    const [items, total] = await Promise.all([
      NewsItem.find(filter)
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      NewsItem.countDocuments(filter),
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

export async function getNewsBySlug(req, res, next) {
  try {
    const item = await NewsItem.findOne({ slug: req.params.slug, status: 'published' }).lean();
    if (!item) {
      throw new AppError('News article not found', 404, 'NOT_FOUND');
    }
    sendSuccess(res, item);
  } catch (err) {
    next(err);
  }
}

export async function createNews(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.slug) {
      payload.slug = `${slugify(payload.title).slice(0, 80)}-${Date.now().toString(36)}`;
    }
    const created = await NewsItem.create(payload);

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'NEWS_CREATE',
      entityType: 'NewsItem',
      entityId: created._id.toString(),
      summary: `Created news "${created.title}" (${created.status})`,
      req,
    });

    sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateNews(req, res, next) {
  try {
    const updated = await NewsItem.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new AppError('News article not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'NEWS_UPDATE',
      entityType: 'NewsItem',
      entityId: updated._id.toString(),
      summary: `Updated news "${updated.title}" (${updated.status})`,
      req,
    });

    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteNews(req, res, next) {
  try {
    const deleted = await NewsItem.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('News article not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'NEWS_DELETE',
      entityType: 'NewsItem',
      entityId: req.params.id,
      summary: `Deleted news "${deleted.title}"`,
      req,
    });

    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}

export async function listEvents(req, res, next) {
  try {
    const includeDraft = req.query.all === 'true' && Boolean(req.user);
    const filter = includeDraft ? {} : { status: 'published' };
    if (req.query.type && req.query.type !== 'all') {
      filter.type = String(req.query.type);
    }
    const items = await EventItem.find(filter).sort({ startDate: -1 }).lean();
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.slug) {
      payload.slug = `${slugify(payload.title).slice(0, 80)}-${Date.now().toString(36)}`;
    }
    const created = await EventItem.create(payload);

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'EVENT_CREATE',
      entityType: 'EventItem',
      entityId: created._id.toString(),
      summary: `Created event "${created.title}"`,
      req,
    });

    sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const updated = await EventItem.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new AppError('Event not found', 404, 'NOT_FOUND');
    }
    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'EVENT_UPDATE',
      entityType: 'EventItem',
      entityId: updated._id.toString(),
      summary: `Updated event "${updated.title}"`,
      req,
    });
    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const deleted = await EventItem.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Event not found', 404, 'NOT_FOUND');
    }
    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'EVENT_DELETE',
      entityType: 'EventItem',
      entityId: req.params.id,
      summary: `Deleted event "${deleted.title}"`,
      req,
    });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}

export async function listFacilities(req, res, next) {
  try {
    const includeDraft = req.query.all === 'true' && Boolean(req.user);
    const filter = includeDraft ? {} : { isPublished: true };
    const items = await Facility.find(filter).sort({ displayOrder: 1, name: 1 }).lean();
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}

export async function createFacility(req, res, next) {
  try {
    const created = await Facility.create(req.body);
    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'FACILITY_CREATE',
      entityType: 'Facility',
      entityId: created._id.toString(),
      summary: `Created facility "${created.name}"`,
      req,
    });
    sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateFacility(req, res, next) {
  try {
    const updated = await Facility.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new AppError('Facility not found', 404, 'NOT_FOUND');
    }
    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteFacility(req, res, next) {
  try {
    const deleted = await Facility.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Facility not found', 404, 'NOT_FOUND');
    }
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
