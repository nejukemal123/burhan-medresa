import { API_URL } from './config';
import { getAuth } from './utils/offlineSync';

export { API_URL };

export async function api(path, options = {}) {
  const auth = getAuth();
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  if (auth?.token) headers.Authorization = `Bearer ${auth.token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const QIRAAT_LEVELS = ['Jemari', 'Qaida', 'Nezer', 'Hifz', 'Tejwid', 'Muraja'];
export const FILE_BASE = API_URL || '';
