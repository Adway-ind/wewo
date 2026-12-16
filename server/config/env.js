import 'dotenv/config';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in server/.env (see .env.example)`);
  return value;
}

const jwtSecret = required('JWT_SECRET');
if (jwtSecret.length < 16) throw new Error('JWT_SECRET must be at least 16 characters');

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
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5174').split(',').map((s) => s.trim()),
};
