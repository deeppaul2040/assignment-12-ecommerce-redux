const STORAGE_KEYS = {
  CART: 'novacart_rtk_cart_v1',
  AUTH: 'novacart_rtk_auth_v1',
  ORDERS: 'novacart_rtk_orders_v1',
  PREFS: 'novacart_rtk_prefs_v1',
};

export function loadPersistedState(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function savePersistedState(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export { STORAGE_KEYS };
