import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { Product, ProductVariant, Category, Enquiry, ENQUIRY_TYPES, Banner, User, AuditLog, JobOpening } from '../models/index.js';
import { requireAdmin, endAllSessions } from '../middleware/auth.js';
import { productImageUpload, UPLOAD_DIRS } from '../middleware/upload.js';
import { badRequest, conflict, notFound, str, intIn, emailIn, phoneIn, slugify } from '../utils/http.js';
import { STORAGE_TYPES } from '../utils/constants.js';
import { serializeProduct } from '../services/catalog.js';
import { audit } from '../services/audit.js';
import { protectUpload, removeProtectedImage } from '../services/imageProtect.js';
import { getSettings, saveSetting, DEFAULT_SETTINGS } from '../services/settings.js';
import { publicUser } from './auth.js';

const router = Router();
const productInclude = [{ model: ProductVariant, as: 'variants' }, { model: Category, as: 'category' }];

async function loadProduct(id) {
  const p = await Product.findByPk(id, { include: productInclude });
  if (!p) throw notFound('Product not found');
  return p;
}

// ---------- Dashboard ----------
// Waiting items for the sidebar badges.
router.get('/counts', async (_req, res) => {
  const [enquiries, applications] = await Promise.all([
    Enquiry.count({ where: { status: 'new', type: { [Op.ne]: 'career' } } }),
    Enquiry.count({ where: { status: 'new', type: 'career' } }),
  ]);
  res.json({ enquiries, applications });
});

router.get('/dashboard', async (_req, res) => {
  const notCareer = { type: { [Op.ne]: 'career' } };
  const [byStatus, byType, products, liveBanners, recent, applicationsByStatus, openings, recentApplications] = await Promise.all([
    Enquiry.count({ where: notCareer, group: ['status'] }),
    Enquiry.count({ where: { ...notCareer, status: 'new' }, group: ['type'] }),
    Product.count({ where: { isActive: true } }),
    Banner.count({ where: { isActive: true } }),
    Enquiry.findAll({ where: notCareer, order: [['id', 'DESC']], limit: 6 }),
    Enquiry.count({ where: { type: 'career' }, group: ['status'] }),
    JobOpening.count({ where: { isActive: true } }),
    Enquiry.findAll({ where: { type: 'career' }, attributes: ['id', 'name', 'subject', 'location', 'status', 'cvFile', 'createdAt'], order: [['id', 'DESC']], limit: 4 }),
  ]);
  const tally = (rows, key) => Object.fromEntries(rows.map((r) => [r[key], Number(r.count)]));
  res.json({
    enquiries: { byStatus: tally(byStatus, 'status'), newByType: tally(byType, 'type') },
    products,
    liveBanners,
    recent,
    careers: { byStatus: tally(applicationsByStatus, 'status'), openings, recent: recentApplications },
  });
});

// ---------- Categories ----------
router.get('/categories', async (_req, res) => {
  res.json({ categories: await Category.findAll({ order: [['sortOrder', 'ASC'], ['name', 'ASC']] }) });
});

router.post('/categories', async (req, res) => {
  const name = str(req.body.name, { required: true, max: 80, label: 'Category name' });
  const slug = slugify(name);
  if (await Category.findOne({ where: { slug } })) throw conflict('A category with this name already exists');
  const category = await Category.create({ name, slug, sortOrder: intIn(req.body.sortOrder ?? 0, { label: 'Sort order' }) });
  await audit(req.user, 'category.create', 'category', category.id, { name });
  res.status(201).json({ category });
});

// ---------- Products ----------
router.get('/products', async (req, res) => {
  const products = await Product.findAll({ include: productInclude, order: [['sortOrder', 'ASC'], ['id', 'ASC']] });
  res.json({ products: products.map((p) => serializeProduct(p, req.user, { full: true })) });
});

router.get('/products/:id', async (req, res) => {
  res.json({ product: serializeProduct(await loadProduct(req.params.id), req.user, { full: true }) });
});

/** Accepts a YouTube link (watch, youtu.be, shorts, embed) or a bare video id and keeps only the 11-character id. */
function youtubeIdIn(value) {
  const v = str(value, { max: 300, label: 'YouTube link' });
  if (!v) return null;
  const m = v.match(/^[\w-]{11}$/) ? [null, v] : v.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  if (!m) throw badRequest('Paste a YouTube video link, for example https://youtu.be/abc123XYZ_0');
  return m[1];
}

