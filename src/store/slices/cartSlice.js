import { createSelector, createSlice } from '@reduxjs/toolkit';
import { PROMO_CODES } from '../../data/fallbackProducts';
import { loadPersistedState, STORAGE_KEYS } from '../../utils/storage';

const persistedCart = loadPersistedState(STORAGE_KEYS.CART, {
  items: [],
  promoCode: null,
  shippingMethod: 'standard',
});

const initialState = {
  items: Array.isArray(persistedCart.items) ? persistedCart.items : [],
  promoCode: persistedCart.promoCode || null,
  promoError: null,
  shippingMethod: persistedCart.shippingMethod || 'standard',
  isDrawerOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload?.product
        ? action.payload
        : { product: action.payload, quantity: 1 };
      const qtyToAdd = Math.max(1, Number(quantity) || 1);
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += qtyToAdd;
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          price: Number(product.price),
          image: product.image,
          category: product.category,
          quantity: qtyToAdd,
        });
      }
    },
    removeFromCart(state, action) {
      const id = action.payload;
      state.items = state.items.filter((item) => item.id !== id);
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      const qty = Number(quantity);
      if (qty <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
        return;
      }
      const existing = state.items.find((item) => item.id === id);
      if (existing) {
        existing.quantity = Math.min(99, qty);
      }
    },
    incrementQuantity(state, action) {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing && existing.quantity < 99) {
        existing.quantity += 1;
      }
    },
    decrementQuantity(state, action) {
      const id = action.payload;
      const existing = state.items.find((item) => item.id === id);
      if (!existing) return;
      if (existing.quantity <= 1) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        existing.quantity -= 1;
      }
    },
    applyPromoCode(state, action) {
      const code = String(action.payload || '').trim().toUpperCase();
      if (!code) {
        state.promoError = 'Please enter a promo code.';
        return;
      }
      const promo = PROMO_CODES[code];
      if (!promo) {
        state.promoError = `Invalid code "${code}". Try SAVE10, WELCOME20, or FREESHIP.`;
        return;
      }
      const subtotal = state.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      if (subtotal < promo.minSubtotal) {
        state.promoError = `${code} requires a minimum subtotal of $${promo.minSubtotal}.`;
        return;
      }
      state.promoCode = code;
      state.promoError = null;
    },
    removePromoCode(state) {
      state.promoCode = null;
      state.promoError = null;
    },
    setShippingMethod(state, action) {
      state.shippingMethod = action.payload === 'express' ? 'express' : 'standard';
    },
    openCartDrawer(state) {
      state.isDrawerOpen = true;
    },
    closeCartDrawer(state) {
      state.isDrawerOpen = false;
    },
    toggleCartDrawer(state) {
      state.isDrawerOpen = !state.isDrawerOpen;
    },
    clearCart(state) {
      state.items = [];
      state.promoCode = null;
      state.promoError = null;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  applyPromoCode,
  removePromoCode,
  setShippingMethod,
  openCartDrawer,
  closeCartDrawer,
  toggleCartDrawer,
  clearCart,
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;

// Selectors
const selectCartState = (state) => state.cart;

export const selectCartItems = createSelector([selectCartState], (cart) => cart.items);
export const selectIsCartDrawerOpen = createSelector(
  [selectCartState],
  (cart) => cart.isDrawerOpen
);

export const selectCartTotalCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartTotals = createSelector(
  [selectCartItems, selectCartState],
  (items, { promoCode, shippingMethod }) => {
    const rawSubtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const subtotal = Number(rawSubtotal.toFixed(2));

    // Automatic tiered discount: 5% off orders >= $150
    const autoDiscount =
      subtotal >= 150 ? Number((subtotal * 0.05).toFixed(2)) : 0;

    // Promo code discount
    let promoDiscount = 0;
    let appliedPromoLabel = null;
    const promo = promoCode ? PROMO_CODES[promoCode] : null;
    if (promo && subtotal >= promo.minSubtotal) {
      appliedPromoLabel = promo.label;
      if (promo.type === 'percent') {
        promoDiscount = Number(((subtotal * promo.value) / 100).toFixed(2));
      }
    }

    const totalDiscount = Number(
      Math.min(subtotal, autoDiscount + promoDiscount).toFixed(2)
    );
    const discountedSubtotal = Math.max(0, subtotal - totalDiscount);

    // Shipping calculation: Free standard shipping over $100 or with FREESHIP
    const baseShipping =
      items.length === 0 ? 0 : shippingMethod === 'express' ? 14.99 : 6.99;
    const isFreeShipping =
      items.length === 0 ||
      promo?.type === 'shipping' ||
      (shippingMethod === 'standard' && discountedSubtotal >= 100);
    const shippingCost = isFreeShipping ? 0 : baseShipping;

    // 8% estimated tax on discounted subtotal
    const taxRate = 0.08;
    const tax = Number((discountedSubtotal * taxRate).toFixed(2));
    const finalTotal = Number((discountedSubtotal + shippingCost + tax).toFixed(2));
    const freeShippingThresholdRemaining = Math.max(
      0,
      Number((100 - discountedSubtotal).toFixed(2))
    );

    return {
      subtotal,
      autoDiscount,
      promoDiscount,
      totalDiscount,
      discountedSubtotal: Number(discountedSubtotal.toFixed(2)),
      shippingCost,
      tax,
      finalTotal,
      appliedPromoLabel,
      freeShippingThresholdRemaining,
    };
  }
);
