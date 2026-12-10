import {
  Activity,
  LogIn,
  LogOut,
  Menu,
  PackageCheck,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  logoutUser,
  selectCurrentUser,
  selectIsAuthenticated,
} from '../store/slices/authSlice';
import { selectCartTotalCount, toggleCartDrawer } from '../store/slices/cartSlice';
import { selectAllOrders } from '../store/slices/ordersSlice';

export default function Navbar({ onOpenInspector }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = useSelector(selectCartTotalCount);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const ordersCount = useSelector(selectAllOrders).length;

  const handleLogout = () => {
    dispatch(logoutUser());
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-left">
          <button
            type="button"
            className="icon-btn mobile-only"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link to="/" className="brand" onClick={() => setMobileMenuOpen(false)}>
            <span className="brand-icon">
              <ShoppingBag size={20} />
            </span>
            <div>
              <span className="brand-name">NovaCart</span>
              <span className="brand-tag">RTK Store</span>
            </div>
          </Link>
        </div>

        <nav className={`nav-links ${mobileMenuOpen ? 'open' : ''}`}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Catalog
          </NavLink>
          <NavLink
            to="/orders"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <PackageCheck size={16} />
            Orders
            {ordersCount > 0 && <span className="nav-pill">{ordersCount}</span>}
          </NavLink>
          {isAuthenticated && (
            <NavLink
              to="/profile"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <User size={16} />
              Account
            </NavLink>
          )}
          <button
            type="button"
            className="nav-link nav-btn-mobile"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenInspector();
            }}
          >
            <Activity size={16} />
            RTK Middleware Log
          </button>
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="btn-ghost desktop-only"
            onClick={onOpenInspector}
            title="Inspect Redux Toolkit middleware action logs"
          >
            <Activity size={16} />
            <span>RTK Inspector</span>
          </button>

          {isAuthenticated ? (
            <div className="auth-chip">
              <Link to="/profile" className="avatar-badge" title={user?.email}>
                {user?.avatarInitials || 'U'}
              </Link>
              <span className="auth-name desktop-only">{user?.name}</span>
              <button
                type="button"
                className="icon-btn"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-outline btn-sm">
              <LogIn size={16} />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            className="cart-trigger"
            onClick={() => dispatch(toggleCartDrawer())}
            aria-label="Open shopping cart"
          >
            <ShoppingCart size={18} />
            <span className="desktop-only">Cart</span>
            <span className="cart-badge">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
