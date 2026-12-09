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
  // Key name kept from the old online-ordering feature; now holds only WEWO's map pin (Contact page map).
  ordering: {
    shopLat: '',
    shopLng: '',
  },
};

const PUBLIC_KEYS = ['business', 'announcement', 'ordering'];

export async function getSettings() {
  const rows = await Setting.findAll();
  const out = structuredClone(DEFAULT_SETTINGS);
  for (const r of rows) if (r.key in out && r.value) out[r.key] = { ...out[r.key], ...r.value };
  return out;
}

export async function getPublicSettings() {
  const all = await getSettings();
  // Old ordering options may still be stored: publish only the map pin.
  all.ordering = { shopLat: all.ordering.shopLat || '', shopLng: all.ordering.shopLng || '' };
  return Object.fromEntries(PUBLIC_KEYS.map((k) => [k, all[k]]));
}

export async function saveSetting(key, value) {
  if (!(key in DEFAULT_SETTINGS)) throw new Error(`Unknown setting ${key}`);
  await Setting.upsert({ key, value });
}
