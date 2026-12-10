import { ArrowRight, CheckCircle2, PackageCheck, ShoppingBag } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { selectOrderById } from '../store/slices/ordersSlice';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const order = useSelector(selectOrderById(orderId));

  if (!order) {
    return (
      <div className="container page-wrap">
        <div className="empty-state">
          <h2>Order receipt not found</h2>
          <Link to="/orders" className="btn-primary">
            View Order History
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-wrap confirmation-page">
      <div className="confirmation-card">
        <div className="confirm-hero">
          <span className="confirm-check">
            <CheckCircle2 size={42} />
          </span>
          <h1>Order Confirmed!</h1>
          <p>
            Thank you, <strong>{order.shipping.fullName}</strong>. Your order{' '}
            <code>{order.id}</code> has been placed and saved in Redux state.
          </p>
        </div>

        <div className="confirm-meta-grid">
          <div className="meta-box">
            <span>Estimated Delivery</span>
            <strong>{order.estimatedDelivery}</strong>
          </div>
          <div className="meta-box">
            <span>Payment Method</span>
            <strong>{order.paymentMethod}</strong>
          </div>
          <div className="meta-box">
            <span>Shipping To</span>
            <strong>
              {order.shipping.city}, {order.shipping.zip}
            </strong>
          </div>
          <div className="meta-box">
            <span>Total Paid</span>
            <strong>${order.totals.finalTotal.toFixed(2)}</strong>
          </div>
        </div>

        <div className="confirm-items">
          <h3>Items Ordered ({order.items.length})</h3>
          <ul>
            {order.items.map((item) => (
              <li key={item.id}>
                <img src={item.image} alt={item.title} />
                <div>
                  <strong>{item.title}</strong>
                  <small>
                    Qty: {item.quantity} × ${item.price.toFixed(2)}
                  </small>
                </div>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </li>
            ))}
          </ul>
        </div>

        <div className="confirm-actions">
          <Link to="/orders" className="btn-primary">
            <PackageCheck size={16} />
            <span>View Order History</span>
          </Link>
          <Link to="/" className="btn-outline">
            <ShoppingBag size={16} />
            <span>Continue Shopping</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
