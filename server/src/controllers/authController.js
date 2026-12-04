import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import { AppError, sendPaginated, sendSuccess } from '../utils/AppError.js';
import {
  getAuthCookieOptions,
  getClearCookieOptions,
  getCsrfCookieOptions,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';
import { recordAudit } from '../utils/audit.js';

const ACCESS_MAX_AGE = 15 * 60 * 1000;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function setSessionCookies(res, accessToken, refreshToken) {
  const csrfToken = crypto.randomBytes(24).toString('hex');
  res.cookie('smile_access_token', accessToken, getAuthCookieOptions(ACCESS_MAX_AGE));
  res.cookie('smile_refresh_token', refreshToken, getAuthCookieOptions(REFRESH_MAX_AGE));
  res.cookie('smile_csrf_token', csrfToken, getCsrfCookieOptions());
  return csrfToken;
}

function clearSessionCookies(res) {
  const clearOpts = getClearCookieOptions();
  res.clearCookie('smile_access_token', clearOpts);
  res.clearCookie('smile_refresh_token', clearOpts);
  res.clearCookie('smile_csrf_token', clearOpts);
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash +refreshTokens');

    if (!user) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    if (!user.isActive) {
      throw new AppError('This account has been deactivated', 403, 'ACCOUNT_INACTIVE');
    }

    if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
      throw new AppError(
        'Account temporarily locked due to repeated failed logins. Try again later.',
        429,
        'ACCOUNT_LOCKED',
      );
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await user.save();
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLoginAt = new Date();

    const accessToken = signAccessToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });
    const { token: refreshToken, jti } = signRefreshToken(user._id.toString());

    // Retain up to 5 active sessions per user
    const now = new Date();
    const activeTokens = (user.refreshTokens || []).filter((t) => t.expiresAt > now).slice(-4);
    activeTokens.push({
      tokenHash: hashToken(refreshToken),
      jti,
      expiresAt: new Date(Date.now() + REFRESH_MAX_AGE),
      createdAt: now,
    });
    user.refreshTokens = activeTokens;
    await user.save();

    const csrfToken = setSessionCookies(res, accessToken, refreshToken);

    await recordAudit({
      actorId: user._id.toString(),
      actorEmail: user.email,
      actorRole: user.role,
      action: 'AUTH_LOGIN',
      entityType: 'User',
      entityId: user._id.toString(),
      summary: `${user.email} signed in to Admin CMS`,
      req,
    });

    sendSuccess(res, {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
      csrfToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const rawRefresh = req.cookies?.smile_refresh_token;
    if (!rawRefresh) {
      throw new AppError('Refresh token missing', 401, 'NO_REFRESH_TOKEN');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(rawRefresh);
    } catch {
      clearSessionCookies(res);
      throw new AppError('Invalid or expired refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }

    const user = await User.findById(decoded.sub).select('+refreshTokens');
    if (!user || !user.isActive) {
      clearSessionCookies(res);
      throw new AppError('Account unavailable', 401, 'UNAUTHORIZED');
    }

    const incomingHash = hashToken(rawRefresh);
    const matchIndex = (user.refreshTokens || []).findIndex(
      (entry) => entry.tokenHash === incomingHash && entry.expiresAt > new Date(),
    );

    if (matchIndex === -1) {
      // Possible token reuse: revoke all refresh tokens for safety
      user.refreshTokens = [];
      await user.save();
      clearSessionCookies(res);
      throw new AppError('Session revoked. Please log in again.', 401, 'TOKEN_REUSED');
    }

    const accessToken = signAccessToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });
    const { token: newRefresh, jti } = signRefreshToken(user._id.toString());

    user.refreshTokens.splice(matchIndex, 1, {
      tokenHash: hashToken(newRefresh),
      jti,
      expiresAt: new Date(Date.now() + REFRESH_MAX_AGE),
      createdAt: new Date(),
    });
    await user.save();

    const csrfToken = setSessionCookies(res, accessToken, newRefresh);
    sendSuccess(res, {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
      csrfToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const rawRefresh = req.cookies?.smile_refresh_token;
    if (rawRefresh && req.user) {
      const incomingHash = hashToken(rawRefresh);
      await User.updateOne(
        { _id: req.user.id },
        { $pull: { refreshTokens: { tokenHash: incomingHash } } },
      );
      await recordAudit({
        actorId: req.user.id,
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'AUTH_LOGOUT',
        entityType: 'User',
        entityId: req.user.id,
        summary: `${req.user.email} signed out`,
        req,
      });
    }
    clearSessionCookies(res);
    sendSuccess(res, { loggedOut: true });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  let csrfToken = req.cookies?.smile_csrf_token;
  if (!csrfToken) {
    csrfToken = crypto.randomBytes(24).toString('hex');
    res.cookie('smile_csrf_token', csrfToken, getCsrfCookieOptions());
  }
  sendSuccess(res, {
    user: req.user,
    csrfToken,
  });
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+passwordHash +refreshTokens');
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      throw new AppError('Current password is incorrect', 400, 'INVALID_PASSWORD');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.refreshTokens = [];
    await user.save();

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'AUTH_PASSWORD_CHANGE',
      entityType: 'User',
      entityId: req.user.id,
      summary: `${req.user.email} updated their password`,
      req,
    });

    clearSessionCookies(res);
    sendSuccess(res, { changed: true }, 200, 'Password updated. Please log in again.');
  } catch (err) {
    next(err);
  }
}

export async function listUsers(_req, res, next) {
  try {
    const users = await User.find()
      .select('name email role isActive lastLoginAt createdAt')
      .sort({ createdAt: -1 })
      .lean();
    sendSuccess(res, users);
  } catch (err) {
    next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role, isActive } = req.body;
    const passwordHash = await bcrypt.hash(password, 12);
    const created = await User.create({ name, email, passwordHash, role, isActive });

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'USER_CREATE',
      entityType: 'User',
      entityId: created._id.toString(),
      summary: `Created ${role} user ${email}`,
      req,
    });

    sendSuccess(
      res,
      {
        id: created._id.toString(),
        name: created.name,
        email: created.email,
        role: created.role,
        isActive: created.isActive,
      },
      201,
    );
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const { name, role, isActive, password } = req.body;

    if (id === req.user.id && isActive === false) {
      throw new AppError('You cannot deactivate your own account', 400, 'SELF_DEACTIVATE');
    }

    const user = await User.findById(id).select('+passwordHash');
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    if (name !== undefined) user.name = name;
    if (role !== undefined) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (password) {
      user.passwordHash = await bcrypt.hash(password, 12);
    }

    await user.save();

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'USER_UPDATE',
      entityType: 'User',
      entityId: id,
      summary: `Updated user ${user.email} (role: ${user.role}, active: ${user.isActive})`,
      req,
    });

    sendSuccess(res, {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;
    if (id === req.user.id) {
      throw new AppError('You cannot delete your own account', 400, 'SELF_DELETE');
    }
    const deleted = await User.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    await recordAudit({
      actorId: req.user.id,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'USER_DELETE',
      entityType: 'User',
      entityId: id,
      summary: `Deleted user ${deleted.email}`,
      req,
    });

    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}

export async function listAuditLogs(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const filter = {};
    if (req.query.entityType) {
      filter.entityType = String(req.query.entityType);
    }
    const [items, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(filter),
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
