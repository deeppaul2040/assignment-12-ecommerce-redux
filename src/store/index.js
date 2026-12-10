import { configureStore } from '@reduxjs/toolkit';
import {
  analyticsMiddleware,
  persistenceMiddleware,
} from './middleware/analyticsMiddleware';
import { authReducer } from './slices/authSlice';
import { cartReducer } from './slices/cartSlice';
import { ordersReducer } from './slices/ordersSlice';
import { productsReducer } from './slices/productsSlice';

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
      auth: authReducer,
      orders: ordersReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(analyticsMiddleware, persistenceMiddleware),
  });
}

export const store = createAppStore();
