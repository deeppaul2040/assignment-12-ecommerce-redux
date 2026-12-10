import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  applyPromoCode,
  clearCart,
  closeCartDrawer,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  removePromoCode,
  selectCartItems,
  selectCartTotalCount,
  selectCartTotals,
  selectIsCartDrawerOpen,
  setShippingMethod,
} from '../store/slices/cartSlice';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState('');

  const isOpen = useSelector(selectIsCartDrawerOpen);
  const items = useSelector(selectCartItems);
  const totalCount = useSelector(selectCartTotalCount);
  const totals = useSelector(selectCartTotals);
  const { promoCode, promoError, shippingMethod } = useSelector((state) => state.cart);

  if (!isOpen) return null;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    dispatch(applyPromoCode(promoInput));
  };

  const handleCheckout = () => {
    dispatch(closeCartDrawer());
    navigate('/checkout');
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={() => dispatch(closeCartDrawer())}
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title-group">
            <ShoppingBag size={20} className="text-primary" />
            <h2>Your Cart ({totalCount})</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close cart"
            onClick={() => dispatch(closeCartDrawer())}
          >
            <X size={20} />
          </button>
        </div>

        {items.length > 0 && (
          <div className="free-ship-banner">
            <Truck size={15} />
            {totals.freeShippingThresholdRemaining > 0 ? (
              <span>
                Add <strong>${totals.freeShippingThresholdRemaining.toFixed(2)}</strong> more
                for free standard shipping!
              </span>
            ) : (
              <span>You unlocked FREE standard shipping!</span>
            )}
          </div>
        )}

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-state compact">
              <ShoppingBag size={42} className="empty-icon" />
              <h3>Your cart is empty</h3>
              <p>Explore the Fake Store catalog and add items to get started.</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => dispatch(closeCartDrawer())}
              >
                Browse Products
              </button>
            </div>
          ) : (
            <>
              <ul className="cart-items-list">
                {items.map((item) => (
                  <li key={item.id} className="cart-item-row">
                    <img src={item.image} alt={item.title} className="cart-item-img" />
                    <div className="cart-item-info">
                      <span className="cart-item-cat">{item.category}</span>
                      <h4 className="cart-item-title">{item.title}</h4>
                      <div className="cart-item-bottom">
                        <span className="cart-item-price">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                        <div className="qty-stepper">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.title}`}
                            onClick={() => dispatch(decrementQuantity(item.id))}
                          >
                            <Minus size={14} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.title}`}
                            onClick={() => dispatch(incrementQuantity(item.id))}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn danger-hover"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => dispatch(removeFromCart(item.id))}
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="promo-box">
                <form className="promo-form" onSubmit={handleApplyPromo}>
                  <div className="promo-input-wrap">
                    <Tag size={15} />
                    <input
                      type="text"
                      placeholder="Promo code (SAVE10, WELCOME20, FREESHIP)"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn-outline btn-sm">
                    Apply
                  </button>
                </form>
                {promoError && <p className="field-error">{promoError}</p>}
                {promoCode && (
                  <div className="applied-promo">
                    <span>
                      Code <strong>{promoCode}</strong>: {totals.appliedPromoLabel}
                    </span>
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => {
                        dispatch(removePromoCode());
                        setPromoInput('');
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="shipping-selector">
                <label className="shipping-label">Delivery Speed</label>
                <div className="shipping-options">
                  <button
                    type="button"
                    className={`ship-opt ${shippingMethod === 'standard' ? 'active' : ''}`}
                    onClick={() => dispatch(setShippingMethod('standard'))}
                  >
                    <span>Standard (5d)</span>
                    <small>{totals.discountedSubtotal >= 100 ? 'Free' : '$6.99'}</small>
                  </button>
                  <button
                    type="button"
                    className={`ship-opt ${shippingMethod === 'express' ? 'active' : ''}`}
                    onClick={() => dispatch(setShippingMethod('express'))}
                  >
                    <span>Express (2d)</span>
                    <small>$14.99</small>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-lines">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.autoDiscount > 0 && (
                <div className="summary-row discount">
                  <span>VIP Order Discount (5% on $150+)</span>
                  <span>-${totals.autoDiscount.toFixed(2)}</span>
                </div>
              )}
              {totals.promoDiscount > 0 && (
                <div className="summary-row discount">
                  <span>Promo ({promoCode})</span>
                  <span>-${totals.promoDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Shipping</span>
                <span>
                  {totals.shippingCost === 0 ? 'FREE' : `$${totals.shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="summary-row">
                <span>Estimated Tax (8%)</span>
                <span>${totals.tax.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>${totals.finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="drawer-cta-row">
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => dispatch(clearCart())}
              >
                Clear Cart
              </button>
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={handleCheckout}
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
