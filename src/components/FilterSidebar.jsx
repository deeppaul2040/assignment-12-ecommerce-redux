import { RotateCcw, SlidersHorizontal, Star, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import {
  resetFilters,
  selectCatalogPriceCeiling,
  selectCategories,
  setMaxPrice,
  setMinRating,
  setSelectedCategory,
} from '../store/slices/productsSlice';

export default function FilterSidebar({ isOpenMobile, onCloseMobile }) {
  const dispatch = useDispatch();
  const categories = useSelector(selectCategories);
  const priceCeiling = useSelector(selectCatalogPriceCeiling);
  const { selectedCategory, maxPrice, minRating } = useSelector((state) => state.products);

  const ratingOptions = [
    { label: 'All Ratings', value: 0 },
    { label: '3.5+ Stars', value: 3.5 },
    { label: '4.0+ Stars', value: 4.0 },
    { label: '4.5+ Stars', value: 4.5 },
  ];

  return (
    <aside className={`filter-sidebar ${isOpenMobile ? 'mobile-open' : ''}`}>
      <div className="filter-header">
        <div className="row-gap-sm">
          <SlidersHorizontal size={17} />
          <h3>Filters</h3>
        </div>
        <div className="row-gap-sm">
          <button
            type="button"
            className="link-btn"
            onClick={() => dispatch(resetFilters())}
          >
            <RotateCcw size={13} /> Reset
          </button>
          <button
            type="button"
            className="icon-btn mobile-only"
            aria-label="Close filters"
            onClick={onCloseMobile}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="filter-group">
        <h4>Category</h4>
        <div className="category-list">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => {
                dispatch(setSelectedCategory(cat));
                onCloseMobile?.();
              }}
            >
              <span>{cat === 'all' ? 'All Categories' : cat}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-label-row">
          <h4>Max Price</h4>
          <span className="price-pill">${maxPrice}</span>
        </div>
        <input
          type="range"
          min={10}
          max={Math.max(priceCeiling, 1000)}
          step={10}
          value={maxPrice}
          onChange={(e) => dispatch(setMaxPrice(e.target.value))}
          className="range-slider"
        />
        <div className="range-bounds">
          <span>$10</span>
          <span>${Math.max(priceCeiling, 1000)}</span>
        </div>
      </div>

      <div className="filter-group">
        <h4>Minimum Rating</h4>
        <div className="rating-list">
          {ratingOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`rating-opt ${minRating === opt.value ? 'active' : ''}`}
              onClick={() => dispatch(setMinRating(opt.value))}
            >
              <Star size={14} fill={opt.value > 0 ? '#f59e0b' : 'none'} color="#f59e0b" />
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
