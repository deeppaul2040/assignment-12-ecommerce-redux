import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FALLBACK_PRODUCTS } from '../data/fallbackProducts';
import { createAppStore } from '../store';
import { clearActionLogs, getActionLogs } from '../store/middleware/analyticsMiddleware';
import { loginUser, logoutUser } from '../store/slices/authSlice';
import {
  addToCart,
  applyPromoCode,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  selectCartTotalCount,
  selectCartTotals,
} from '../store/slices/cartSlice';
import { placeOrder, selectAllOrders } from '../store/slices/ordersSlice';
import {
  fetchProducts,
  loadFallbackCatalog,
  selectAllProducts,
  selectFilteredProducts,
  selectProductById,
  setMaxPrice,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
} from '../store/slices/productsSlice';

describe('Assignment 12 Redux Toolkit Store', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearActionLogs();
    vi.restoreAllMocks();
  });

  it('normalizes products with createEntityAdapter and filters/sorts via memoized selectors', () => {
    const store = createAppStore();
    store.dispatch(loadFallbackCatalog());

    const all = selectAllProducts(store.getState());
    expect(all.length).toBe(FALLBACK_PRODUCTS.length);

    const single = selectProductById(store.getState(), 1);
    expect(single?.title).toContain('Fjallraven');

    store.dispatch(setSelectedCategory('electronics'));
    store.dispatch(setSortBy('price-asc'));
    const electronics = selectFilteredProducts(store.getState());
    expect(electronics.every((p) => p.category === 'electronics')).toBe(true);
    expect(electronics[0].price).toBeLessThanOrEqual(electronics[electronics.length - 1].price);

    store.dispatch(setSearchQuery('Samsung'));
    store.dispatch(setMaxPrice(1000));
    const samsung = selectFilteredProducts(store.getState());
    expect(samsung).toHaveLength(1);
    expect(samsung[0].id).toBe(14);
  });

  it('handles fetchProducts async thunk fulfilled and rejected states', async () => {
    const store = createAppStore();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => FALLBACK_PRODUCTS.slice(0, 3),
      })
    );

    await store.dispatch(fetchProducts());
    expect(store.getState().products.status).toBe('succeeded');
    expect(selectAllProducts(store.getState())).toHaveLength(3);

    await store.dispatch(fetchProducts({ simulateError: true }));
    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toContain('Simulated Fake Store API failure');
  });

  it('calculates cart subtotal, VIP & promo discounts, shipping, and tax accurately', () => {
    const store = createAppStore();
    const laptopBag = FALLBACK_PRODUCTS[0]; // $109.95
    const ssd = FALLBACK_PRODUCTS[6]; // $109.00

    store.dispatch(addToCart({ product: laptopBag, quantity: 1 }));
    store.dispatch(addToCart({ product: ssd, quantity: 1 }));
    store.dispatch(incrementQuantity(ssd.id));

    expect(selectCartTotalCount(store.getState())).toBe(3);

    store.dispatch(applyPromoCode('SAVE10'));
    const totals = selectCartTotals(store.getState());

    expect(totals.subtotal).toBeCloseTo(327.95, 2);
    expect(totals.autoDiscount).toBeGreaterThan(0); // VIP 5% >= $150
    expect(totals.promoDiscount).toBeGreaterThan(0); // SAVE10
    expect(totals.shippingCost).toBe(0); // Free standard shipping >= $100
    expect(totals.tax).toBeGreaterThan(0);
    expect(totals.finalTotal).toBeCloseTo(
      totals.discountedSubtotal + totals.shippingCost + totals.tax,
      2
    );

    store.dispatch(decrementQuantity(laptopBag.id));
    expect(selectCartTotalCount(store.getState())).toBe(2);

    store.dispatch(removeFromCart(ssd.id));
    expect(selectCartTotalCount(store.getState())).toBe(0);
  });

  it('handles async login, protected checkout order placement, and logs actions via custom middleware', async () => {
    const store = createAppStore();

    await store.dispatch(
      loginUser({
        email: 'deep.paul@technoindia.edu',
        password: 'password123',
        name: 'Deep Paul',
      })
    );

    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user.name).toBe('Deep Paul');

    store.dispatch(addToCart({ product: FALLBACK_PRODUCTS[1], quantity: 2 }));
    const totals = selectCartTotals(store.getState());

    const orderAction = await store.dispatch(
      placeOrder({
        shipping: {
          fullName: 'Deep Paul',
          address: 'Sector V',
          city: 'Kolkata',
          zip: '700091',
          method: 'standard',
        },
        paymentMethod: 'Card ending in 4242',
        items: store.getState().cart.items,
        totals,
        userEmail: store.getState().auth.user.email,
      })
    );

    expect(placeOrder.fulfilled.match(orderAction)).toBe(true);
    expect(selectAllOrders(store.getState())).toHaveLength(1);
    expect(selectCartTotalCount(store.getState())).toBe(0); // Cart cleared on order

    const logs = getActionLogs();
    expect(logs.some((l) => l.type === 'orders/placeOrder/fulfilled')).toBe(true);

    store.dispatch(logoutUser());
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });
});
