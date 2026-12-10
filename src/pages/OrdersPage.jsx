import {
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { addToCart, openCartDrawer } from '../store/slices/cartSlice';
import {
  advanceOrderStatus,
  cancelOrder,
  selectAllOrders,
  selectOrderStats,
} from '../store/slices/ordersSlice';

export default function OrdersPage() {
  const dispatch = useDispatch();
  const orders = useSelector(selectAllOrders);
  const stats = useSelector(selectOrderStats);

  const handleReorder = (items) => {
    items.forEach((item) => {
      dispatch(addToCart({ product: item, quantity: item.quantity }));
    });
    dispatch(openCartDrawer());
  };

  return (
    <div className="container page-wrap">
      <div className="page-header">
        <div>
          <h1>Order History</h1>
          <p>Track placed orders, inspect itemized receipts, or reorder with one click.</p>
        </div>
        <div className="stats-strip">
          <div className="mini-stat">
            <span>Total Orders</span>
            <strong>{stats.totalOrders}</strong>
          </div>
          <div className="mini-stat">
            <span>Total Spent</span>
            <strong>${stats.totalSpent.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <Package size={44} className="empty-icon" />
          <h3>No orders placed yet</h3>
          <p>Complete a checkout flow to see your order confirmation and history here.</p>
          <Link to="/" className="btn-primary">
            <ShoppingBag size={16} /> Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article key={order.id} className="order-card">
              <div className="order-card-head">
                <div>
                  <div className="row-gap-sm">
                    <code className="order-id">{order.id}</code>
                    <span className={`status-badge status-${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="order-date">
                    Placed {new Date(order.createdAt).toLocaleString()} • ETA:{' '}
                    {order.estimatedDelivery}
                  </p>
                </div>

                <div className="order-total-block">
                  <span>Order Total</span>
                  <strong>${order.totals.finalTotal.toFixed(2)}</strong>
                </div>
              </div>

              <div className="order-items-grid">
                {order.items.map((item) => (
                  <div key={item.id} className="order-item-chip">
                    <img src={item.image} alt={item.title} />
                    <div>
                      <p className="line-clamp-1">{item.title}</p>
                      <small>
                        {item.quantity} × ${item.price.toFixed(2)}
                      </small>
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-card-foot">
                <span className="order-address">
                  Ship to: {order.shipping.fullName}, {order.shipping.city} ({order.paymentMethod})
                </span>

                <div className="row-gap-sm">
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => handleReorder(order.items)}
                  >
                    <RefreshCw size={14} /> Reorder
                  </button>
                  {(order.status === 'Confirmed' || order.status === 'Shipped') && (
                    <button
                      type="button"
                      className="btn-ghost btn-sm"
                      onClick={() => dispatch(advanceOrderStatus(order.id))}
                    >
                      <Truck size={14} /> Advance Status
                    </button>
                  )}
                  {order.status === 'Confirmed' && (
                    <button
                      type="button"
                      className="btn-ghost btn-sm text-danger"
                      onClick={() => dispatch(cancelOrder(order.id))}
                    >
                      <XCircle size={14} /> Cancel
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
