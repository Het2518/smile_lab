import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/jwt.js';

export async function optionalAuth(req, _res, next) {
  try {
    let token;
    if (req.cookies?.smile_access_token) {
      token = req.cookies.smile_access_token;
    } else if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7).trim();
    }
    if (token) {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.sub).select('name email role isActive').lean();
      if (user && user.isActive) {
        req.user = {
          id: user._id.toString(),
          email: user.email,
          role: user.role,
          name: user.name,
        };
      }
    }
  } catch {
    // Ignore invalid optional tokens on public routes
  }
  next();
}

export async function requireAuth(req, _res, next) {
  try {
    let token;
    let usedCookie = false;

    if (req.cookies?.smile_access_token) {
      token = req.cookies.smile_access_token;
      usedCookie = true;
    } else if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7).trim();
    }

    if (!token) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub).select('name email role isActive').lean();
    if (!user || !user.isActive) {
      throw new AppError('Account inactive or not found', 401, 'UNAUTHORIZED');
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    };
    req.usedCookieAuth = usedCookie;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError('Invalid or expired session', 401, 'INVALID_TOKEN'));
  }
}

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          'You do not have permission to perform this action',
          403,
          'FORBIDDEN',
        ),
      );
      return;
    }
    next();
  };
}

/**
 * Double-submit cookie CSRF validation for state-changing requests authenticated via cookies.
 */
export function verifyCsrf(req, _res, next) {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method) || !req.usedCookieAuth) {
    next();
    return;
  }

  const cookieToken = req.cookies?.smile_csrf_token;
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    next(new AppError('Invalid or missing CSRF token', 403, 'CSRF_INVALID'));
    return;
  }
  next();
}
