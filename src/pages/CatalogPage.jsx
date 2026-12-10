import {
  AlertTriangle,
  Database,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import FilterSidebar from '../components/FilterSidebar';
import ProductCard from '../components/ProductCard';
import {
  fetchProducts,
  loadFallbackCatalog,
  resetFilters,
  selectFilteredProducts,
  selectProductsError,
  selectProductsStatus,
  setSearchQuery,
  setSortBy,
  setViewMode,
} from '../store/slices/productsSlice';

export default function CatalogPage() {
  const dispatch = useDispatch();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const products = useSelector(selectFilteredProducts);
  const status = useSelector(selectProductsStatus);
  const error = useSelector(selectProductsError);
  const { searchQuery, sortBy, viewMode, source } = useSelector((state) => state.products);

  return (
    <div className="container page-wrap">
      <section className="hero-banner">
        <div className="hero-content">
          <div className="hero-badges">
            <span className="hero-pill">
              <Sparkles size={13} /> Redux Toolkit Store
            </span>
            <span className="hero-pill secondary">
              <Database size={13} />{' '}
              {source === 'fallback' ? 'Offline Catalog Loaded' : 'Fake Store REST API'}
            </span>
          </div>
          <h1>Curated Tech, Fashion &amp; Everyday Essentials</h1>
          <p>
            Powered by <code>createEntityAdapter</code>, memoized <code>createSelector</code>,
            async thunks, persisted cart state, and custom analytics middleware. Use code{' '}
            <strong>SAVE10</strong> or <strong>WELCOME20</strong> at checkout.
          </p>
        </div>

        <div className="hero-api-controls">
          <button
            type="button"
            className="btn-outline-light btn-sm"
            onClick={() => dispatch(fetchProducts())}
            disabled={status === 'loading'}
          >
            <RefreshCw size={14} className={status === 'loading' ? 'spin' : ''} />
            <span>Sync Fake Store API</span>
          </button>
          <button
            type="button"
            className="btn-outline-light btn-sm"
            onClick={() => dispatch(fetchProducts({ simulateError: true }))}
            disabled={status === 'loading'}
            title="Test error state & recovery UI"
          >
            <WifiOff size={14} />
            <span>Simulate API Error</span>
          </button>
        </div>
      </section>

      <div className="catalog-toolbar">
        <div className="search-box">
          <Search size={17} className="search-icon" />
          <input
            type="search"
            placeholder="Search products by title, category, or description..."
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          />
        </div>

        <div className="toolbar-right">
          <button
            type="button"
            className="btn-outline btn-sm mobile-only"
            onClick={() => setMobileFilterOpen(true)}
          >
            <SlidersHorizontal size={15} />
            <span>Filters</span>
          </button>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => dispatch(setSortBy(e.target.value))}
            className="select-input"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Highest Rated</option>
            <option value="title-asc">Name: A to Z</option>
          </select>

          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => dispatch(setViewMode('grid'))}
              aria-label="Grid view"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => dispatch(setViewMode('list'))}
              aria-label="List view"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="catalog-layout">
        {mobileFilterOpen && (
          <div
            className="mobile-filter-backdrop"
            onClick={() => setMobileFilterOpen(false)}
          />
        )}
        <FilterSidebar
          isOpenMobile={mobileFilterOpen}
          onCloseMobile={() => setMobileFilterOpen(false)}
        />

        <main className="catalog-main">
          {status === 'loading' && (
            <div className="products-grid">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="product-skeleton">
                  <div className="skeleton-img" />
                  <div className="skeleton-line short" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line medium" />
                </div>
              ))}
            </div>
          )}

          {status === 'failed' && (
            <div className="error-panel">
              <AlertTriangle size={36} className="text-danger" />
              <h3>Could not load products from Fake Store API</h3>
              <p>{error}</p>
              <div className="row-gap-md">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => dispatch(fetchProducts())}
                >
                  <RefreshCw size={15} /> Retry API Request
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => dispatch(loadFallbackCatalog())}
                >
                  <Database size={15} /> Load Offline Backup Catalog
                </button>
              </div>
            </div>
          )}

          {status === 'succeeded' && (
            <>
              <div className="results-meta">
                <span>
                  Showing <strong>{products.length}</strong>{' '}
                  {products.length === 1 ? 'product' : 'products'}
                </span>
              </div>

              {products.length === 0 ? (
                <div className="empty-state">
                  <Search size={42} className="empty-icon" />
                  <h3>No products match your filters</h3>
                  <p>Try adjusting your search query, price ceiling, or rating threshold.</p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => dispatch(resetFilters())}
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className={viewMode === 'list' ? 'products-list' : 'products-grid'}>
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} viewMode={viewMode} />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
