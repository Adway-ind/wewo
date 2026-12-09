import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { Op } from 'sequelize';
import { Banner } from '../models/index.js';
import { bannerImageUpload, UPLOAD_DIRS } from '../middleware/upload.js';
import { badRequest, notFound, str, intIn } from '../utils/http.js';
import { audit } from '../services/audit.js';

const THEMES = ['cream', 'navy', 'gold'];
const PUBLIC_FIELDS = ['id', 'eyebrow', 'title', 'highlight', 'subtitle', 'imageUrl', 'imageAlt', 'ctaLabel', 'ctaLink', 'cta2Label', 'cta2Link', 'theme'];

/** Button links: a page on this site ("/products"), a full https link, or tel:/mailto:. Blocks javascript: and similar. */
function linkIn(value, label) {
  const s = str(value, { max: 300, label });
  if (!s) return null;
  if (/^\/(?!\/)/.test(s) || /^https?:\/\/[^\s]+$/i.test(s) || /^(tel|mailto):[^\s]+$/i.test(s)) return s;
  throw badRequest(`${label} must start with "/" (a page on this site), "https://", "tel:" or "mailto:"`);
}

function imageUrlIn(value) {
  const s = str(value, { max: 500, label: 'Image link' });
  if (!s) return null;
  if (s.startsWith('/uploads/banners/') || /^https:\/\/[^\s]+$/i.test(s)) return s;
  if (/^\/images\/[\w-]+(\/[\w-]+)*\.(png|webp|jpe?g)$/i.test(s)) return s; // pictures that ship with the website, e.g. /images/plates/poori.webp
  throw badRequest('Image link must be an uploaded image, a website picture (/images/...) or start with "https://"');
}

function dateIn(value, label) {
  if (value === '' || value == null) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw badRequest(`${label} is not a valid date`);
  return d;
}

function bannerIn(body) {
  const data = {
    eyebrow: str(body.eyebrow, { max: 80, label: 'Small heading' }),
    title: str(body.title, { required: true, max: 120, label: 'Title' }),
    highlight: str(body.highlight, { max: 80, label: 'Highlighted line' }),
    subtitle: str(body.subtitle, { max: 300, label: 'Text' }),
    imageAlt: str(body.imageAlt, { max: 160, label: 'Image description' }),
    ctaLabel: str(body.ctaLabel, { max: 40, label: 'Main button text' }),
    ctaLink: linkIn(body.ctaLink, 'Main button link'),
    cta2Label: str(body.cta2Label, { max: 40, label: 'Second button text' }),
    cta2Link: linkIn(body.cta2Link, 'Second button link'),
    theme: THEMES.includes(body.theme) ? body.theme : 'cream',
    isActive: body.isActive !== false,
    sortOrder: intIn(body.sortOrder ?? 0, { min: 0, max: 999, label: 'Order' }),
    startsAt: dateIn(body.startsAt, 'Start date'),
    endsAt: dateIn(body.endsAt, 'End date'),
  };
  if ('imageUrl' in body) data.imageUrl = imageUrlIn(body.imageUrl);
  if ((data.ctaLabel && !data.ctaLink) || (!data.ctaLabel && data.ctaLink)) throw badRequest('Give the main button both a text and a link, or leave both empty');
  if ((data.cta2Label && !data.cta2Link) || (!data.cta2Label && data.cta2Link)) throw badRequest('Give the second button both a text and a link, or leave both empty');
  if (data.startsAt && data.endsAt && data.endsAt <= data.startsAt) throw badRequest('End date must be after the start date');
  return data;
}

async function removeUploaded(url) {
  if (url?.startsWith('/uploads/banners/')) await fs.promises.unlink(path.join(UPLOAD_DIRS.banners, path.basename(url))).catch(() => {});
}

const order = [['sortOrder', 'ASC'], ['id', 'ASC']];

// ---------- Public: slides that are switched on and within their dates ----------
export const publicBannerRoutes = Router();
publicBannerRoutes.get('/banners', async (_req, res) => {
  const now = new Date();
  const banners = await Banner.findAll({
    where: {
      isActive: true,
      [Op.and]: [
        { [Op.or]: [{ startsAt: null }, { startsAt: { [Op.lte]: now } }] },
        { [Op.or]: [{ endsAt: null }, { endsAt: { [Op.gt]: now } }] },
      ],
    },
    attributes: PUBLIC_FIELDS,
    order,
  });
  res.json({ banners });
});

// ---------- Admin (staff) ----------
export const adminBannerRoutes = Router();

adminBannerRoutes.get('/banners', async (_req, res) => {
  res.json({ banners: await Banner.findAll({ order }) });
});

adminBannerRoutes.post('/banners', async (req, res) => {
  const banner = await Banner.create(bannerIn(req.body));
  await audit(req.user, 'banner.create', 'banner', banner.id, { title: banner.title });
  res.status(201).json({ banner });
});

adminBannerRoutes.put('/banners/:id', async (req, res) => {
  const banner = await Banner.findByPk(req.params.id);
  if (!banner) throw notFound('Banner not found');
  const data = bannerIn(req.body);
  const oldImage = banner.imageUrl;
  await banner.update(data);
  if ('imageUrl' in data && oldImage !== data.imageUrl) await removeUploaded(oldImage);
  await audit(req.user, 'banner.update', 'banner', banner.id, { title: banner.title });
  res.json({ banner });
});

adminBannerRoutes.post('/banners/:id/image', bannerImageUpload.single('image'), async (req, res) => {
  if (!req.file) throw badRequest('Choose an image');
  const banner = await Banner.findByPk(req.params.id);
  if (!banner) {
    await fs.promises.unlink(req.file.path).catch(() => {});
    throw notFound('Banner not found');
  }
  const oldImage = banner.imageUrl;
  banner.imageUrl = `/uploads/banners/${req.file.filename}`;
  await banner.save();
  await removeUploaded(oldImage);
  await audit(req.user, 'banner.image', 'banner', banner.id);
  res.json({ banner });
});

adminBannerRoutes.delete('/banners/:id', async (req, res) => {
  const banner = await Banner.findByPk(req.params.id);
  if (!banner) throw notFound('Banner not found');
  await banner.destroy();
  await removeUploaded(banner.imageUrl);
  await audit(req.user, 'banner.delete', 'banner', banner.id, { title: banner.title });
  res.json({ ok: true });
});
