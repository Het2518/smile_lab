import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { env, UPLOADS_ROOT } from '../config/env.js';
import { Media } from '../models/Media.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { Researcher } from '../models/Researcher.js';
import { Project } from '../models/Project.js';
import { Publication } from '../models/Publication.js';
import { NewsItem } from '../models/NewsItem.js';
import { EventItem } from '../models/EventItem.js';
import { Facility } from '../models/Facility.js';
import { ResearchArea } from '../models/ResearchArea.js';
import { AppError, sendPaginated, sendSuccess } from '../utils/AppError.js';
import { validateFileMagicBytes } from '../utils/sanitize.js';
import { recordAudit } from '../utils/audit.js';

const EXT_BY_MIME = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
};

async function persistValidatedBuffer(file) {
  const mime = file.mimetype.toLowerCase();
  const check = validateFileMagicBytes(file.buffer, mime);
  if (!check.valid || !check.kind) {
    throw new AppError(
      'File contents do not match an allowed image or PDF signature',
      400,
      'INVALID_FILE_SIGNATURE',
    );
  }

  const maxMb = check.kind === 'pdf' ? env.UPLOAD_MAX_PDF_MB : env.UPLOAD_MAX_IMAGE_MB;
  if (file.size > maxMb * 1024 * 1024) {
    throw new AppError(`File exceeds ${maxMb}MB limit for ${check.kind}s`, 400, 'FILE_TOO_LARGE');
  }

  const folder = check.kind === 'pdf' ? 'pdfs' : 'images';
  const ext = EXT_BY_MIME[mime] || (check.kind === 'pdf' ? '.pdf' : '.bin');
  const filename = `${crypto.randomUUID()}${ext}`;
  const targetDir = path.resolve(UPLOADS_ROOT, folder);
  await fs.mkdir(targetDir, { recursive: true });
  const diskPath = path.resolve(targetDir, filename);

  // Path traversal defense: ensure resolved path sits strictly inside UPLOADS_ROOT
  if (!diskPath.startsWith(UPLOADS_ROOT)) {
    throw new AppError('Invalid upload path', 400, 'INVALID_PATH');
  }

  await fs.writeFile(diskPath, file.buffer);
  return {
    filename,
    kind: check.kind,
    mimeType: mime,
    size: file.size,
    url: `/uploads/${folder}/${filename}`,
    diskPath: path.relative(UPLOADS_ROOT, diskPath).replace(/\\/g, '/'),
  };
}

export async function uploadMedia(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError('No file provided', 400, 'FILE_REQUIRED');
    }

    const stored = await persistValidatedBuffer(req.file);
    const category = ['gallery', 'profile', 'project', 'publication', 'branding', 'facility', 'other'].includes(
      req.body?.category,
    )
      ? req.body.category
      : 'other';

    const media = await Media.create({
      filename: stored.filename,
      originalName: req.file.originalname.slice(0, 180),
      mimeType: stored.mimeType,
      size: stored.size,
      kind: stored.kind,
      url: stored.url,
      diskPath: stored.diskPath,
      altText: String(req.body?.altText || req.file.originalname).slice(0, 240),
      caption: String(req.body?.caption || '').slice(0, 400),
      category,
      isSeedAsset: false,
      uploadedBy: req.user.id,
    });

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'MEDIA_UPLOAD',
      entityType: 'Media',
      entityId: media._id.toString(),
      summary: `Uploaded ${media.kind} "${media.originalName}"`,
      req,
    });

    sendSuccess(res, media, 201);
  } catch (err) {
    next(err);
  }
}