const STEP_LANGS = ['en', 'hi', 'ml'];
/** Cooking steps arrive as one text per language, one step per line. Stored as arrays; empty languages are dropped. */
function cookingStepsIn(value) {
  if (!value || typeof value !== 'object') return null;
  const out = {};
  for (const lang of STEP_LANGS) {
    const raw = value[lang];
    const lines = (Array.isArray(raw) ? raw : String(raw ?? '').split(/\r?\n/))
      .map((l) => String(l).replace(/^\s*(?:\d+[.)]|[-*•])\s*/, '').trim())
      .filter(Boolean);
    if (lines.length > 25) throw badRequest('Keep cooking steps to 25 or fewer per language');
    if (lines.some((l) => l.length > 600)) throw badRequest('Each cooking step can be up to 600 characters');
    if (lines.length) out[lang] = lines;
  }
  return Object.keys(out).length ? out : null;
}

function productIn(body) {
  const name = str(body.name, { required: true, max: 120, label: 'Product name' });
  const storageType = STORAGE_TYPES.includes(body.storageType) ? body.storageType : 'unknown';
  return {
    name,
    slug: slugify(str(body.slug, { max: 140, label: 'Slug' }) || name),
    sku: str(body.sku, { max: 40, label: 'SKU' }),
    categoryId: body.categoryId ? intIn(body.categoryId, { min: 1, label: 'Category' }) : null,
    shortDescription: str(body.shortDescription, { max: 300, label: 'Short description' }),
    description: str(body.description, { max: 10000, label: 'Description' }),
    ingredients: str(body.ingredients, { max: 3000, label: 'Ingredients' }),
    allergens: str(body.allergens, { max: 1000, label: 'Allergens' }),
    storageInstructions: str(body.storageInstructions, { max: 2000, label: 'Storage' }),
    preparation: str(body.preparation, { max: 3000, label: 'Preparation' }),
    shelfLife: str(body.shelfLife, { max: 160, label: 'Shelf life' }),
    fssaiInfo: str(body.fssaiInfo, { max: 200, label: 'FSSAI' }),
    youtubeId: youtubeIdIn(body.videoUrl),
    cookingSteps: cookingStepsIn(body.cookingSteps),
    storageType,
    isActive: body.isActive !== false,
    isFeatured: !!body.isFeatured,
    sortOrder: intIn(body.sortOrder ?? 0, { label: 'Sort order' }),
  };
}

async function uniqueCheck(model, field, value, exceptId) {
  if (!value) return;
  const where = { [field]: value };
  if (exceptId) where.id = { [Op.ne]: exceptId };
  if (await model.findOne({ where })) throw conflict(`That ${field} is already used`);
}

router.post('/products', async (req, res) => {
  const data = productIn(req.body);
  await uniqueCheck(Product, 'slug', data.slug);
  await uniqueCheck(Product, 'sku', data.sku);
  const product = await Product.create({ ...data, images: [] });
  await audit(req.user, 'product.create', 'product', product.id, { name: data.name });
  res.status(201).json({ product: serializeProduct(await loadProduct(product.id), req.user, { full: true }) });
});

router.put('/products/:id', async (req, res) => {
  const product = await loadProduct(req.params.id);
  const data = productIn(req.body);
  await uniqueCheck(Product, 'slug', data.slug, product.id);
  await uniqueCheck(Product, 'sku', data.sku, product.id);
  await product.update(data);
  await audit(req.user, 'product.update', 'product', product.id, { name: data.name });
  res.json({ product: serializeProduct(await loadProduct(product.id), req.user, { full: true }) });
});

router.post('/products/:id/images', productImageUpload.single('image'), protectUpload('products'), async (req, res) => {
  if (!req.file) throw badRequest('Choose an image');
  const product = await Product.findByPk(req.params.id);
  if (!product) {
    await removeProtectedImage('products', `/uploads/products/${req.file.filename}`);
    throw notFound('Product not found');
  }
  product.images = [...(product.images || []), `/uploads/products/${req.file.filename}`];
  await product.save();
  await audit(req.user, 'product.image_add', 'product', product.id);
  res.status(201).json({ product: serializeProduct(await loadProduct(product.id), req.user, { full: true }) });
});

