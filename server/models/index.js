import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import { STORAGE_TYPES } from '../utils/constants.js';

const { STRING, TEXT, INTEGER, BOOLEAN, DATE, ENUM, DECIMAL, DOUBLE, JSON: JSONT } = DataTypes;

export const User = sequelize.define('User', {
  name: { type: STRING(120), allowNull: false },
  email: { type: STRING(160), allowNull: true, unique: true }, // staff sign in with email; customers may leave it empty
  phone: { type: STRING(20), allowNull: true }, // customers: 10 digits, used to sign in
  passwordHash: { type: STRING(100), allowNull: false },
  role: { type: ENUM('customer', 'staff', 'admin'), allowNull: false, defaultValue: 'customer' },
  // Wholesale access is granted only by an admin approving an application.
  wholesaleStatus: { type: ENUM('none', 'pending', 'approved', 'rejected', 'info_requested'), allowNull: false, defaultValue: 'none' },
  businessName: { type: STRING(160), allowNull: true },
  gstin: { type: STRING(20), allowNull: true },
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
  // Goes up on sign-out, password change and access changes; sign-in cookies made before that stop working.
  tokenVersion: { type: INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'users', defaultScope: { attributes: { exclude: ['passwordHash'] } }, scopes: { withPassword: {} } });

export const Category = sequelize.define('Category', {
  name: { type: STRING(80), allowNull: false },
  slug: { type: STRING(90), allowNull: false, unique: true },
  sortOrder: { type: INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'categories' });

export const Product = sequelize.define('Product', {
  name: { type: STRING(120), allowNull: false },
  slug: { type: STRING(140), allowNull: false, unique: true },
  sku: { type: STRING(40), allowNull: true, unique: true },
  shortDescription: { type: STRING(300), allowNull: true },
  description: { type: TEXT, allowNull: true },
  images: { type: JSONT, allowNull: false, defaultValue: [] },
  // Only filled once WEWO supplies and verifies them (plan section 6).
  ingredients: { type: TEXT, allowNull: true },
  allergens: { type: TEXT, allowNull: true },
  storageInstructions: { type: TEXT, allowNull: true },
  preparation: { type: TEXT, allowNull: true },
  // "How to cook" on the product page: a YouTube video id and numbered steps per language ({ en: [], hi: [], ml: [] }).
  youtubeId: { type: STRING(20), allowNull: true },
  cookingSteps: { type: JSONT, allowNull: true },
  shelfLife: { type: STRING(160), allowNull: true },
  fssaiInfo: { type: STRING(200), allowNull: true },
  storageType: { type: ENUM(...STORAGE_TYPES), allowNull: false, defaultValue: 'unknown' },
  courierAllowed: { type: BOOLEAN, allowNull: false, defaultValue: false },
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
  isFeatured: { type: BOOLEAN, allowNull: false, defaultValue: false },
  sortOrder: { type: INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'products' });

// Pack options shown on the product page; customers order a pack. No price = "price confirmed on call".
export const ProductVariant = sequelize.define('ProductVariant', {
  name: { type: STRING(120), allowNull: false },
  sku: { type: STRING(40), allowNull: true, unique: true },
  packSize: { type: STRING(60), allowNull: true },
  unit: { type: STRING(20), allowNull: true },
  netWeight: { type: STRING(40), allowNull: true },
  piecesPerPack: { type: INTEGER, allowNull: true },
  price: { type: DECIMAL(10, 2), allowNull: true, field: 'retail_price' }, // set by staff in Admin › Products
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
  sortOrder: { type: INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'product_variants' });

export const ENQUIRY_TYPES = ['contact', 'product', 'wholesale', 'distributor', 'career'];

// Every form on the website lands here and is handled by staff in Admin → Enquiries.
export const Enquiry = sequelize.define('Enquiry', {
  type: { type: ENUM(...ENQUIRY_TYPES), allowNull: false },
  name: { type: STRING(120), allowNull: false },
  phone: { type: STRING(20), allowNull: true },
  email: { type: STRING(160), allowNull: true },
  businessName: { type: STRING(160), allowNull: true },
  location: { type: STRING(160), allowNull: true },
  subject: { type: STRING(200), allowNull: true },
  productName: { type: STRING(120), allowNull: true }, // kept even if the product is later renamed or deleted
  quantity: { type: STRING(120), allowNull: true },
  cvFile: { type: STRING(80), allowNull: true }, // stored name in uploads/cvs (private)
  cvName: { type: STRING(160), allowNull: true }, // the applicant's own file name, used when staff download it
  message: { type: TEXT, allowNull: false },
  status: { type: ENUM('new', 'in_progress', 'closed'), allowNull: false, defaultValue: 'new' },
}, { tableName: 'enquiries' });

export const Setting = sequelize.define('Setting', {
  key: { type: STRING(60), primaryKey: true },
  value: { type: JSONT, allowNull: true },
}, { tableName: 'site_settings' });

// Home page banner slides, edited from Admin → Banners.
export const Banner = sequelize.define('Banner', {
  eyebrow: { type: STRING(80), allowNull: true },
  title: { type: STRING(120), allowNull: false },
  highlight: { type: STRING(80), allowNull: true }, // shown on its own line in gold italic
  subtitle: { type: STRING(300), allowNull: true },
  imageUrl: { type: STRING(500), allowNull: true },
  imageAlt: { type: STRING(160), allowNull: true },
  ctaLabel: { type: STRING(40), allowNull: true },
  ctaLink: { type: STRING(300), allowNull: true },
  cta2Label: { type: STRING(40), allowNull: true },
  cta2Link: { type: STRING(300), allowNull: true },
  theme: { type: ENUM('cream', 'navy', 'gold'), allowNull: false, defaultValue: 'cream' },
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
  sortOrder: { type: INTEGER, allowNull: false, defaultValue: 0 },
  startsAt: { type: DATE, allowNull: true },
  endsAt: { type: DATE, allowNull: true },
}, { tableName: 'banners' });

export const GalleryPhoto = sequelize.define('GalleryPhoto', {
  imageUrl: { type: STRING(500), allowNull: false },
  caption: { type: STRING(160), allowNull: true },
  category: { type: STRING(40), allowNull: true }, // optional group, shown as a filter on the gallery page
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
  sortOrder: { type: INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'gallery_photos' });

// Job openings shown on the Careers page. Managed by staff in Admin › Careers; applications arrive as "career" enquiries.
export const JobOpening = sequelize.define('JobOpening', {
  title: { type: STRING(120), allowNull: false },
  employmentType: { type: STRING(40), allowNull: true }, // e.g. Full-time, Part-time
  location: { type: STRING(120), allowNull: true },
  description: { type: TEXT, allowNull: true },
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
  sortOrder: { type: INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'job_openings' });

// Shops that stock WEWO products, shown on the "Where to buy" map. Added by staff only.
export const Shop = sequelize.define('Shop', {
  name: { type: STRING(120), allowNull: false },
  address: { type: STRING(300), allowNull: false },
  area: { type: STRING(80), allowNull: true }, // town or locality, used for search and grouping
  pincode: { type: STRING(6), allowNull: true },
  phone: { type: STRING(20), allowNull: true },
  hours: { type: STRING(120), allowNull: true },
  lat: { type: DOUBLE, allowNull: false },
  lng: { type: DOUBLE, allowNull: false },
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
  sortOrder: { type: INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'shops' });

// ---------- Online orders (pay on delivery): REMOVED from the website on 9 Dec 2026 ----------
// The models stay so existing order records are kept in the database untouched; nothing uses them now.
// New table names: the old shop's `orders` tables (before 8 Dec 2026) are still in some databases, untouched.
export const ORDER_STATUSES = ['placed', 'confirmed', 'preparing', 'out_for_delivery', 'ready_for_pickup', 'delivered', 'cancelled'];

export const Order = sequelize.define('Order', {
  orderNumber: { type: STRING(24), allowNull: false, unique: true },
  status: { type: ENUM(...ORDER_STATUSES), allowNull: false, defaultValue: 'placed' },
  fulfilment: { type: ENUM('delivery', 'pickup'), allowNull: false, defaultValue: 'delivery' },
  name: { type: STRING(120), allowNull: false },
  phone: { type: STRING(20), allowNull: false },
  email: { type: STRING(160), allowNull: true },
  addressLine: { type: STRING(300), allowNull: true },
  town: { type: STRING(120), allowNull: true },
  pincode: { type: STRING(10), allowNull: true },
  landmark: { type: STRING(160), allowNull: true },
  destLat: { type: DOUBLE, allowNull: true }, // optional pin the customer dropped at checkout
  destLng: { type: DOUBLE, allowNull: true },
  preferredTime: { type: STRING(80), allowNull: true },
  note: { type: TEXT, allowNull: true },
  subtotal: { type: DECIMAL(10, 2), allowNull: true }, // priced lines only
  hasUnpriced: { type: BOOLEAN, allowNull: false, defaultValue: false },
  deliveryCharge: { type: DECIMAL(10, 2), allowNull: true }, // set by staff when confirming, if any
  paid: { type: BOOLEAN, allowNull: false, defaultValue: false },
  staffNote: { type: TEXT, allowNull: true },
  // Live location of the delivery person, sent from their phone while the order is out for delivery.
  riderName: { type: STRING(120), allowNull: true },
  riderLat: { type: DOUBLE, allowNull: true },
  riderLng: { type: DOUBLE, allowNull: true },
  riderAccuracy: { type: INTEGER, allowNull: true },
  riderAt: { type: DATE, allowNull: true },
}, { tableName: 'customer_orders' });

export const OrderItem = sequelize.define('OrderItem', {
  productName: { type: STRING(120), allowNull: false },
  variantName: { type: STRING(120), allowNull: false },
  productSlug: { type: STRING(140), allowNull: true },
  image: { type: STRING(500), allowNull: true },
  quantity: { type: INTEGER, allowNull: false },
  unitPrice: { type: DECIMAL(10, 2), allowNull: true }, // price when ordered (null = confirmed on call)
  lineTotal: { type: DECIMAL(10, 2), allowNull: true },
}, { tableName: 'customer_order_items' });

export const OrderEvent = sequelize.define('OrderEvent', {
  status: { type: STRING(30), allowNull: false },
  note: { type: STRING(300), allowNull: true }, // shown to the customer on the tracking page
}, { tableName: 'customer_order_events', updatedAt: false });

export const AuditLog = sequelize.define('AuditLog', {
  action: { type: STRING(80), allowNull: false },
  entity: { type: STRING(40), allowNull: false },
  entityId: { type: STRING(40), allowNull: true },
  details: { type: JSONT, allowNull: true },
}, { tableName: 'audit_logs', updatedAt: false });

// Associations
Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

Product.hasMany(ProductVariant, { foreignKey: 'productId', as: 'variants', onDelete: 'CASCADE' });
ProductVariant.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

Enquiry.belongsTo(Product, { foreignKey: { name: 'productId', allowNull: true }, as: 'product', constraints: false });

AuditLog.belongsTo(User, { foreignKey: 'actorId', as: 'actor' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });
OrderItem.belongsTo(ProductVariant, { foreignKey: { name: 'variantId', allowNull: true }, constraints: false });
Order.belongsTo(User, { foreignKey: { name: 'userId', allowNull: true }, as: 'user', constraints: false }); // set when a signed-in customer orders
Order.hasMany(OrderEvent, { foreignKey: 'orderId', as: 'events', onDelete: 'CASCADE' });

export { sequelize };
