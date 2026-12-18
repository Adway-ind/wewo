import 'dotenv/config';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in server/.env (see .env.example)`);
  return value;
}

const jwtSecret = required('JWT_SECRET');
if (jwtSecret.length < 16) throw new Error('JWT_SECRET must be at least 16 characters');

/*
 * Which proxies to trust for the visitor's IP address (used by the rate limits).
 * Default: none, so the X-Forwarded-For header (which anyone can fake) is ignored.
 * Behind exactly one proxy that overwrites X-Forwarded-For (e.g. nginx): TRUST_PROXY=1. Other values: Express "trust proxy" docs.
 */
function trustProxy(v) {
  const s = String(v ?? '').trim();
  if (!s || s === 'false' || s === '0') return false;
  if (s === 'true') return true;
  return /^\d+$/.test(s) ? Number(s) : s;
}

export const env = {
  port: Number(process.env.PORT || 4100),
  isProd: process.env.NODE_ENV === 'production',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    name: process.env.DB_NAME || 'wewo_foods',
    user: required('DB_USER'),
    password: process.env.DB_PASSWORD || '',
    timezone: process.env.DB_TIMEZONE || '+05:30',
  },
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Public address of the live site, e.g. https://wewofoods.com (used in sitemap, share links, canonical tags).
  siteUrl: (process.env.SITE_URL || '').trim().replace(/\/+$/, ''),
  trustProxy: trustProxy(process.env.TRUST_PROXY),
  // 'lax' (default) works when the website and the API share a main domain, e.g. wewo.adwaycreations.com and
  // wewo-api.adwaycreations.com. Use 'none' only if the website is on a different domain (e.g. wewofoods.com).
  cookieSameSite: ['none', 'strict'].includes((process.env.COOKIE_SAMESITE || '').toLowerCase()) ? process.env.COOKIE_SAMESITE.toLowerCase() : 'lax',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5174').split(',').map((s) => s.trim()),
};

// Settings that must be right on the live site (security review 2026-12-17).
if (env.isProd) {
  if (!env.siteUrl.startsWith('https://')) console.warn('[security] Set SITE_URL=https://<your domain> in server/.env. Without it, links in page tags use the request\'s Host header.');
  if (env.clientUrls.some((u) => !u.startsWith('https://'))) console.warn('[security] CLIENT_URL should be the live https address of the website.');
  if (process.env.ADMIN_PASSWORD) console.warn('[security] ADMIN_PASSWORD is still in server/.env. Once the admin has changed their password in the admin panel, delete that line.');
}
