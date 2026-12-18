import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { connectDatabase } from './config/database.js';
import './models/index.js';
import { loadUser, requireStaff } from './middleware/auth.js';
import { UPLOAD_DIRS } from './middleware/upload.js';
import { HttpError } from './utils/http.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import publicRoutes from './routes/public.js';
import adminManageRoutes from './routes/adminManage.js';
import { publicBannerRoutes, adminBannerRoutes } from './routes/banners.js';
import { publicGalleryRoutes, adminGalleryRoutes } from './routes/gallery.js';
import { publicShopRoutes, adminShopRoutes } from './routes/shops.js';
import { publicCareerRoutes, adminCareerRoutes } from './routes/careers.js';
import { seoRoutes } from './services/seo.js';

const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));

app.set('trust proxy', env.trustProxy); // see TRUST_PROXY in config/env.js
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'same-site' },
  // Map tiles for the Where to buy map (OpenStreetMap) and https banner pictures.
  contentSecurityPolicy: { directives: { 'img-src': ["'self'", 'data:', 'blob:', 'https:'], 'frame-src': ["'self'", 'https://www.google.com', 'https://maps.google.com', 'https://www.youtube-nocookie.com'] } }, // map on the contact page, cooking videos on product pages
}));
app.use(cors({ origin: env.clientUrls, credentials: true }));
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());
app.use(loadUser);

// Product and banner photos are public.
app.use('/uploads/products', express.static(UPLOAD_DIRS.products, { maxAge: '7d', index: false }));
app.use('/uploads/banners', express.static(UPLOAD_DIRS.banners, { maxAge: '7d', index: false }));
app.use('/uploads/gallery', express.static(UPLOAD_DIRS.gallery, { maxAge: '7d', index: false }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api', catalogRoutes);
app.use('/api', publicRoutes);
app.use('/api', publicBannerRoutes);
app.use('/api', publicGalleryRoutes);
app.use('/api', publicShopRoutes);
app.use('/api', publicCareerRoutes);
app.use('/api/admin', requireStaff, adminManageRoutes);
app.use('/api/admin', requireStaff, adminBannerRoutes);
app.use('/api/admin', requireStaff, adminGalleryRoutes);
app.use('/api/admin', requireStaff, adminShopRoutes);
app.use('/api/admin', requireStaff, adminCareerRoutes);
app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found')));

// Serve the built website in production (client/dist), with SPA fallback.
const dist = path.resolve(here, '..', 'client', 'dist');
if (env.isProd) {
  // Pages get their own title, description and share tags written in (services/seo.js); robots.txt and sitemap.xml too.
  app.use(seoRoutes(dist));
  app.use(express.static(dist, { index: false, maxAge: '1h' }));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'That file is too large. Please choose a smaller one.' });
  if (err?.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ error: 'That value is already in use' });
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request' });
  const status = err instanceof HttpError ? err.status : err?.status && err.status < 500 ? err.status : 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong. Please try again.' : err.message });
});

connectDatabase()
  .then(() => app.listen(env.port, () => console.log(`WEWO API ready on http://localhost:${env.port}`)))
  .catch((err) => {
    console.error('[database] could not connect:', err.message);
    console.error('Run server/scripts/create-db-user.sql in MySQL Workbench (as root), then start again.');
    process.exit(1);
  });
