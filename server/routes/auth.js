import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { User } from '../models/index.js';
import { setSessionCookie, clearSessionCookie, requireStaff, isStaff } from '../middleware/auth.js';
import { badRequest, HttpError, emailIn } from '../utils/http.js';

// Sign-in is for WEWO staff only: visitors use the enquiry forms and need no account.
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

router.post('/login', authLimiter, async (req, res) => {
  const email = emailIn(req.body.email, { required: true });
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = await User.scope('withPassword').findOne({ where: { email } });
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
  res.json({ user: req.user && isStaff(req.user) ? publicUser(req.user) : null });
});

router.put('/me/password', requireStaff, authLimiter, async (req, res) => {
  const user = await User.scope('withPassword').findByPk(req.user.id);
  if (!(await bcrypt.compare(String(req.body.currentPassword || ''), user.passwordHash))) throw badRequest('Current password is incorrect');
  user.passwordHash = await bcrypt.hash(passwordIn(req.body.newPassword), 12);
  await user.save();
  res.json({ ok: true });
});

export default router;