router.delete('/products/:id/images', async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw notFound('Product not found');
  const url = String(req.body.url || '');
  const had = (product.images || []).includes(url);
  product.images = (product.images || []).filter((i) => i !== url);
  await product.save();
  // Only delete the file if it was this product's photo (and no other product still uses it).
  const usedElsewhere = had && (await Product.findAll({ attributes: ['id', 'images'] })).some((p) => p.id !== product.id && (p.images || []).includes(url));
  if (had && !usedElsewhere) await removeProtectedImage('products', url);
  await audit(req.user, 'product.image_remove', 'product', product.id);
  res.json({ product: serializeProduct(await loadProduct(product.id), req.user, { full: true }) });
});

// ---------- Pack options ----------
function variantIn(body) {
  return {
    name: str(body.name, { required: true, max: 120, label: 'Variant name' }),
    sku: str(body.sku, { max: 40, label: 'SKU' }),
    packSize: str(body.packSize, { max: 60, label: 'Pack size' }),
    unit: str(body.unit, { max: 20, label: 'Unit' }),
    netWeight: str(body.netWeight, { max: 40, label: 'Net weight' }),
    piecesPerPack: intIn(body.piecesPerPack, { min: 1, max: 10000, label: 'Pieces per pack', required: false }),
    isActive: body.isActive !== false,
    sortOrder: intIn(body.sortOrder ?? 0, { label: 'Sort order' }),
  };
}

router.post('/products/:id/variants', async (req, res) => {
  const product = await loadProduct(req.params.id);
  const data = variantIn(req.body);
  await uniqueCheck(ProductVariant, 'sku', data.sku);
  const variant = await ProductVariant.create({ ...data, productId: product.id });
  await audit(req.user, 'variant.create', 'variant', variant.id, { product: product.name, ...data });
  res.status(201).json({ product: serializeProduct(await loadProduct(product.id), req.user, { full: true }) });
});

router.delete('/variants/:id', async (req, res) => {
  const variant = await ProductVariant.findByPk(req.params.id);
  if (!variant) throw notFound('Pack not found');
  await variant.destroy();
  await audit(req.user, 'variant.delete', 'variant', variant.id, { name: variant.name });
  res.json({ product: serializeProduct(await loadProduct(variant.productId), req.user, { full: true }) });
});

router.put('/variants/:id', async (req, res) => {
  const variant = await ProductVariant.findByPk(req.params.id);
  if (!variant) throw notFound('Variant not found');
  const data = variantIn(req.body);
  await uniqueCheck(ProductVariant, 'sku', data.sku, variant.id);
  await variant.update(data);
  await audit(req.user, 'variant.update', 'variant', variant.id, data);
  res.json({ product: serializeProduct(await loadProduct(variant.productId), req.user, { full: true }) });
});

// ---------- Enquiries ----------
// A job applicant's CV (Careers page). Only reachable here, behind staff sign-in; uploads/cvs is never served publicly.
router.get('/enquiries/:id/cv', async (req, res) => {
  const enquiry = await Enquiry.findByPk(req.params.id, { attributes: ['id', 'cvFile', 'cvName'] });
  if (!enquiry?.cvFile) throw notFound('No CV with this enquiry');
  const file = path.join(UPLOAD_DIRS.cvs, path.basename(enquiry.cvFile));
  if (!fs.existsSync(file)) throw notFound('The CV file is missing');
  res.set('Cache-Control', 'private, no-store');
  await audit(req.user, 'career.cv_download', 'enquiry', enquiry.id); // who opened which applicant's CV
  res.download(file, enquiry.cvName || path.basename(file));
});

router.get('/enquiries', async (req, res) => {
  const where = {};
  if (['new', 'in_progress', 'closed'].includes(req.query.status)) where.status = req.query.status;
  // Job applications have their own page (Admin › Careers), so they're left out unless asked for.
  where.type = ENQUIRY_TYPES.includes(req.query.type) ? req.query.type : { [Op.ne]: 'career' };
  res.json({ enquiries: await Enquiry.findAll({ where, include: [{ model: Product, as: 'product', attributes: ['slug'] }], order: [['id', 'DESC']], limit: 300 }) });
});

