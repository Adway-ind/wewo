import { Router } from 'express';
import { Product, ProductVariant, Category } from '../models/index.js';
import { serializeProduct } from '../services/catalog.js';
import { getPublicSettings } from '../services/settings.js';
import { notFound } from '../utils/http.js';

const router = Router();
const include = [
  { model: ProductVariant, as: 'variants' },
  { model: Category, as: 'category' },
];

router.get('/products', async (req, res) => {
  const where = { isActive: true };
  if (req.query.featured === '1') where.isFeatured = true;
  const products = await Product.findAll({ where, include, order: [['sortOrder', 'ASC'], ['id', 'ASC']] });
  let list = products.map((p) => serializeProduct(p, req.user));
  if (req.query.category) list = list.filter((p) => p.category?.slug === req.query.category);
  res.json({ products: list });
});

router.get('/products/:slug', async (req, res) => {
  const product = await Product.findOne({ where: { slug: req.params.slug, isActive: true }, include });
  if (!product) throw notFound('Product not found');
  const related = await Product.findAll({ where: { isActive: true }, include, order: [['sortOrder', 'ASC']] });
  res.json({
    product: serializeProduct(product, req.user, { full: true }),
    related: related.filter((p) => p.id !== product.id).slice(0, 3).map((p) => serializeProduct(p, req.user)),
  });
});

router.get('/categories', async (_req, res) => {
  res.json({ categories: await Category.findAll({ order: [['sortOrder', 'ASC'], ['name', 'ASC']] }) });
});

router.get('/settings', async (_req, res) => {
  res.json({ settings: await getPublicSettings() });
});

export default router;
