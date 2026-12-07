import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { HomepageSection } from '../models/HomepageSection.js';
import { NavigationMenu } from '../models/NavigationMenu.js';
import { Researcher } from '../models/Researcher.js';
import { Project } from '../models/Project.js';
import { Publication } from '../models/Publication.js';
import { ResearchArea } from '../models/ResearchArea.js';
import { NewsItem } from '../models/NewsItem.js';
import { EventItem } from '../models/EventItem.js';
import { Media } from '../models/Media.js';
import { AppError, sendSuccess } from '../utils/AppError.js';
import { recordAudit } from '../utils/audit.js';
import { slugify } from '../utils/sanitize.js';

function deepMerge(target, source) {
  const output = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof output[key] === 'object' &&
      output[key] !== null &&
      !Array.isArray(output[key])
    ) {
      output[key] = deepMerge(output[key], value);
    } else if (value !== undefined) {
      output[key] = value;
    }
  }
  return output;
}

export async function getPublicBootstrap(_req, res, next) {
  try {
    const [
      settings,
      headerNav,
      footerNav,
      sections,
      researchAreas,
      featuredProjects,
      featuredPublications,
      featuredPatents,
      researchers,
      latestNews,
      activities,
      galleryMedia,
      pubCount,
      journalCount,
      confCount,
      patentCount,
      projectCount,
      researcherCount,
    ] = await Promise.all([
      WebsiteSettings.findOne({ key: 'global' }).lean(),
      NavigationMenu.find({ location: 'header', isVisible: true }).sort({ order: 1 }).lean(),
      NavigationMenu.find({ location: 'footer', isVisible: true }).sort({ order: 1 }).lean(),
      HomepageSection.find({ isEnabled: true }).sort({ order: 1 }).lean(),
      ResearchArea.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
      Project.find({ isPublished: true, isFeatured: true })
        .sort({ displayOrder: 1 })
        .limit(6)
        .populate('teamIds', 'name slug designation photoUrl category')
        .lean(),
      Publication.find({ isPublished: true, category: { $ne: 'Patent' } })
        .sort({ isFeatured: -1, year: -1, createdAt: -1 })
        .limit(10)
        .lean(),
      Publication.find({ isPublished: true, category: 'Patent' })
        .sort({ year: -1, createdAt: -1 })
        .limit(6)
        .lean(),
      Researcher.find({ isVisible: true }).sort({ displayOrder: 1, name: 1 }).lean(),
      NewsItem.find({ status: 'published' }).sort({ publishedAt: -1 }).limit(24).lean(),
      EventItem.find({ status: 'published' }).sort({ startDate: -1 }).limit(12).lean(),
      Media.find({ category: 'gallery', kind: 'image' }).sort({ createdAt: 1 }).limit(12).lean(),
      Publication.countDocuments({ isPublished: true }),
      Publication.countDocuments({ isPublished: true, category: 'Journal' }),
      Publication.countDocuments({ isPublished: true, category: 'Conference' }),
      Publication.countDocuments({ isPublished: true, category: 'Patent' }),
      Project.countDocuments({ isPublished: true }),
      Researcher.countDocuments({ isVisible: true }),
    ]);

    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    sendSuccess(res, {
      settings,
      navigation: { header: headerNav, footer: footerNav },
      sections,
      researchAreas,
      featuredProjects,
      featuredPublications,
      featuredPatents,
      researchers,
      latestNews,
      activities,
      galleryMedia,
      stats: {
        totalPublications: pubCount,
        journalArticles: journalCount,
        conferencePapers: confCount,
        patents: patentCount,
        activeProjects: projectCount,
        teamMembers: researcherCount,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getSettings(_req, res, next) {
  try {
    const settings = await WebsiteSettings.findOne({ key: 'global' }).lean();
    if (!settings) {
      throw new AppError('Website settings not initialized', 404, 'SETTINGS_NOT_FOUND');
    }
    sendSuccess(res, settings);
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const existing = await WebsiteSettings.findOne({ key: 'global' });
    if (!existing) {
      throw new AppError('Website settings not initialized', 404, 'SETTINGS_NOT_FOUND');
    }

    const merged = deepMerge(existing.toObject(), req.body);
    Object.assign(existing, merged);
    await existing.save();

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'SETTINGS_UPDATE',
      entityType: 'WebsiteSettings',
      entityId: existing._id.toString(),
      summary: `Updated website settings (${Object.keys(req.body).join(', ')})`,
      req,
    });

    sendSuccess(res, existing, 200, 'Website settings updated');
  } catch (err) {
    next(err);
  }
}

export async function listHomepageSections(req, res, next) {
  try {
    const onlyEnabled = req.query.enabled === 'true';
    const filter = onlyEnabled ? { isEnabled: true } : {};
    const sections = await HomepageSection.find(filter).sort({ order: 1 }).lean();
    sendSuccess(res, sections);
  } catch (err) {
    next(err);
  }
}

export async function createHomepageSection(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.key) {
      payload.key = `${slugify(payload.title)}-${Date.now().toString(36)}`;
    }
    const created = await HomepageSection.create(payload);

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'SECTION_CREATE',
      entityType: 'HomepageSection',
      entityId: created._id.toString(),
      summary: `Added homepage section "${created.title}"`,
      req,
    });

    sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateHomepageSection(req, res, next) {
  try {
    const updated = await HomepageSection.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();

    if (!updated) {
      throw new AppError('Homepage section not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'SECTION_UPDATE',
      entityType: 'HomepageSection',
      entityId: updated._id.toString(),
      summary: `Updated homepage section "${updated.title}" (enabled: ${updated.isEnabled})`,
      req,
    });

    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function reorderHomepageSections(req, res, next) {
  try {
    const { orderedIds } = req.body;
    const ops = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index } },
      },
    }));
    await HomepageSection.bulkWrite(ops);

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'SECTION_REORDER',
      entityType: 'HomepageSection',
      summary: `Reordered ${orderedIds.length} homepage sections`,
      req,
    });

    const sections = await HomepageSection.find().sort({ order: 1 }).lean();
    sendSuccess(res, sections);
  } catch (err) {
    next(err);
  }
}

