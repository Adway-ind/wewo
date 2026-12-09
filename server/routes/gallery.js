import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GalleryPhoto } from '../models/index.js';
import { galleryImageUpload, UPLOAD_DIRS } from '../middleware/upload.js';
import { badRequest, notFound, str, intIn } from '../utils/http.js';
import { audit } from '../services/audit.js';

const order = [['sortOrder', 'ASC'], ['id', 'DESC']];

function detailsIn(body) {
  const data = {};
  if ('caption' in body) data.caption = str(body.caption, { max: 160, label: 'Caption' });
  if ('category' in body) data.category = str(body.category, { max: 40, label: 'Group' });
  if ('isActive' in body) data.isActive = body.isActive === true || body.isActive === 'true';
  if ('sortOrder' in body) data.sortOrder = intIn(body.sortOrder === '' ? 0 : body.sortOrder, { min: 0, max: 9999, label: 'Order' });
  return data;
}

async function removeFile(url) {
  if (url?.startsWith('/uploads/gallery/')) await fs.promises.unlink(path.join(UPLOAD_DIRS.gallery, path.basename(url))).catch(() => {});
}

// ---------- Public ----------
export const publicGalleryRoutes = Router();
publicGalleryRoutes.get('/gallery', async (_req, res) => {
  res.json({ photos: await GalleryPhoto.findAll({ where: { isActive: true }, attributes: ['id', 'imageUrl', 'caption', 'category'], order }) });
});

// ---------- Admin (staff) ----------
export const adminGalleryRoutes = Router();

adminGalleryRoutes.get('/gallery', async (_req, res) => {
  res.json({ photos: await GalleryPhoto.findAll({ order }) });
});

/* Upload one photo (field "image"), with optional caption and group. */
adminGalleryRoutes.post('/gallery', galleryImageUpload.single('image'), async (req, res) => {
  if (!req.file) throw badRequest('Choose a photo');
  let data;
  try { data = detailsIn(req.body); } catch (err) { await fs.promises.unlink(req.file.path).catch(() => {}); throw err; }
  const photo = await GalleryPhoto.create({ ...data, imageUrl: `/uploads/gallery/${req.file.filename}` });
  await audit(req.user, 'gallery.add', 'gallery', photo.id, { caption: photo.caption });
  res.status(201).json({ photo });
});

adminGalleryRoutes.put('/gallery/:id', async (req, res) => {
  const photo = await GalleryPhoto.findByPk(req.params.id);
  if (!photo) throw notFound('Photo not found');
  await photo.update(detailsIn(req.body));
  await audit(req.user, 'gallery.update', 'gallery', photo.id, { caption: photo.caption, isActive: photo.isActive });
  res.json({ photo });
});

adminGalleryRoutes.delete('/gallery/:id', async (req, res) => {
  const photo = await GalleryPhoto.findByPk(req.params.id);
  if (!photo) throw notFound('Photo not found');
  await photo.destroy();
  await removeFile(photo.imageUrl);
  await audit(req.user, 'gallery.delete', 'gallery', photo.id, { caption: photo.caption });
  res.json({ ok: true });
});
