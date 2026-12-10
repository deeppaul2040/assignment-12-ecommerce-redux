# Assignment 12: E-Commerce Application (Redux Toolkit)

## Objective
Build a production-grade, responsive E-Commerce web application powered by **Redux Toolkit** featuring normalized entity caching, async API fetching, memoized cart & catalog selectors, custom analytics/persistence middleware, simulated authentication with protected routes, checkout workflow, order history, and automated unit/integration tests.

## Redux Toolkit Concepts Implemented
- **`configureStore()`**: Centralized store combining `products`, `cart`, `auth`, and `orders` slices.
- **`createSlice()`**: State management for catalog filters, shopping cart, simulated authentication, and orders.
- **`createEntityAdapter()`**: Normalized product entities (`ids` / `entities`) via `productsAdapter`.
- **`createAsyncThunk()` & `extraReducers`**: Async fetching from Fake Store API (`https://fakestoreapi.com/products`), simulated async login, and async order placement handling `pending`, `fulfilled`, and `rejected` states.
- **Memoized Selectors (`createSelector`)**: Derived filtered/sorted product lists and itemized cart calculations (subtotal, VIP tiered discount, promo code discount, shipping, tax, final total).
- **Custom Middleware**: `analyticsMiddleware` (action timing & live in-app RTK Middleware Inspector) and `persistenceMiddleware` (`localStorage` sync across refreshes).
- **Testing**: Vitest suite covering reducers, entity adapter, memoized selectors, async thunks, and middleware.

## Features
- Live Fake Store API integration with skeleton loading states, error simulation/recovery, and offline fallback catalog.
- Category filtering, search, multi-criteria sorting, price range slider, minimum rating filter, and Grid/List view toggle.
- Product detail page with quantity picker and related items.
- Slide-over cart drawer with promo codes (`SAVE10`, `WELCOME20`, `FREESHIP`), shipping options, and `localStorage` persistence.
- Simulated authentication (`One-Click Demo Sign In` + custom login) protecting `/checkout`, `/orders`, and `/profile`.
- Full checkout workflow, order confirmation receipt, and persisted order history with reorder/status actions.

## Running Locally
```bash
npm install
npm run dev
npm test
npm run build
```
