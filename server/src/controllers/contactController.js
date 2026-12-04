import crypto from 'crypto';
import { ContactMessage } from '../models/ContactMessage.js';
import { AppError, sendPaginated, sendSuccess } from '../utils/AppError.js';
import { recordAudit } from '../utils/audit.js';

export async function submitContact(req, res, next) {
  try {
    const { name, email, affiliation, inquiryType, subject, message, website } = req.body;

    // Honeypot check: bots filling hidden field get silent 201 without DB persistence
    if (website) {
      sendSuccess(res, { submitted: true }, 201, 'Thank you for your message.');
      return;
    }

    const ipHash = req.ip
      ? crypto.createHash('sha256').update(req.ip).digest('hex').slice(0, 16)
      : undefined;

    const saved = await ContactMessage.create({
      name,
      email,
      affiliation,
      inquiryType,
      subject,
      message,
      ipHash,
    });

    sendSuccess(
      res,
      { id: saved._id.toString(), submitted: true },
      201,
      'Your inquiry has been received by SMILE Lab.',
    );
  } catch (err) {
    next(err);
  }
}

export async function listMessages(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const filter = {};
    if (req.query.status) filter.status = String(req.query.status);

    const [items, total, unreadCount] = await Promise.all([
      ContactMessage.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ContactMessage.countDocuments(filter),
      ContactMessage.countDocuments({ status: 'unread' }),
    ]);

    sendPaginated(
      res,
      items,
      { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      { unreadCount },
    );
  } catch (err) {
    next(err);
  }
}

export async function updateMessage(req, res, next) {
  try {
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new AppError('Message not found', 404, 'NOT_FOUND');
    }
    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteMessage(req, res, next) {
  try {
    const deleted = await ContactMessage.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError('Message not found', 404, 'NOT_FOUND');
    }
    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'CONTACT_DELETE',
      entityType: 'ContactMessage',
      entityId: req.params.id,
      summary: `Deleted contact message from ${deleted.email}`,
      req,
    });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
