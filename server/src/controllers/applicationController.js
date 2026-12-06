import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { UPLOADS_ROOT } from '../config/env.js';
import { Application } from '../models/Application.js';
import { AppError, sendPaginated, sendSuccess } from '../utils/AppError.js';
import { recordAudit } from '../utils/audit.js';
import { validateFileMagicBytes } from '../utils/sanitize.js';

const PRIVATE_CVS_DIR = path.resolve(UPLOADS_ROOT, 'private_cvs');
const MAX_CV_BYTES = 5 * 1024 * 1024; // 5MB

export async function submitApplication(req, res, next) {
  try {
    const data = req.body;

    // Silent rejection for honeypot bots
    if (data.website) {
      sendSuccess(res, { submitted: true }, 201, 'Application submitted.');
      return;
    }

    if (!req.file) {
      throw new AppError('Resume / CV (PDF) is required', 400, 'CV_REQUIRED');
    }

    const mime = req.file.mimetype.toLowerCase();
    if (mime !== 'application/pdf') {
      throw new AppError('Only PDF files are accepted for Resume / CV', 400, 'INVALID_FILE_TYPE');
    }

    const magicCheck = validateFileMagicBytes(req.file.buffer, 'application/pdf');
    if (!magicCheck.valid) {
      throw new AppError(
        'Uploaded file does not have a valid PDF signature',
        400,
        'INVALID_FILE_SIGNATURE',
      );
    }

    if (req.file.size > MAX_CV_BYTES) {
      throw new AppError('CV file size must not exceed 5 MB', 400, 'FILE_TOO_LARGE');
    }

    // Prevent duplicate submissions from same email & area within 24 hours
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const duplicate = await Application.findOne({
      email: data.email,
      areaOfInterest: data.areaOfInterest,
      createdAt: { $gte: cutoff },
    }).lean();

    if (duplicate) {
      throw new AppError(
        'An application from this email for the selected area was already submitted within the last 24 hours.',
        409,
        'DUPLICATE_APPLICATION',
      );
    }

    await fs.mkdir(PRIVATE_CVS_DIR, { recursive: true });
    const filename = `${crypto.randomUUID()}.pdf`;
    const absPath = path.resolve(PRIVATE_CVS_DIR, filename);
    if (!absPath.startsWith(PRIVATE_CVS_DIR)) {
      throw new AppError('Invalid file storage path', 400, 'INVALID_PATH');
    }

    await fs.writeFile(absPath, req.file.buffer);

    const ipHash = req.ip
      ? crypto.createHash('sha256').update(req.ip).digest('hex').slice(0, 16)
      : undefined;

    const created = await Application.create({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      institution: data.institution,
      degree: data.degree,
      semesterOrYear: data.semesterOrYear,
      areaOfInterest: data.areaOfInterest,
      technicalSkills: data.technicalSkills,
      previousExperience: data.previousExperience || '',
      linkedinUrl: data.linkedinUrl || '',
      portfolioUrl: data.portfolioUrl || '',
      statementOfInterest: data.statementOfInterest,
      additionalInfo: data.additionalInfo || '',
      cvFile: {
        filename,
        originalName: req.file.originalname.slice(0, 180),
        mimeType: 'application/pdf',
        size: req.file.size,
        diskPath: `private_cvs/${filename}`,
      },
      status: 'Pending',
      ipHash,
    });

    sendSuccess(
      res,
      { id: created._id.toString(), submitted: true },
      201,
      'Your application has been submitted successfully. The SMILE Lab team will review it carefully.',
    );
  } catch (err) {
    next(err);
  }
}

export async function listApplications(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const filter = {};

    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status);
    }
    if (req.query.areaOfInterest && req.query.areaOfInterest !== 'all') {
      filter.areaOfInterest = String(req.query.areaOfInterest);
    }
    if (req.query.degree && req.query.degree !== 'all') {
      filter.degree = {
        $regex: String(req.query.degree).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        $options: 'i',
      };
    }
    if (req.query.q) {
      const raw = String(req.query.q).trim().slice(0, 120);
      if (raw) {
        const safeRegex = new RegExp(raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [
          { fullName: safeRegex },
          { email: safeRegex },
          { institution: safeRegex },
          { technicalSkills: safeRegex },
        ];
      }
    }

    const [items, total, pendingCount] = await Promise.all([
      Application.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Application.countDocuments(filter),
      Application.countDocuments({ status: 'Pending' }),
    ]);

    sendPaginated(
      res,
      items,
      { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      { pendingCount },
    );
  } catch (err) {
    next(err);
  }
}

export async function getApplicationById(req, res, next) {
  try {
    const item = await Application.findById(req.params.id).lean();
    if (!item) {
      throw new AppError('Application not found', 404, 'NOT_FOUND');
    }
    sendSuccess(res, item);
  } catch (err) {
    next(err);
  }
}

export async function downloadApplicationCv(req, res, next) {
  try {
    const item = await Application.findById(req.params.id).lean();
    if (!item || !item.cvFile?.diskPath) {
      throw new AppError('Application CV not found', 404, 'NOT_FOUND');
    }

    const absPath = path.resolve(UPLOADS_ROOT, item.cvFile.diskPath);
    if (!absPath.startsWith(PRIVATE_CVS_DIR)) {
      throw new AppError('Forbidden file path', 403, 'FORBIDDEN');
    }

    const safeName = item.cvFile.originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.sendFile(absPath, (err) => {
      if (err && !res.headersSent) {
        next(new AppError('CV file missing from storage', 404, 'FILE_MISSING'));
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const updated = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();

    if (!updated) {
      throw new AppError('Application not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'APPLICATION_UPDATE',
      entityType: 'Application',
      entityId: updated._id.toString(),
      summary: `Updated application for ${updated.fullName} (status: ${updated.status})`,
      req,
    });

    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Application not found', 404, 'NOT_FOUND');
    }

    if (deleted.cvFile?.diskPath) {
      const absPath = path.resolve(UPLOADS_ROOT, deleted.cvFile.diskPath);
      if (absPath.startsWith(PRIVATE_CVS_DIR)) {
        await fs.unlink(absPath).catch(() => {});
      }
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'APPLICATION_DELETE',
      entityType: 'Application',
      entityId: req.params.id,
      summary: `Deleted application from ${deleted.fullName} (${deleted.email})`,
      req,
    });

    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
