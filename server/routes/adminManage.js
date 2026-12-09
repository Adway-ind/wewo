import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { Product, ProductVariant, Category, Enquiry, ENQUIRY_TYPES, Banner, User, AuditLog } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { productImageUpload, UPLOAD_DIRS } from '../middleware/upload.js';
import { badRequest, conflict, notFound, str, intIn, emailIn, phoneIn, slugify } from '../utils/http.js';
import { STORAGE_TYPES } from '../utils/constants.js';
import { serializeProduct } from '../services/catalog.js';
import { audit } from '../services/audit.js';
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
router.get('/dashboard', async (_req, res) => {
  const [byStatus, byType, products, liveBanners, recent] = await Promise.all([
    Enquiry.count({ group: ['status'] }),
    Enquiry.count({ where: { status: 'new' }, group: ['type'] }),
    Product.count({ where: { isActive: true } }),
    Banner.count({ where: { isActive: true } }),
    Enquiry.findAll({ order: [['id', 'DESC']], limit: 8 }),
  ]);
  const tally = (rows, key) => Object.fromEntries(rows.map((r) => [r[key], Number(r.count)]));
  res.json({
    enquiries: { byStatus: tally(byStatus, 'status'), newByType: tally(byType, 'type') },
    products,
    liveBanners,
    recent,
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

router.post('/products/:id/images', productImageUpload.single('image'), async (req, res) => {
  if (!req.file) throw badRequest('Choose an image');
  const product = await Product.findByPk(req.params.id);
  if (!product) {
    await fs.promises.unlink(req.file.path).catch(() => {});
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
  product.images = (product.images || []).filter((i) => i !== url);
  await product.save();
  if (url.startsWith('/uploads/products/')) await fs.promises.unlink(path.join(UPLOAD_DIRS.products, path.basename(url))).catch(() => {});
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
router.get('/enquiries', async (req, res) => {
  const where = {};
  if (['new', 'in_progress', 'closed'].includes(req.query.status)) where.status = req.query.status;
  if (ENQUIRY_TYPES.includes(req.query.type)) where.type = req.query.type;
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
  if (typeof req.body.isActive === 'boolean') user.isActive = req.body.isActive;
  if (['staff', 'admin'].includes(req.body.role)) user.role = req.body.role;
  await user.save();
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