router.patch('/enquiries/:id', async (req, res) => {
  const enquiry = await Enquiry.findByPk(req.params.id);
  if (!enquiry) throw notFound('Enquiry not found');
  if (!['new', 'in_progress', 'closed'].includes(req.body.status)) throw badRequest('Invalid status');
  enquiry.status = req.body.status;
  await enquiry.save();
  await audit(req.user, 'enquiry.status', 'enquiry', enquiry.id, { status: enquiry.status });
  res.json({ enquiry });
});

// ---------- Staff (admins only) ----------
router.get('/staff', requireAdmin, async (_req, res) => {
  const users = await User.findAll({ where: { role: ['staff', 'admin'] }, order: [['id', 'ASC']] });
  res.json({ staff: users.map((u) => ({ ...publicUser(u), isActive: u.isActive, createdAt: u.createdAt })) });
});

router.post('/staff', requireAdmin, async (req, res) => {
  const email = emailIn(req.body.email, { required: true });
  if (await User.findOne({ where: { email } })) throw conflict('An account with this email already exists');
  const password = String(req.body.password || '');
  if (password.length < 10) throw badRequest('Staff passwords must be at least 10 characters');
  const role = req.body.role === 'admin' ? 'admin' : 'staff';
  const user = await User.create({
    name: str(req.body.name, { required: true, max: 120, label: 'Name' }), email, phone: phoneIn(req.body.phone, { required: false }),
    role, passwordHash: await bcrypt.hash(password, 12),
  });
  await audit(req.user, 'staff.create', 'user', user.id, { email, role });
  res.status(201).json({ staff: publicUser(user) });
});

router.patch('/staff/:id', requireAdmin, async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user || !['staff', 'admin'].includes(user.role)) throw notFound('Staff member not found');
  if (user.id === req.user.id) throw badRequest('You cannot change your own access here');
  const before = { isActive: user.isActive, role: user.role };
  if (typeof req.body.isActive === 'boolean') user.isActive = req.body.isActive;
  if (['staff', 'admin'].includes(req.body.role)) user.role = req.body.role;
  await user.save();
  // Any change of access signs that person out everywhere, so it takes effect at once.
  if (before.isActive !== user.isActive || before.role !== user.role) await endAllSessions(user);
  await audit(req.user, 'staff.update', 'user', user.id, { isActive: user.isActive, role: user.role });
  res.json({ ok: true });
});

// ---------- Settings (admins only) ----------
router.get('/settings', requireAdmin, async (_req, res) => {
  res.json({ settings: await getSettings() });
});

router.put('/settings/:key', requireAdmin, async (req, res) => {
  const key = req.params.key;
  if (!(key in DEFAULT_SETTINGS)) throw notFound('Unknown setting');
  const value = req.body?.value;
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw badRequest('Invalid settings');
  // Keep only known fields of the right type
  const clean = {};
  for (const [k, def] of Object.entries(DEFAULT_SETTINGS[key])) {
    if (!(k in value)) continue;
    const v = value[k];
    if (typeof def === 'boolean') clean[k] = !!v;
    else clean[k] = str(v, { max: 2000, label: k }) || '';
  }
  // WEWO's map pin (Contact page): empty, or a real latitude/longitude.
  for (const [k, max] of [['shopLat', 90], ['shopLng', 180]]) {
    if (clean[k] && !(Number.isFinite(Number(clean[k])) && Math.abs(Number(clean[k])) <= max)) throw badRequest('Shop location must be a latitude and longitude, e.g. 9.7489 and 77.1155');
  }
  await saveSetting(key, clean);
  await audit(req.user, 'settings.update', 'setting', key, clean);
  res.json({ settings: await getSettings() });
});

// ---------- Audit log (admins only) ----------
router.get('/audit', requireAdmin, async (_req, res) => {
  res.json({ logs: await AuditLog.findAll({ include: [{ model: User, as: 'actor', attributes: ['name', 'role'] }], order: [['id', 'DESC']], limit: 200 }) });
});

export default router;
