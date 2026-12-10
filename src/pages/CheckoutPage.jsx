import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { selectCurrentUser } from '../store/slices/authSlice';
import {
  selectCartItems,
  selectCartTotals,
  setShippingMethod,
} from '../store/slices/cartSlice';
import {
  placeOrder,
  selectOrderError,
  selectOrderStatus,
} from '../store/slices/ordersSlice';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector(selectCurrentUser);
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const shippingMethod = useSelector((state) => state.cart.shippingMethod);
  const orderStatus = useSelector(selectOrderStatus);
  const orderError = useSelector(selectOrderError);

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    phone: '+91 98753 23579',
    address: 'EM-4/1, Sector V, Salt Lake',
    city: 'Kolkata',
    state: 'West Bengal',
    zip: '700091',
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardLast4, setCardLast4] = useState('4242');
  const [formError, setFormError] = useState('');

  if (items.length === 0) {
    return (
      <div className="container page-wrap">
        <div className="empty-state">
          <ShoppingBag size={44} className="empty-icon" />
          <h2>Your cart is empty</h2>
          <p>Add some products before proceeding to checkout.</p>
          <Link to="/" className="btn-primary">
            Explore Catalog
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!shipping.fullName.trim() || !shipping.address.trim() || !shipping.city.trim() || !shipping.zip.trim()) {
      setFormError('Please fill in all required shipping fields.');
      return;
    }

    const action = await dispatch(
      placeOrder({
        shipping: { ...shipping, method: shippingMethod },
        paymentMethod:
          paymentMethod === 'card'
            ? `Card ending in ${cardLast4 || '4242'}`
            : paymentMethod === 'upi'
              ? 'UPI Instant Pay'
              : 'Cash on Delivery',
        items,
        totals,
        userEmail: user?.email,
      })
    );

    if (placeOrder.fulfilled.match(action)) {
      navigate(`/order-confirmation/${action.payload.id}`, { replace: true });
    }
  };

  return (
    <div className="container page-wrap">
      <div className="page-header">
        <div>
          <h1>Secure Checkout</h1>
          <p>Review your shipping address, delivery speed, and payment method.</p>
        </div>
        <span className="secure-badge">
          <Lock size={14} /> Protected Session
        </span>
      </div>

      <form className="checkout-grid" onSubmit={handleSubmit}>
        <div className="checkout-forms">
          <section className="card-panel">
            <div className="panel-title">
              <MapPin size={18} />
              <h2>1. Shipping Details</h2>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="ship-name">Full Name *</label>
                <input
                  id="ship-name"
                  type="text"
                  required
                  value={shipping.fullName}
                  onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="ship-phone">Phone Number</label>
                <input
                  id="ship-phone"
                  type="tel"
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                />
              </div>
              <div className="form-field span-2">
                <label htmlFor="ship-addr">Street Address *</label>
                <input
                  id="ship-addr"
                  type="text"
                  required
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="ship-city">City *</label>
                <input
                  id="ship-city"
                  type="text"
                  required
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="ship-state">State</label>
                <input
                  id="ship-state"
                  type="text"
                  value={shipping.state}
                  onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="ship-zip">Postal / ZIP Code *</label>
                <input
                  id="ship-zip"
                  type="text"
                  required
                  value={shipping.zip}
                  onChange={(e) => setShipping({ ...shipping, zip: e.target.value })}
                />
              </div>
            </div>
          </section>

          <section className="card-panel">
            <div className="panel-title">
              <Truck size={18} />
              <h2>2. Delivery Speed</h2>
            </div>
            <div className="delivery-cards">
              <label className={`radio-card ${shippingMethod === 'standard' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="shippingMethod"
                  checked={shippingMethod === 'standard'}
                  onChange={() => dispatch(setShippingMethod('standard'))}
                />
                <div>
                  <strong>Standard Delivery (5 business days)</strong>
                  <span>Free on orders $100+ or with FREESHIP</span>
                </div>
                <strong>{totals.discountedSubtotal >= 100 ? 'FREE' : '$6.99'}</strong>
              </label>

              <label className={`radio-card ${shippingMethod === 'express' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="shippingMethod"
                  checked={shippingMethod === 'express'}
                  onChange={() => dispatch(setShippingMethod('express'))}
                />
                <div>
                  <strong>Express Priority (2 business days)</strong>
                  <span>Tracked air courier with priority handling</span>
                </div>
                <strong>$14.99</strong>
              </label>
            </div>
          </section>

          <section className="card-panel">
            <div className="panel-title">
              <CreditCard size={18} />
              <h2>3. Payment Method (Simulated)</h2>
            </div>

            <div className="payment-tabs">
              {[
                { id: 'card', label: 'Credit / Debit Card' },
                { id: 'upi', label: 'UPI / QR' },
                { id: 'cod', label: 'Cash on Delivery' },
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  className={`payment-tab ${paymentMethod === pm.id ? 'active' : ''}`}
                  onClick={() => setPaymentMethod(pm.id)}
                >
                  {pm.label}
                </button>
              ))}
            </div>

            {paymentMethod === 'card' && (
              <div className="form-grid-2">
                <div className="form-field span-2">
                  <label htmlFor="card-num">Demo Card Number (last 4 digits shown on receipt)</label>
                  <input
                    id="card-num"
                    type="text"
                    maxLength={19}
                    defaultValue="4532 •••• •••• 4242"
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '');
                      if (digits.length >= 4) setCardLast4(digits.slice(-4));
                    }}
                  />
                </div>
              </div>
            )}
            {paymentMethod === 'upi' && (
              <p className="muted-note">
                Simulated UPI confirmation will verify automatically upon placing the order.
              </p>
            )}
            {paymentMethod === 'cod' && (
              <p className="muted-note">
                Pay securely with cash or card at your doorstep on delivery.
              </p>
            )}
          </section>
        </div>

        <aside className="checkout-summary card-panel">
          <h2>Order Summary</h2>

          <ul className="checkout-items">
            {items.map((item) => (
              <li key={item.id} className="checkout-item">
                <img src={item.image} alt={item.title} />
                <div className="checkout-item-meta">
                  <span className="line-clamp-1">{item.title}</span>
                  <small>Qty: {item.quantity}</small>
                </div>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </li>
            ))}
          </ul>

          <div className="summary-lines">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            {totals.totalDiscount > 0 && (
              <div className="summary-row discount">
                <span>Discounts</span>
                <span>-${totals.totalDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Shipping</span>
              <span>
                {totals.shippingCost === 0 ? 'FREE' : `$${totals.shippingCost.toFixed(2)}`}
              </span>
            </div>
            <div className="summary-row">
              <span>Tax (8%)</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>
            <div className="summary-row total">
              <span>Final Total</span>
              <span>${totals.finalTotal.toFixed(2)}</span>
            </div>
          </div>

          {(formError || orderError) && (
            <div className="alert-error">
              <AlertCircle size={16} />
              <span>{formError || orderError}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn-primary full-width lg-btn"
            disabled={orderStatus === 'loading'}
          >
            <CheckCircle2 size={18} />
            <span>
              {orderStatus === 'loading'
                ? 'Processing Order...'
                : `Place Order • $${totals.finalTotal.toFixed(2)}`}
            </span>
          </button>
        </aside>
      </form>
    </div>
  );
}
