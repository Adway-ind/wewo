import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { badRequest } from '../utils/http.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');
export const UPLOAD_DIRS = {
  products: path.join(root, 'products'), // public
  banners: path.join(root, 'banners'), // public
  gallery: path.join(root, 'gallery'), // public
};

for (const dir of Object.values(UPLOAD_DIRS)) fs.mkdirSync(dir, { recursive: true });

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

function make(dir, allowed, maxMb) {
  return multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${EXT[file.mimetype]}`),
    }),
    limits: { fileSize: maxMb * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (!allowed.includes(file.mimetype)) return cb(badRequest(`File type not allowed. Use ${allowed.map((m) => EXT[m]).join(', ')}`));
      cb(null, true);
    },
  });
}

export const productImageUpload = make(UPLOAD_DIRS.products, ['image/jpeg', 'image/png', 'image/webp'], 5);
export const bannerImageUpload = make(UPLOAD_DIRS.banners, ['image/jpeg', 'image/png', 'image/webp'], 5);
export const galleryImageUpload = make(UPLOAD_DIRS.gallery, ['image/jpeg', 'image/png', 'image/webp'], 8);
