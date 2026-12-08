import axios from 'axios';

export const api = axios.create({ baseURL: '/api', withCredentials: true });

export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.error || (err?.request && !err?.response ? 'Cannot reach the server. Check your connection.' : fallback);
}
