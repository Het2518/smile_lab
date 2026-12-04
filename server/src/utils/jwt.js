import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signAccessToken(payload) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

export function signRefreshToken(userId) {
  const jti = crypto.randomUUID();
  const token = jwt.sign({ sub: userId, jti }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
  return { token, jti };
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function resolveCookiePolicy() {
  const isProd = env.NODE_ENV === 'production';
  // Production deployments across Vercel (frontend) and Render (backend) are cross-site,
  // requiring SameSite=None + Secure so HttpOnly auth cookies are included on API calls.
  const sameSite = env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');
  const secure = isProd || sameSite === 'none';
  return { sameSite, secure };
}

export function getAuthCookieOptions(maxAgeMs) {
  const { sameSite, secure } = resolveCookiePolicy();
  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    maxAge: maxAgeMs,
  };
}

export function getCsrfCookieOptions() {
  const { sameSite, secure } = resolveCookiePolicy();
  return {
    httpOnly: false,
    secure,
    sameSite,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export function getClearCookieOptions() {
  const { sameSite, secure } = resolveCookiePolicy();
  return {
    path: '/',
    sameSite,
    secure,
  };
}
