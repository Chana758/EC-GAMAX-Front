/**
 * Thin wrapper around localStorage, matching the pattern already used
 * in authSlice.js and Login/Register (JSON.parse/stringify + try/catch).
 */
export const storage = {
  get(key, fallback = null) {
    // fallback = []
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key) {
    localStorage.removeItem(key);
  },
};