export async function deleteHomepageSection(req, res, next) {
  try {
    const deleted = await HomepageSection.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Homepage section not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'SECTION_DELETE',
      entityType: 'HomepageSection',
      entityId: req.params.id,
      summary: `Deleted homepage section "${deleted.title}"`,
      req,
    });

    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}

export async function listNavigation(req, res, next) {
  try {
    const filter = {};
    if (req.query.location) filter.location = String(req.query.location);
    if (req.query.visible === 'true') filter.isVisible = true;
    const items = await NavigationMenu.find(filter).sort({ location: 1, order: 1 }).lean();
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}

export async function createNavigation(req, res, next) {
  try {
    const created = await NavigationMenu.create(req.body);
    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'NAV_CREATE',
      entityType: 'NavigationMenu',
      entityId: created._id.toString(),
      summary: `Added navigation link "${created.label}" -> ${created.path}`,
      req,
    });
    sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateNavigation(req, res, next) {
  try {
    const updated = await NavigationMenu.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new AppError('Navigation item not found', 404, 'NOT_FOUND');
    }
    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'NAV_UPDATE',
      entityType: 'NavigationMenu',
      entityId: updated._id.toString(),
      summary: `Updated navigation link "${updated.label}"`,
      req,
    });
    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteNavigation(req, res, next) {
  try {
    const deleted = await NavigationMenu.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Navigation item not found', 404, 'NOT_FOUND');
    }
    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'NAV_DELETE',
      entityType: 'NavigationMenu',
      entityId: req.params.id,
      summary: `Deleted navigation link "${deleted.label}"`,
      req,
    });
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
