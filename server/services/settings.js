import { Setting } from '../models/index.js';

// Defaults until WEWO confirms the real values in Admin > Settings.
export const DEFAULT_SETTINGS = {
  business: {
    name: 'WEWO Foods (Wheat Wonder Foods)',
    phone: '89216 26801',
    email: 'wheatwonderfoods@gmail.com',
    address: 'Door No: 30/12 D, 12 E, Kattappana, Idukki, Kerala 685515',
    hours: '',
  },
  announcement: { enabled: true, text: 'Wholesale and distributor enquiries welcome across Idukki.' },
};

const PUBLIC_KEYS = ['business', 'announcement'];

export async function getSettings() {
  const rows = await Setting.findAll();
  const out = structuredClone(DEFAULT_SETTINGS);
  for (const r of rows) if (r.key in out && r.value) out[r.key] = { ...out[r.key], ...r.value };
  return out;
}

export async function getPublicSettings() {
  const all = await getSettings();
  return Object.fromEntries(PUBLIC_KEYS.map((k) => [k, all[k]]));
}

export async function saveSetting(key, value) {
  if (!(key in DEFAULT_SETTINGS)) throw new Error(`Unknown setting ${key}`);
  await Setting.upsert({ key, value });
}
