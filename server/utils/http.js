export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (msg, details) => new HttpError(400, msg, details);
export const notFound = (msg = 'Not found') => new HttpError(404, msg);
export const forbidden = (msg = 'Not allowed') => new HttpError(403, msg);
export const conflict = (msg) => new HttpError(409, msg);

/** Trims a string field; returns null for empty values. Throws when required and missing or too long. */
export function str(value, { required = false, max = 255, label = 'Field' } = {}) {
  const s = typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
  if (!s) {
    if (required) throw badRequest(`${label} is required`);
    return null;
  }
  if (s.length > max) throw badRequest(`${label} is too long (max ${max} characters)`);
  return s;
}

export function intIn(value, { min = 0, max = 1_000_000, label = 'Number', required = true } = {}) {
  if ((value === '' || value == null) && !required) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) throw badRequest(`${label} must be a whole number between ${min} and ${max}`);
  return n;
}

export function moneyIn(value, { label = 'Amount', required = false } = {}) {
  if (value === '' || value == null) {
    if (required) throw badRequest(`${label} is required`);
    return null;
  }
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000) throw badRequest(`${label} must be a valid amount`);
  return Math.round(n * 100) / 100;
}

export const PHONE_RE = /^[+0-9][0-9 -]{7,15}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PINCODE_RE = /^[1-9][0-9]{5}$/;

export function phoneIn(value, { required = true } = {}) {
  const s = str(value, { required, max: 20, label: 'Phone number' });
  if (s && !PHONE_RE.test(s)) throw badRequest('Enter a valid phone number');
  return s;
}

export function emailIn(value, { required = false } = {}) {
  const s = str(value, { required, max: 160, label: 'Email' });
  if (s && !EMAIL_RE.test(s)) throw badRequest('Enter a valid email address');
  return s ? s.toLowerCase() : s;
}

export function pincodeIn(value, { required = false } = {}) {
  const s = str(value, { required, max: 10, label: 'Pincode' });
  if (s && !PINCODE_RE.test(s)) throw badRequest('Enter a valid 6-digit pincode');
  return s;
}

export function slugify(s) {
  return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 130);
}
