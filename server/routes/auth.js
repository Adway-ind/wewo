import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { User } from '../models/index.js';
import { setSessionCookie, clearSessionCookie, requireAuth, isStaff, endAllSessions } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { badRequest, conflict, HttpError, emailIn, str } from '../utils/http.js';

// Staff sign-in for the admin panel.
const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many attempts. Try again in a few minutes.' } });

// Compared against when the email is unknown, so every failed sign-in takes as long as a real one
// (otherwise the answer time shows which emails are staff accounts).
const DUMMY_HASH = bcrypt.hashSync('wewo-no-such-user', 12);

/*
 * Per-account lock on top of the per-IP limit: 10 wrong passwords for one email lock that email for 15 minutes,
 * whatever IP address the attempts come from. Kept in memory (one server process); a restart clears it.
 */
const LOCK_AFTER = 10;
const LOCK_MS = 15 * 60 * 1000;
const failures = new Map(); // email -> { count, first, lockedUntil }
function lockedUntil(email) {
  const f = failures.get(email);
  if (!f) return 0;
  if (f.lockedUntil && f.lockedUntil > Date.now()) return f.lockedUntil;
  if (Date.now() - f.first > LOCK_MS) failures.delete(email);
  return 0;
}
function recordFailure(email) {
  const now = Date.now();
  const f = failures.get(email);
  const entry = f && now - f.first <= LOCK_MS ? f : { count: 0, first: now, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= LOCK_AFTER) entry.lockedUntil = now + LOCK_MS;
  failures.set(email, entry);
  if (failures.size > 5000) failures.delete(failures.keys().next().value); // keep memory bounded
}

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
  const email = String(req.body.login ?? req.body.email ?? '').trim().toLowerCase().slice(0, 160);
  const password = typeof req.body.password === 'string' ? req.body.password.slice(0, 200) : '';
  if (lockedUntil(email)) {
    await audit(null, 'auth.login_locked', 'user', null, { email, ip: req.ip });
    throw new HttpError(429, 'Too many wrong passwords for this account. Try again in 15 minutes.');
  }
  const user = email.includes('@') ? await User.scope('withPassword').findOne({ where: { email } }) : null;
  const matches = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH);
  const ok = user && matches && user.isActive && isStaff(user);
  if (!ok) {
    recordFailure(email);
    await audit(null, 'auth.login_failed', 'user', user?.id ?? null, { email, ip: req.ip });
    throw new HttpError(401, 'Email or password is incorrect');
  }
  failures.delete(email);
  setSessionCookie(res, user);
  await audit(user, 'auth.login', 'user', user.id, { ip: req.ip });
  res.json({ user: publicUser(user) });
});

// Signing out ends this account's sessions on every device, so a copied cookie stops working too.
router.post('/logout', async (req, res) => {
  if (req.user) {
    await endAllSessions(req.user);
    await audit(req.user, 'auth.logout', 'user', req.user.id);
  }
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
  // Sign out every other device, then give this browser a fresh cookie so it stays signed in.
  await endAllSessions(user);
  setSessionCookie(res, user);
  await audit(user, 'auth.password_change', 'user', user.id);
  res.json({ ok: true });
});

export default router;
