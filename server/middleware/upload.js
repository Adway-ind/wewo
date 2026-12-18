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
  cvs: path.join(root, 'cvs'), // PRIVATE: job applicants' CVs, never served statically (staff download them via /api/admin)
};
// PRIVATE: clean full-size photos; the website shows watermarked copies (services/imageProtect.js). Never served.
export const ORIGINALS_DIR = path.join(root, 'originals');

for (const dir of [...Object.values(UPLOAD_DIRS), ORIGINALS_DIR]) fs.mkdirSync(dir, { recursive: true });

const EXT = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp',
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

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

/** CV upload on the Careers form (field "cv"): PDF or Word, up to 5 MB. */
export const cvUpload = make(UPLOAD_DIRS.cvs, ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'], 5);

// The browser's file type can be faked, so check the file really starts like a PDF / Word file.
const MAGIC = { '.pdf': ['25504446'], '.docx': ['504b0304'], '.doc': ['d0cf11e0'] };
export async function looksLikeCv(file) {
  const fh = await fs.promises.open(file.path, 'r');
  try {
    const buf = Buffer.alloc(4);
    await fh.read(buf, 0, 4, 0);
    return (MAGIC[path.extname(file.filename)] || []).includes(buf.toString('hex'));
  } finally { await fh.close(); }
}
