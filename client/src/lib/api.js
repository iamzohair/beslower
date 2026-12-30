// localhost is a fallback for development only, never for the deployed site
const BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '')).replace(/\/+$/, '');

export async function api(path, { method = 'GET', body, token, signal } = {}) {
  if (!BASE) throw new Error('VITE_API_URL is not set for this build.');
  const form = body instanceof FormData;
  const response = await fetch(`${BASE}/api${path}`, {
    method,
    signal,
    headers: {
      ...(body && !form && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && (form ? body : JSON.stringify(body)),
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || 'Request failed.'), { status: response.status });
  return data;
}

export const CATEGORIES = ['Pack', 'Rifle', 'Sniper', 'Knife', 'Pistol', 'SMG', 'Other'];
export const TAGS = ['Custom', 'Pack', 'New', 'Favorite'];
export const PACK = ['v_ak47', 'v_awp', 'v_deagle', 'v_knife', 'v_m4a1'];

export function getSkin(skin, onCounted) {
  window.open(skin.download_url, '_blank', 'noopener,noreferrer');
  api(`/skins/${skin.id}/download`, { method: 'POST' }).then(({ downloads_count }) => onCounted(skin.id, downloads_count)).catch(() => {});
}
