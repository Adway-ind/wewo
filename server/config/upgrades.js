import { DataTypes } from 'sequelize';

/**
 * Brings tables made by older versions of the site up to date. Each step checks first, so this is safe to run on every start.
 * 2026-12-08: the site became a company website (no online orders). Enquiries gained product and quantity fields
 * and a "wholesale" type. Old shop tables (orders, payments, ...) are left in the database untouched.
 */
export async function upgradeDatabase(sequelize) {
  const qi = sequelize.getQueryInterface();
  const cols = await qi.describeTable('enquiries');
  if (!cols.product_id) await qi.addColumn('enquiries', 'product_id', { type: DataTypes.INTEGER, allowNull: true });
  if (!cols.product_name) await qi.addColumn('enquiries', 'product_name', { type: DataTypes.STRING(120), allowNull: true });
  if (!cols.quantity) await qi.addColumn('enquiries', 'quantity', { type: DataTypes.STRING(120), allowNull: true });
  // 2026-12-16: an optional CV with Careers applications.
  if (!cols.cv_file) await qi.addColumn('enquiries', 'cv_file', { type: DataTypes.STRING(80), allowNull: true });
  if (!cols.cv_name) await qi.addColumn('enquiries', 'cv_name', { type: DataTypes.STRING(160), allowNull: true });
  // 2026-12-16: job applications from the Careers page arrive as a "career" enquiry.
  if (!String(cols.type?.type || '').includes("'career'")) {
    await qi.changeColumn('enquiries', 'type', { type: DataTypes.ENUM('contact', 'product', 'wholesale', 'distributor', 'career'), allowNull: false });
  }
  // 2026-12-17: "How to cook" video and steps (English, Hindi, Malayalam) on product pages.
  const productCols = await qi.describeTable('products');
  if (!productCols.youtube_id) await qi.addColumn('products', 'youtube_id', { type: DataTypes.STRING(20), allowNull: true });
  if (!productCols.cooking_steps) await qi.addColumn('products', 'cooking_steps', { type: DataTypes.JSON, allowNull: true });
  // 2026-12-09: online orders came back (pay on delivery). Packs need a price column (old shop DBs already have it).
  const packCols = await qi.describeTable('product_variants');
  if (!packCols.retail_price) await qi.addColumn('product_variants', 'retail_price', { type: DataTypes.DECIMAL(10, 2), allowNull: true });
  // An early build of the order tables had a required track_token_hash column (tracking tokens are now derived, not stored).
  const orderCols = await qi.describeTable('customer_orders');
  if (orderCols.track_token_hash) await qi.removeColumn('customer_orders', 'track_token_hash');
  // 2026-12-17: sign-in sessions can be cancelled (security review).
  const userCols0 = await qi.describeTable('users');
  if (!userCols0.token_version) await qi.addColumn('users', 'token_version', { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 });
  // 2026-12-09: customer accounts. Customers sign in with their phone, so email may be empty; orders remember the account.
  const userCols = await qi.describeTable('users');
  if (userCols.email && !userCols.email.allowNull) await sequelize.query('ALTER TABLE users MODIFY email VARCHAR(160) NULL');
  if (!orderCols.user_id) await qi.addColumn('customer_orders', 'user_id', { type: DataTypes.INTEGER, allowNull: true });
}
