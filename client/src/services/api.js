import axios from 'axios';

/*
 * Where the API lives.
 * - Development: empty, so calls go to /api on the same address and Vite passes them to the local server.
 * - Live: VITE_API_URL in client/.env.production, e.g. https://wewo-api.adwaycreations.com
 */
export const API_ORIGIN = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

/** Full address of something on the API server, e.g. apiUrl('/api/admin/enquiries/3/cv'). */
export const apiUrl = (path) => API_ORIGIN + path;

export const api = axios.create({ baseURL: `${API_ORIGIN}/api`, withCredentials: true });

// Photos are saved as "/uploads/...". When the API is on its own domain, point those at it on the way in,
// and turn them back into "/uploads/..." on the way out, so the database never stores the domain.
if (API_ORIGIN) {
  const walk = (value, fix) => {
    if (typeof value === 'string') return fix(value);
    if (Array.isArray(value)) return value.map((v) => walk(v, fix));
    if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, fix)]));
    }
    return value;
  };
  const toAbsolute = (s) => (s.startsWith('/uploads/') ? API_ORIGIN + s : s);
  const toRelative = (s) => (s.startsWith(`${API_ORIGIN}/uploads/`) ? s.slice(API_ORIGIN.length) : s);
  api.interceptors.response.use((res) => { res.data = walk(res.data, toAbsolute); return res; });
  api.interceptors.request.use((config) => { if (config.data) config.data = walk(config.data, toRelative); return config; });
}

export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.error || (err?.request && !err?.response ? 'Cannot reach the server. Check your connection.' : fallback);
}
