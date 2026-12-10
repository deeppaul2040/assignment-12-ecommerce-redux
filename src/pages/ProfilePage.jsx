import { LogOut, PackageCheck, Shield, User } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logoutUser, selectCurrentUser } from '../store/slices/authSlice';
import { selectOrderStats } from '../store/slices/ordersSlice';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const stats = useSelector(selectOrderStats);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  return (
    <div className="container page-wrap">
      <div className="profile-card">
        <div className="profile-top">
          <div className="profile-avatar">{user?.avatarInitials || 'U'}</div>
          <div>
            <h1>{user?.name}</h1>
            <p>{user?.email}</p>
            <span className="role-pill">
              <Shield size={13} /> {user?.role}
            </span>
          </div>
        </div>

        <div className="profile-stats">
          <div className="stat-box">
            <PackageCheck size={20} />
            <div>
              <span>Orders Placed</span>
              <strong>{stats.totalOrders}</strong>
            </div>
          </div>
          <div className="stat-box">
            <User size={20} />
            <div>
              <span>Active Orders</span>
              <strong>{stats.activeCount}</strong>
            </div>
          </div>
          <div className="stat-box">
            <span>Lifetime Spend</span>
            <strong>${stats.totalSpent.toFixed(2)}</strong>
          </div>
        </div>

        <div className="profile-actions">
          <Link to="/orders" className="btn-primary">
            View Order History
          </Link>
          <button type="button" className="btn-outline" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
