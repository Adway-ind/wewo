import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { HttpError } from '../utils/http.js';

export const COOKIE = 'wewo_session';

export function setSessionCookie(res, user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'lax', secure: env.isProd, path: '/' });
}

/** Loads req.user from the session cookie when present. Never fails the request. */
export async function loadUser(req, _res, next) {
  req.user = null;
  const token = req.cookies?.[COOKIE];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findByPk(payload.sub);
    // Only staff have sessions now; old customer sign-ins are treated as signed out.
    if (user && user.isActive && ['staff', 'admin'].includes(user.role)) req.user = user;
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
