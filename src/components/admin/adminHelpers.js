import api from '../../api/axiosClient';

// Small helpers for the admin pages (no components here).

// ====== LARAVEL ERROR HELPERS ======
export function apiError(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (data?.errors) return Object.values(data.errors).flat().join(' ');
  return data?.message || fallback;
}

// { field: 'first message' } from a 422 response
export function fieldErrors(err) {
  const errors = err?.response?.data?.errors || {};
  return Object.fromEntries(Object.entries(errors).map(([key, msgs]) => [key, msgs[0]]));
}

// ====== IMAGES ======
// Backend origin (http://localhost:8000) so "/storage/..." paths can be previewed
const ORIGIN = (() => {
  try { return new URL(api.defaults.baseURL).origin; } catch { return ''; }
})();

// Uploaded files ("/storage/...") live on the backend; seeder files ("/images/...")
// live in the frontend's public/ folder, so they must NOT get the backend origin.
export const toImageUrl = (path) => {
  if (!path) return null;
  if (/^https?:/.test(path)) return path;
  return path.startsWith('/storage/') ? `${ORIGIN}${path}` : path;
};
