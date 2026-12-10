import { savePersistedState, STORAGE_KEYS } from '../../utils/storage';

const MAX_LOG_ENTRIES = 60;
const actionLogBuffer = [];
const logSubscribers = new Set();

export function getActionLogs() {
  return actionLogBuffer;
}

export function clearActionLogs() {
  actionLogBuffer.length = 0;
  logSubscribers.forEach((cb) => cb([...actionLogBuffer]));
}

export function subscribeActionLogs(callback) {
  logSubscribers.add(callback);
  callback([...actionLogBuffer]);
  return () => logSubscribers.delete(callback);
}

/**
 * Custom Redux Toolkit middleware that:
 * 1. Measures reducer execution duration and logs action analytics.
 * 2. Streams structured telemetry to the in-app Redux Action Inspector.
 */
export const analyticsMiddleware = () => (next) => (action) => {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const result = next(action);
  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const durationMs = Number((end - start).toFixed(2));

  const status = action.type.endsWith('/pending')
    ? 'pending'
    : action.type.endsWith('/fulfilled')
      ? 'fulfilled'
      : action.type.endsWith('/rejected')
        ? 'rejected'
        : 'sync';

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: action.type,
    status,
    durationMs,
    timestamp: new Date().toLocaleTimeString(),
    payloadPreview: summarizePayload(action.payload, action.error),
  };

  actionLogBuffer.unshift(entry);
  if (actionLogBuffer.length > MAX_LOG_ENTRIES) {
    actionLogBuffer.pop();
  }
  logSubscribers.forEach((cb) => cb([...actionLogBuffer]));

  if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
    // eslint-disable-next-line no-console
    console.debug(`[RTK Analytics] ${action.type} (${durationMs}ms)`, action.payload ?? '');
  }

  return result;
};

function summarizePayload(payload, error) {
  if (error?.message) return `Error: ${error.message}`;
  if (payload === undefined) return '—';
  if (Array.isArray(payload)) return `Array(${payload.length})`;
  if (typeof payload === 'object' && payload !== null) {
    const keys = Object.keys(payload);
    return keys.length ? `{ ${keys.slice(0, 4).join(', ')}${keys.length > 4 ? ', …' : ''} }` : '{}';
  }
  return String(payload).slice(0, 50);
}

/**
 * Custom persistence middleware syncing cart, auth, orders, and preferences to localStorage.
 */
export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  const state = store.getState();

  if (action.type.startsWith('cart/') || action.type.startsWith('orders/')) {
    savePersistedState(STORAGE_KEYS.CART, {
      items: state.cart.items,
      promoCode: state.cart.promoCode,
      shippingMethod: state.cart.shippingMethod,
    });
  }

  if (action.type.startsWith('auth/')) {
    savePersistedState(STORAGE_KEYS.AUTH, {
      user: state.auth.user,
      isAuthenticated: state.auth.isAuthenticated,
    });
  }

  if (action.type.startsWith('orders/')) {
    savePersistedState(STORAGE_KEYS.ORDERS, state.orders.list);
  }

  if (action.type.startsWith('products/set')) {
    savePersistedState(STORAGE_KEYS.PREFS, {
      sortBy: state.products.sortBy,
      viewMode: state.products.viewMode,
      selectedCategory: state.products.selectedCategory,
    });
  }

  return result;
};
