import { Activity, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  clearActionLogs,
  subscribeActionLogs,
} from '../store/middleware/analyticsMiddleware';
import { selectCartTotalCount, selectCartTotals } from '../store/slices/cartSlice';
import { selectAllOrders } from '../store/slices/ordersSlice';
import { selectTotalProductsCount } from '../store/slices/productsSlice';

export default function ReduxInspectorDrawer({ isOpen, onClose }) {
  const [logs, setLogs] = useState([]);
  const productCount = useSelector(selectTotalProductsCount);
  const cartCount = useSelector(selectCartTotalCount);
  const cartTotals = useSelector(selectCartTotals);
  const ordersCount = useSelector(selectAllOrders).length;
  const authUser = useSelector((state) => state.auth.user);

  useEffect(() => {
    return subscribeActionLogs(setLogs);
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Redux Toolkit Middleware Inspector"
      onClick={onClose}
    >
      <aside className="drawer-panel inspector-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title-group">
            <Activity size={20} className="text-primary" />
            <h2>RTK Middleware Inspector</h2>
          </div>
          <div className="row-gap-sm">
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={clearActionLogs}
              title="Clear logs"
            >
              <Trash2 size={15} />
              Clear
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="inspector-metrics">
          <div className="metric-pill">
            <span>Normalized Entities</span>
            <strong>{productCount}</strong>
          </div>
          <div className="metric-pill">
            <span>Cart Items</span>
            <strong>{cartCount}</strong>
          </div>
          <div className="metric-pill">
            <span>Memoized Total</span>
            <strong>${cartTotals.finalTotal.toFixed(2)}</strong>
          </div>
          <div className="metric-pill">
            <span>Orders / Auth</span>
            <strong>
              {ordersCount} / {authUser ? 'In' : 'Out'}
            </strong>
          </div>
        </div>

        <div className="drawer-body">
          <p className="inspector-hint">
            Live stream captured by custom <code>analyticsMiddleware</code> &amp; persisted via{' '}
            <code>persistenceMiddleware</code>.
          </p>
          {logs.length === 0 ? (
            <div className="empty-state compact">
              <p>Interact with filters, cart, or checkout to watch dispatched Redux actions.</p>
            </div>
          ) : (
            <ul className="log-list">
              {logs.map((entry) => (
                <li key={entry.id} className="log-item">
                  <div className="log-top">
                    <span className={`log-badge status-${entry.status}`}>{entry.status}</span>
                    <code className="log-type">{entry.type}</code>
                    <span className="log-time">{entry.durationMs}ms</span>
                  </div>
                  <div className="log-bottom">
                    <span>Payload: {entry.payloadPreview}</span>
                    <span>{entry.timestamp}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
