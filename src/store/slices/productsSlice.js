import {
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
  createSlice,
} from '@reduxjs/toolkit';
import { FALLBACK_PRODUCTS } from '../../data/fallbackProducts';
import { loadPersistedState, STORAGE_KEYS } from '../../utils/storage';

export const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id,
});

const persistedPrefs = loadPersistedState(STORAGE_KEYS.PREFS, {});

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ simulateError = false, useFallbackOnly = false } = {}, { rejectWithValue }) => {
    if (simulateError) {
      await new Promise((r) => setTimeout(r, 450));
      return rejectWithValue('Simulated Fake Store API failure (503 Service Unavailable).');
    }

    if (useFallbackOnly) {
      await new Promise((r) => setTimeout(r, 300));
      return { items: FALLBACK_PRODUCTS, source: 'fallback' };
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);
      const res = await fetch('https://fakestoreapi.com/products', {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Failed to fetch products`);
      }

      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Empty product payload received from Fake Store API');
      }
      return { items: data, source: 'api' };
    } catch (err) {
      return rejectWithValue(
        err?.name === 'AbortError'
          ? 'Fake Store API request timed out. Please retry or load offline backup.'
          : err?.message || 'Unable to connect to Fake Store API.'
      );
    }
  }
);

const initialState = productsAdapter.getInitialState({
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  source: null,
  lastFetchedAt: null,
  searchQuery: '',
  selectedCategory: persistedPrefs.selectedCategory || 'all',
  sortBy: persistedPrefs.sortBy || 'featured',
  maxPrice: 1000,
  minRating: 0,
  viewMode: persistedPrefs.viewMode || 'grid',
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setSelectedCategory(state, action) {
      state.selectedCategory = action.payload;
    },
    setSortBy(state, action) {
      state.sortBy = action.payload;
    },
    setMaxPrice(state, action) {
      state.maxPrice = Number(action.payload);
    },
    setMinRating(state, action) {
      state.minRating = Number(action.payload);
    },
    setViewMode(state, action) {
      state.viewMode = action.payload;
    },
    resetFilters(state) {
      state.searchQuery = '';
      state.selectedCategory = 'all';
      state.sortBy = 'featured';
      state.maxPrice = 1000;
      state.minRating = 0;
    },
    loadFallbackCatalog(state) {
      productsAdapter.setAll(state, FALLBACK_PRODUCTS);
      state.status = 'succeeded';
      state.error = null;
      state.source = 'fallback';
      state.lastFetchedAt = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        productsAdapter.setAll(state, action.payload.items);
        state.status = 'succeeded';
        state.error = null;
        state.source = action.payload.source;
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Failed to load products';
      });
  },
});

export const {
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  setMaxPrice,
  setMinRating,
  setViewMode,
  resetFilters,
  loadFallbackCatalog,
} = productsSlice.actions;

export const productsReducer = productsSlice.reducer;

// Normalized Entity Adapter Selectors
export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectIds: selectProductIds,
  selectTotal: selectTotalProductsCount,
} = productsAdapter.getSelectors((state) => state.products);

const selectProductsSlice = (state) => state.products;

export const selectProductsStatus = createSelector(
  [selectProductsSlice],
  (products) => products.status
);

export const selectProductsError = createSelector(
  [selectProductsSlice],
  (products) => products.error
);

export const selectCategories = createSelector([selectAllProducts], (products) => {
  const unique = new Set(products.map((p) => p.category));
  return ['all', ...Array.from(unique).sort()];
});

export const selectCatalogPriceCeiling = createSelector([selectAllProducts], (products) => {
  if (!products.length) return 1000;
  return Math.ceil(Math.max(...products.map((p) => p.price)) / 50) * 50;
});

export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectProductsSlice],
  (products, { searchQuery, selectedCategory, sortBy, maxPrice, minRating }) => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesQuery =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      const matchesPrice = product.price <= maxPrice;
      const rate = product.rating?.rate ?? 0;
      const matchesRating = rate >= minRating;
      return matchesCategory && matchesQuery && matchesPrice && matchesRating;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0));
        break;
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }

    return sorted;
  }
);
