import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { User } from '../models/index.js';
import { setSessionCookie, clearSessionCookie, requireAuth, isStaff } from '../middleware/auth.js';
import { badRequest, conflict, HttpError, emailIn, str } from '../utils/http.js';

// Staff sign-in for the admin panel.
const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many attempts. Try again in a few minutes.' } });

export function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role };
}

function passwordIn(value) {
  if (typeof value !== 'string' || value.length < 8) throw badRequest('Password must be at least 8 characters');
  if (value.length > 100) throw badRequest('Password is too long');
  return value;
}

/** Indian mobile number → its 10 digits (a leading +91 / 0 is dropped). */
export function mobileIn(value) {
  const d = String(value ?? '').replace(/\D/g, '');
  const ten = d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d;
  if (!/^[6-9]\d{9}$/.test(ten)) throw badRequest('Enter a valid 10-digit mobile number');
  return ten;
}

// Staff sign in with their work email. The website has no customer accounts (removed 9 Dec 2026).
router.post('/login', authLimiter, async (req, res) => {
  const email = String(req.body.login ?? req.body.email ?? '').trim().toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = email.includes('@') ? await User.scope('withPassword').findOne({ where: { email } }) : null;
  const ok = user && user.isActive && isStaff(user) && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new HttpError(401, 'Email or password is incorrect');
  setSessionCookie(res, user);
  res.json({ user: publicUser(user) });
});

router.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get('/me', (req, res) => {
  res.json({ user: req.user ? publicUser(req.user) : null });
});

router.put('/me', requireAuth, async (req, res) => {
  await req.user.update({ name: str(req.body.name, { required: true, max: 120, label: 'Name' }) });
  res.json({ user: publicUser(req.user) });
});

router.put('/me/password', requireAuth, authLimiter, async (req, res) => {
  const user = await User.scope('withPassword').findByPk(req.user.id);
  if (!(await bcrypt.compare(String(req.body.currentPassword || ''), user.passwordHash))) throw badRequest('Current password is incorrect');
  user.passwordHash = await bcrypt.hash(passwordIn(req.body.newPassword), 12);
  await user.save();
  res.json({ ok: true });
});

export default router;
