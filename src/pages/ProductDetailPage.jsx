import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { addToCart, openCartDrawer } from '../store/slices/cartSlice';
import {
  selectAllProducts,
  selectProductById,
  selectProductsStatus,
} from '../store/slices/productsSlice';

export default function ProductDetailPage() {
  const { id } = useParams();
  const numericId = Number(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);

  const product = useSelector((state) => selectProductById(state, numericId));
  const allProducts = useSelector(selectAllProducts);
  const status = useSelector(selectProductsStatus);

  if (status === 'loading') {
    return (
      <div className="container page-wrap">
        <div className="detail-skeleton">Loading product details...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container page-wrap">
        <div className="empty-state">
          <h2>Product not found</h2>
          <p>The requested product does not exist or has been removed from the catalog.</p>
          <Link to="/" className="btn-primary">
            <ArrowLeft size={16} /> Back to Store
          </Link>
        </div>
      </div>
    );
  }

  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    dispatch(addToCart({ product, quantity: qty }));
    dispatch(openCartDrawer());
  };

  const handleBuyNow = () => {
    dispatch(addToCart({ product, quantity: qty }));
    navigate('/checkout');
  };

  return (
    <div className="container page-wrap">
      <div className="breadcrumbs">
        <Link to="/" className="back-link">
          <ArrowLeft size={15} /> Back to Catalog
        </Link>
        <span>/</span>
        <span className="cap">{product.category}</span>
      </div>

      <section className="detail-grid">
        <div className="detail-media-card">
          <img src={product.image} alt={product.title} />
        </div>

        <div className="detail-info">
          <span className="category-badge">{product.category}</span>
          <h1>{product.title}</h1>

          <div className="detail-rating-row">
            <div className="stars-pill">
              <Star size={15} fill="#f59e0b" color="#f59e0b" />
              <strong>{product.rating?.rate?.toFixed(1) ?? '4.5'}</strong>
            </div>
            <span className="muted">{product.rating?.count ?? 0} verified customer ratings</span>
            <span className="stock-pill">
              <CheckCircle2 size={14} /> In Stock
            </span>
          </div>

          <div className="detail-price-box">
            <span className="detail-price">${Number(product.price).toFixed(2)}</span>
            <span className="tax-note">VIP 5% discount auto-applied on carts $150+</span>
          </div>

          <p className="detail-description">{product.description}</p>

          <div className="detail-controls">
            <div className="qty-stepper lg">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus size={16} />
              </button>
              <span>{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
              >
                <Plus size={16} />
              </button>
            </div>

            <button type="button" className="btn-primary flex-1" onClick={handleAddToCart}>
              <ShoppingCart size={17} />
              <span>Add to Cart</span>
            </button>

            <button type="button" className="btn-secondary" onClick={handleBuyNow}>
              <Zap size={17} />
              <span>Buy Now</span>
            </button>
          </div>

          <div className="perks-grid">
            <div className="perk-card">
              <Truck size={18} />
              <div>
                <strong>Free Standard Shipping</strong>
                <p>On orders over $100 or with FREESHIP</p>
              </div>
            </div>
            <div className="perk-card">
              <ShieldCheck size={18} />
              <div>
                <strong>30-Day Returns</strong>
                <p>Hassle-free refund &amp; replacement guarantee</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="related-section">
          <h2>More in {product.category}</h2>
          <div className="products-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
