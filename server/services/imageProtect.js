import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { UPLOAD_DIRS, ORIGINALS_DIR } from '../middleware/upload.js';
import { badRequest } from '../utils/http.js';

sharp.cache(false); // don't hold on to files or memory between uploads

/*
 * Every photo shown on the public website is a web-sized copy with a "© WEWO Foods" watermark.
 * The clean, full-size original is kept in uploads/originals/<kind>/, which is never served.
 * So whatever a visitor saves (right-click, developer tools, anything) is smaller and carries the mark.
 *
 *   uploads/products/1796824136840-5cab1a58.png   (what staff uploaded)
 *   -> uploads/originals/products/1796824136840-5cab1a58.png   (private original)
 *   -> uploads/products/1796824136840-5cab1a58-wm.webp         (public, resized + watermarked)
 */

// Longest side of the public copy, in pixels: sharp on screens, too small for print or packaging.
const MAX_SIDE = { products: 1400, banners: 2000, gallery: 1600 };
export const WM_SUFFIX = '-wm.webp';
export const isProtected = (name) => name.endsWith(WM_SUFFIX);

/** The "© WEWO Foods" mark, sized for the picture: bottom-right, white with a soft dark edge so it shows on any photo. */
function watermarkSvg(width, height) {
  const size = Math.max(14, Math.round(Math.min(width, height) * 0.045));
  const pad = Math.round(size * 0.9);
  const text = '© WEWO Foods';
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <style>.m { font: 700 ${size}px "Poppins", "Segoe UI", Arial, Helvetica, sans-serif; letter-spacing: ${size * 0.04}px; }</style>
  <text x="${width - pad}" y="${height - pad}" text-anchor="end" class="m"
        fill="#ffffff" fill-opacity="0.82" stroke="#0B2847" stroke-opacity="0.45" stroke-width="${Math.max(1, size * 0.09)}" paint-order="stroke">${text}</text>
  <text x="${width / 2}" y="${height / 2}" text-anchor="middle" dominant-baseline="middle" class="m"
        transform="rotate(-24 ${width / 2} ${height / 2})" style="font-size:${Math.round(size * 2.6)}px"
        fill="#ffffff" fill-opacity="0.10">WEWO FOODS</text>
</svg>`);
}

/**
 * Makes the protected public copy of one uploaded file and moves the original to the private folder.
 * Returns the new public file name. Throws 400 if the file isn't a readable image (this also catches
 * files whose type was faked by the browser).
 */
export async function protectImage(kind, filePath) {
  const dir = UPLOAD_DIRS[kind];
  const base = path.basename(filePath).replace(/\.[^.]+$/, '');
  const outName = `${base}${WM_SUFFIX}`;
  const outPath = path.join(dir, outName);
  const origDir = path.join(ORIGINALS_DIR, kind);
  await fs.promises.mkdir(origDir, { recursive: true });

  let img;
  try {
    // Read into memory first: sharp keeps files it opened by path locked (on Windows), which would stop the original being moved or deleted later.
    const input = await fs.promises.readFile(filePath);
    img = sharp(input, { failOn: 'error' }).rotate(); // apply phone camera orientation
    const meta = await img.metadata();
    if (!meta.width || !meta.height) throw new Error('no size');
  } catch {
    await fs.promises.unlink(filePath).catch(() => {});
    throw badRequest('That file is not a readable JPEG, PNG or WebP image');
  }

  const max = MAX_SIDE[kind] || 1600;
  const resized = await img.resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
  const { width, height } = resized.info;
  await sharp(resized.data)
    .composite([{ input: watermarkSvg(width, height), top: 0, left: 0 }])
    .webp({ quality: 82 })
    .withMetadata({ exif: { IFD0: { Copyright: '© WEWO Foods. All rights reserved.' } } })
    .toFile(outPath);

  await fs.promises.rename(filePath, path.join(origDir, path.basename(filePath)));
  return outName;
}

/** Deletes a public photo and its private original. `url` like /uploads/products/<name>. */
export async function removeProtectedImage(kind, url) {
  if (!url?.startsWith(`/uploads/${kind}/`)) return;
  const name = path.basename(url);
  await fs.promises.unlink(path.join(UPLOAD_DIRS[kind], name)).catch(() => {});
  if (!isProtected(name)) return;
  const base = name.slice(0, -WM_SUFFIX.length);
  const origDir = path.join(ORIGINALS_DIR, kind);
  const originals = await fs.promises.readdir(origDir).catch(() => []);
  for (const f of originals) if (f.replace(/\.[^.]+$/, '') === base) await fs.promises.unlink(path.join(origDir, f)).catch(() => {});
}

/** Express middleware for after multer: swaps req.file for the protected copy. */
export const protectUpload = (kind) => async (req, _res, next) => {
  try {
    if (req.file) {
      const name = await protectImage(kind, req.file.path);
      req.file.filename = name;
      req.file.path = path.join(UPLOAD_DIRS[kind], name);
    }
    next();
  } catch (err) { next(err); }
};
