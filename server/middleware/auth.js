import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { HttpError } from '../utils/http.js';

export const COOKIE = 'wewo_session';

export function setSessionCookie(res, user) {
  // ver: the user's tokenVersion, so sign-out and password changes can cancel every earlier cookie.
  const token = jwt.sign({ sub: user.id, role: user.role, ver: user.tokenVersion ?? 0 }, env.jwtSecret, { algorithm: 'HS256', expiresIn: env.jwtExpiresIn });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: env.cookieSameSite,
    secure: env.isProd || env.cookieSameSite === 'none', // browsers refuse SameSite=None without Secure
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

/** Cancels every sign-in cookie this user has, on all devices. */
export async function endAllSessions(user) {
  await user.increment('tokenVersion');
  await user.reload();
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: env.cookieSameSite, secure: env.isProd || env.cookieSameSite === 'none', path: '/' });
}

/** Loads req.user from the session cookie when present. Never fails the request. */
export async function loadUser(req, _res, next) {
  req.user = null;
  const token = req.cookies?.[COOKIE];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    const user = await User.findByPk(payload.sub);
    // Only staff have sessions now; old customer sign-ins are treated as signed out.
    // A cookie from before the last sign-out / password change / access change no longer counts.
    if (user && user.isActive && ['staff', 'admin'].includes(user.role) && (payload.ver ?? 0) === user.tokenVersion) req.user = user;
  } catch {
    // expired or tampered token: treat as signed out
  }
  next();
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Please sign in'));
  next();
}

export function requireStaff(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Please sign in'));
  if (!['staff', 'admin'].includes(req.user.role)) return next(new HttpError(403, 'Staff only'));
  next();
}

export function requireAdmin(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Please sign in'));
  if (req.user.role !== 'admin') return next(new HttpError(403, 'Admins only'));
  next();
}

export const isStaff = (user) => !!user && ['staff', 'admin'].includes(user.role);
