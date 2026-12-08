import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import { STORAGE_TYPES } from '../utils/constants.js';

const { STRING, TEXT, INTEGER, BOOLEAN, DATE, ENUM, JSON: JSONT } = DataTypes;

export const User = sequelize.define('User', {
  name: { type: STRING(120), allowNull: false },
  email: { type: STRING(160), allowNull: false, unique: true },
  phone: { type: STRING(20), allowNull: true },
  passwordHash: { type: STRING(100), allowNull: false },
  role: { type: ENUM('customer', 'staff', 'admin'), allowNull: false, defaultValue: 'customer' },
  // Wholesale access is granted only by an admin approving an application.
  wholesaleStatus: { type: ENUM('none', 'pending', 'approved', 'rejected', 'info_requested'), allowNull: false, defaultValue: 'none' },
  businessName: { type: STRING(160), allowNull: true },
  gstin: { type: STRING(20), allowNull: true },
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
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
  shelfLife: { type: STRING(160), allowNull: true },
  fssaiInfo: { type: STRING(200), allowNull: true },
  storageType: { type: ENUM(...STORAGE_TYPES), allowNull: false, defaultValue: 'unknown' },
  courierAllowed: { type: BOOLEAN, allowNull: false, defaultValue: false },
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
  isFeatured: { type: BOOLEAN, allowNull: false, defaultValue: false },
  sortOrder: { type: INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'products' });

// Pack options shown on the product page (information only: this site does not sell online).
export const ProductVariant = sequelize.define('ProductVariant', {
  name: { type: STRING(120), allowNull: false },
  sku: { type: STRING(40), allowNull: true, unique: true },
  packSize: { type: STRING(60), allowNull: true },
  unit: { type: STRING(20), allowNull: true },
  netWeight: { type: STRING(40), allowNull: true },
  piecesPerPack: { type: INTEGER, allowNull: true },
  isActive: { type: BOOLEAN, allowNull: false, defaultValue: true },
  sortOrder: { type: INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'product_variants' });

export const ENQUIRY_TYPES = ['contact', 'product', 'wholesale', 'distributor'];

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

export { sequelize };
