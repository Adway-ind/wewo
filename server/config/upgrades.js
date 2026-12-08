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
  if (!String(cols.type?.type || '').includes("'wholesale'")) {
    await qi.changeColumn('enquiries', 'type', { type: DataTypes.ENUM('contact', 'product', 'wholesale', 'distributor'), allowNull: false });
  }
}
