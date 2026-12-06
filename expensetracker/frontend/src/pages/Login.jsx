import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authAPI } from '../services/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await authAPI.login({ email, password });
      const token = response.data.accessToken;
      const payload = JSON.parse(atob(token.split('.')[1]));
      login(token, { email: payload.sub, role: payload.role, token });
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      const msg = err.response?.data?.message ||
                 err.response?.data?.error ||
                 err.response?.statusText ||
                 err.message ||
                 'Login failed';
      setError(`Login failed: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ background: 'var(--page-bg)' }}>
      <div className="auth-card" style={{ background: 'var(--auth-card-bg)', border: '1px solid var(--auth-border)', color: 'var(--text)' }}>
        <h2 style={{ color: 'var(--text)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Login
          <button onClick={toggleTheme} style={{ padding: '0.4rem 0.8rem', background: 'var(--toggle-bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p>Don't have an account? <Link to="/register">Register here</Link></p>
      </div>
    </div>
  );
};

export default Login;
