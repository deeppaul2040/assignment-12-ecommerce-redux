import { ArrowRight, KeyRound, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { clearAuthError, loginUser, selectAuth } from '../store/slices/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, status, error } = useSelector(selectAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password, name }));
  };

  const handleDemoFill = () => {
    setName('Deep Paul');
    setEmail('deep.paul@technoindia.edu');
    setPassword('redux123');
    dispatch(
      loginUser({
        name: 'Deep Paul',
        email: 'deep.paul@technoindia.edu',
        password: 'redux123',
      })
    );
  };

  return (
    <div className="container page-wrap auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-icon-circle">
            <KeyRound size={24} />
          </span>
          <h1>Sign in to NovaCart</h1>
          <p>
            Protected routes (Checkout, Order History, Account) require an active Redux
            authentication session.
          </p>
        </div>

        <button
          type="button"
          className="btn-demo"
          onClick={handleDemoFill}
          disabled={status === 'loading'}
        >
          <Sparkles size={16} />
          <span>One-Click Demo Sign In (Deep Paul)</span>
        </button>

        <div className="divider">
          <span>or sign in with email</span>
        </div>

        <form className="stack-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="login-name">Full Name (optional)</label>
            <div className="input-with-icon">
              <User size={16} />
              <input
                id="login-name"
                type="text"
                placeholder="Deep Paul"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="login-email">Email Address</label>
            <div className="input-with-icon">
              <Mail size={16} />
              <input
                id="login-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password (min 4 characters)</label>
            <div className="input-with-icon">
              <Lock size={16} />
              <input
                id="login-password"
                type="password"
                required
                minLength={4}
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <button
            type="submit"
            className="btn-primary full-width"
            disabled={status === 'loading'}
          >
            <span>{status === 'loading' ? 'Signing in...' : 'Continue to Store'}</span>
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
