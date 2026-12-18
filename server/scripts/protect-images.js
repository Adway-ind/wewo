/*
 * One-time (safe to re-run): gives every photo already uploaded a watermarked, web-sized public copy and
 * moves the clean original to uploads/originals/<kind>/ (private). Updates the database to the new addresses.
 * New uploads are protected automatically; this is for photos uploaded before 17 Dec 2026.
 *
 *   npm run protect-images
 */
import fs from 'node:fs';
import path from 'node:path';
import { sequelize, Product, Banner, GalleryPhoto } from '../models/index.js';
import { UPLOAD_DIRS } from '../middleware/upload.js';
import { protectImage, isProtected } from '../services/imageProtect.js';

const IMAGE = /\.(jpe?g|png|webp)$/i;

async function protectFolder(kind) {
  const moved = {}; // old url -> new url
  const files = (await fs.promises.readdir(UPLOAD_DIRS[kind])).filter((f) => IMAGE.test(f) && !isProtected(f));
  for (const f of files) {
    try {
      const name = await protectImage(kind, path.join(UPLOAD_DIRS[kind], f));
      moved[`/uploads/${kind}/${f}`] = `/uploads/${kind}/${name}`;
      console.log(`  ${kind}: ${f} -> ${name}`);
    } catch (err) {
      console.warn(`  ${kind}: skipped ${f} (${err.message})`);
    }
  }
  return moved;
}

const products = await protectFolder('products');
for (const p of await Product.findAll({ attributes: ['id', 'images'] })) {
  const images = (p.images || []).map((u) => products[u] || u);
  if (images.some((u, i) => u !== p.images[i])) { p.images = images; await p.save(); }
}

const banners = await protectFolder('banners');
for (const b of await Banner.findAll({ attributes: ['id', 'imageUrl'] })) {
  if (banners[b.imageUrl]) { b.imageUrl = banners[b.imageUrl]; await b.save(); }
}

const gallery = await protectFolder('gallery');
for (const g of await GalleryPhoto.findAll({ attributes: ['id', 'imageUrl'] })) {
  if (gallery[g.imageUrl]) { g.imageUrl = gallery[g.imageUrl]; await g.save(); }
}

const count = Object.keys(products).length + Object.keys(banners).length + Object.keys(gallery).length;
console.log(count ? `Protected ${count} photo(s).` : 'Nothing to do: every photo is already protected.');
await sequelize.close();