export async function replaceMedia(req, res, next) {
  try {
    const existing = await Media.findById(req.params.id);
    if (!existing) {
      throw new AppError('Media record not found', 404, 'NOT_FOUND');
    }
    if (!req.file) {
      throw new AppError('Replacement file is required', 400, 'FILE_REQUIRED');
    }

    const stored = await persistValidatedBuffer(req.file);
    const oldUrl = existing.url;
    const oldDiskPath = existing.diskPath;
    const wasSeed = existing.isSeedAsset;

    existing.filename = stored.filename;
    existing.originalName = req.file.originalname.slice(0, 180);
    existing.mimeType = stored.mimeType;
    existing.size = stored.size;
    existing.kind = stored.kind;
    existing.url = stored.url;
    existing.diskPath = stored.diskPath;
    existing.isSeedAsset = false;
    await existing.save();

    // Update known URL references if replaced
    await Promise.all([
      WebsiteSettings.updateMany({ logoUrl: oldUrl }, { $set: { logoUrl: stored.url } }),
      Researcher.updateMany({ photoUrl: oldUrl }, { $set: { photoUrl: stored.url } }),
      Project.updateMany({ coverImageUrl: oldUrl }, { $set: { coverImageUrl: stored.url } }),
      Publication.updateMany({ pdfUrl: oldUrl }, { $set: { pdfUrl: stored.url } }),
      NewsItem.updateMany({ coverImageUrl: oldUrl }, { $set: { coverImageUrl: stored.url } }),
      Facility.updateMany({ imageUrl: oldUrl }, { $set: { imageUrl: stored.url } }),
    ]);

    if (!wasSeed && oldDiskPath) {
      const absOld = path.resolve(UPLOADS_ROOT, oldDiskPath);
      if (absOld.startsWith(UPLOADS_ROOT)) {
        await fs.unlink(absOld).catch(() => {});
      }
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'MEDIA_REPLACE',
      entityType: 'Media',
      entityId: existing._id.toString(),
      summary: `Replaced media "${existing.originalName}"`,
      req,
    });

    sendSuccess(res, existing);
  } catch (err) {
    next(err);
  }
}

export async function listMedia(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
    const filter = {};
    if (req.query.kind) filter.kind = String(req.query.kind);
    if (req.query.category) filter.category = String(req.query.category);

    const [items, total] = await Promise.all([
      Media.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Media.countDocuments(filter),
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

export async function updateMediaMeta(req, res, next) {
  try {
    const updates = {};
    if (typeof req.body.altText === 'string') updates.altText = req.body.altText.slice(0, 240);
    if (typeof req.body.caption === 'string') updates.caption = req.body.caption.slice(0, 400);
    if (
      typeof req.body.category === 'string' &&
      ['gallery', 'profile', 'project', 'publication', 'branding', 'facility', 'other'].includes(
        req.body.category,
      )
    ) {
      updates.category = req.body.category;
    }

    const updated = await Media.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true },
    ).lean();
    if (!updated) {
      throw new AppError('Media record not found', 404, 'NOT_FOUND');
    }
    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteMedia(req, res, next) {
  try {
    const media = await Media.findById(req.params.id).lean();
    if (!media) {
      throw new AppError('Media record not found', 404, 'NOT_FOUND');
    }

    const url = media.url;
    const [settingsRefs, researcherRefs, projectRefs, pubRefs, newsRefs, eventRefs, facilityRefs, areaRefs] =
      await Promise.all([
        WebsiteSettings.countDocuments({ $or: [{ logoUrl: url }, { faviconUrl: url }] }),
        Researcher.countDocuments({ photoUrl: url }),
        Project.countDocuments({ $or: [{ coverImageUrl: url }, { diagramUrls: url }] }),
        Publication.countDocuments({ pdfUrl: url }),
        NewsItem.countDocuments({ coverImageUrl: url }),
        EventItem.countDocuments({ coverImageUrl: url }),
        Facility.countDocuments({ imageUrl: url }),
        ResearchArea.countDocuments({ coverImageUrl: url }),
      ]);

    const totalRefs =
      settingsRefs + researcherRefs + projectRefs + pubRefs + newsRefs + eventRefs + facilityRefs + areaRefs;

    if (totalRefs > 0 && req.query.force !== 'true') {
      throw new AppError(
        `This file is currently referenced in ${totalRefs} place(s) on the website. Detach it first or confirm forced deletion.`,
        409,
        'MEDIA_IN_USE',
        { references: totalRefs },
      );
    }

    await Media.findByIdAndDelete(req.params.id);

    if (!media.isSeedAsset && media.diskPath) {
      const absPath = path.resolve(UPLOADS_ROOT, media.diskPath);
      if (absPath.startsWith(UPLOADS_ROOT)) {
        await fs.unlink(absPath).catch(() => {});
      }
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'MEDIA_DELETE',
      entityType: 'Media',
      entityId: req.params.id,
      summary: `Deleted media "${media.originalName}"`,
      req,
    });

    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
