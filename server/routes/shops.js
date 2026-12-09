import { Router } from 'express';
import { Shop } from '../models/index.js';
import { badRequest, notFound, str, intIn, phoneIn, pincodeIn } from '../utils/http.js';
import { audit } from '../services/audit.js';

const order = [['sortOrder', 'ASC'], ['name', 'ASC']];

function coord(value, limit, label) {
  const n = Number(value);
  if (value === '' || value == null || !Number.isFinite(n) || Math.abs(n) > limit) throw badRequest(`${label} is missing or not valid`);
  return n;
}

function shopIn(body, { partial = false } = {}) {
  const data = {};
  const has = (k) => !partial || k in body;
  if (has('name')) data.name = str(body.name, { required: true, max: 120, label: 'Shop name' });
  if (has('address')) data.address = str(body.address, { required: true, max: 300, label: 'Address' });
  if (has('area')) data.area = str(body.area, { max: 80, label: 'Area' });
  if (has('pincode')) data.pincode = pincodeIn(body.pincode);
  if (has('phone')) data.phone = phoneIn(body.phone, { required: false });
  if (has('hours')) data.hours = str(body.hours, { max: 120, label: 'Opening hours' });
  if (has('lat')) data.lat = coord(body.lat, 90, 'Latitude');
  if (has('lng')) data.lng = coord(body.lng, 180, 'Longitude');
  if ('isActive' in body) data.isActive = body.isActive === true || body.isActive === 'true';
  if ('sortOrder' in body) data.sortOrder = intIn(body.sortOrder === '' ? 0 : body.sortOrder, { min: 0, max: 9999, label: 'Order' });
  return data;
}

// ---------- Public ----------
export const publicShopRoutes = Router();
publicShopRoutes.get('/shops', async (_req, res) => {
  res.json({ shops: await Shop.findAll({ where: { isActive: true }, attributes: ['id', 'name', 'address', 'area', 'pincode', 'phone', 'hours', 'lat', 'lng'], order }) });
});

// ---------- Admin (staff) ----------
export const adminShopRoutes = Router();

adminShopRoutes.get('/shops', async (_req, res) => {
  res.json({ shops: await Shop.findAll({ order }) });
});

adminShopRoutes.post('/shops', async (req, res) => {
  const shop = await Shop.create(shopIn(req.body));
  await audit(req.user, 'shop.add', 'shop', shop.id, { name: shop.name });
  res.status(201).json({ shop });
});

adminShopRoutes.put('/shops/:id', async (req, res) => {
  const shop = await Shop.findByPk(req.params.id);
  if (!shop) throw notFound('Shop not found');
  await shop.update(shopIn(req.body, { partial: true }));
  await audit(req.user, 'shop.update', 'shop', shop.id, { name: shop.name, isActive: shop.isActive });
  res.json({ shop });
});

adminShopRoutes.delete('/shops/:id', async (req, res) => {
  const shop = await Shop.findByPk(req.params.id);
  if (!shop) throw notFound('Shop not found');
  await shop.destroy();
  await audit(req.user, 'shop.delete', 'shop', shop.id, { name: shop.name });
  res.json({ ok: true });
});
