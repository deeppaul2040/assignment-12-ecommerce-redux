import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { loadPersistedState, STORAGE_KEYS } from '../../utils/storage';
import { clearCart } from './cartSlice';

const persistedOrders = loadPersistedState(STORAGE_KEYS.ORDERS, []);

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async ({ shipping, paymentMethod, items, totals, userEmail }, { dispatch, rejectWithValue }) => {
    await new Promise((r) => setTimeout(r, 700));

    if (!items || items.length === 0) {
      return rejectWithValue('Cannot place an order with an empty cart.');
    }
    if (!shipping?.fullName || !shipping?.address || !shipping?.city || !shipping?.zip) {
      return rejectWithValue('Please complete all required shipping address fields.');
    }

    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const etaDays = shipping.method === 'express' ? 2 : 5;
    const estimatedDelivery = new Date(
      now.getTime() + etaDays * 24 * 60 * 60 * 1000
    ).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    const newOrder = {
      id: orderId,
      createdAt: now.toISOString(),
      estimatedDelivery,
      status: 'Confirmed',
      userEmail: userEmail || 'guest@novacart.dev',
      shipping,
      paymentMethod,
      items: items.map((item) => ({ ...item })),
      totals: { ...totals },
    };

    // Clear cart upon successful order placement
    dispatch(clearCart());
    return newOrder;
  }
);

const initialState = {
  list: Array.isArray(persistedOrders) ? persistedOrders : [],
  status: 'idle',
  error: null,
  lastOrderId: null,
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    cancelOrder(state, action) {
      const order = state.list.find((o) => o.id === action.payload);
      if (order && order.status === 'Confirmed') {
        order.status = 'Cancelled';
      }
    },
    advanceOrderStatus(state, action) {
      const order = state.list.find((o) => o.id === action.payload);
      if (!order) return;
      if (order.status === 'Confirmed') order.status = 'Shipped';
      else if (order.status === 'Shipped') order.status = 'Delivered';
    },
    resetOrderStatus(state) {
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list.unshift(action.payload);
        state.lastOrderId = action.payload.id;
        state.error = null;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Order submission failed';
      });
  },
});

export const { cancelOrder, advanceOrderStatus, resetOrderStatus } = ordersSlice.actions;
export const ordersReducer = ordersSlice.reducer;

export const selectAllOrders = (state) => state.orders.list;
export const selectOrderStatus = (state) => state.orders.status;
export const selectOrderError = (state) => state.orders.error;

export const selectOrderById = (orderId) =>
  createSelector([selectAllOrders], (orders) =>
    orders.find((order) => order.id === orderId)
  );

export const selectOrderStats = createSelector([selectAllOrders], (orders) => {
  const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalSpent = activeOrders.reduce(
    (sum, o) => sum + (o.totals?.finalTotal || 0),
    0
  );
  return {
    totalOrders: orders.length,
    activeCount: activeOrders.length,
    totalSpent: Number(totalSpent.toFixed(2)),
  };
});
