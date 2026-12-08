import { Sequelize } from 'sequelize';
import { env } from './env.js';

export const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: 'mysql',
  logging: false,
  timezone: env.db.timezone,
  define: { underscored: true },
  // MySQL 8 logins need the server's public key on first connect. Safe on this machine only;
  // a remote production database should use SSL instead.
  dialectOptions: ['localhost', '127.0.0.1', '::1'].includes(env.db.host) ? { allowPublicKeyRetrieval: true } : {},
  pool: { max: 10, min: 0, idle: 10000 },
});

/** Connects, creates any missing tables and applies small in-place upgrades. */
export async function connectDatabase() {
  await sequelize.authenticate();
  await sequelize.sync();
  const { upgradeDatabase } = await import('./upgrades.js');
  await upgradeDatabase(sequelize);
}
