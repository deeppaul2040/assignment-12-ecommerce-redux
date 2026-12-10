import { Eye, Minus, Plus, ShoppingCart, Star } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  addToCart,
  decrementQuantity,
  incrementQuantity,
  openCartDrawer,
  selectCartItems,
} from '../store/slices/cartSlice';

export default function ProductCard({ product, viewMode = 'grid' }) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const cartItem = cartItems.find((item) => item.id === product.id);

  const handleAdd = () => {
    dispatch(addToCart({ product, quantity: 1 }));
    dispatch(openCartDrawer());
  };

  return (
    <article className={`product-card ${viewMode === 'list' ? 'list-card' : ''}`}>
      <Link to={`/product/${product.id}`} className="product-media">
        <img src={product.image} alt={product.title} loading="lazy" />
        <span className="category-chip">{product.category}</span>
      </Link>

      <div className="product-body">
        <div className="product-rating">
          <Star size={14} fill="#f59e0b" color="#f59e0b" />
          <span>{product.rating?.rate?.toFixed(1) ?? '4.2'}</span>
          <small>({product.rating?.count ?? 0} reviews)</small>
        </div>

        <Link to={`/product/${product.id}`} className="product-title">
          {product.title}
        </Link>

        {viewMode === 'list' && (
          <p className="product-desc-clamp">{product.description}</p>
        )}

        <div className="product-footer">
          <div className="product-price">
            <span className="price-main">${Number(product.price).toFixed(2)}</span>
          </div>

          <div className="product-actions">
            <Link
              to={`/product/${product.id}`}
              className="icon-btn outline-icon"
              title="View details"
              aria-label={`View details for ${product.title}`}
            >
              <Eye size={16} />
            </Link>

            {cartItem ? (
              <div className="qty-stepper compact">
                <button
                  type="button"
                  aria-label={`Decrease quantity of ${product.title}`}
                  onClick={() => dispatch(decrementQuantity(product.id))}
                >
                  <Minus size={14} />
                </button>
                <span>{cartItem.quantity}</span>
                <button
                  type="button"
                  aria-label={`Increase quantity of ${product.title}`}
                  onClick={() => dispatch(incrementQuantity(product.id))}
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button type="button" className="btn-primary btn-sm" onClick={handleAdd}>
                <ShoppingCart size={15} />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
