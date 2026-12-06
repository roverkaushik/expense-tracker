import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { userAPI } from '../services/api';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);

    const t = theme === 'dark'
    ? { bg: '#141b27', text: '#ffffff', border: '#334155', brandText: '#fff', linkText: '#94a3b8' }
    : { bg: '#2c3e50', text: '#ffffff', border: '#34495e', brandText: '#fff', linkText: '#bdc3c7' };

  useEffect(() => {
    const loadProfile = async () => {
      if (!isAuthenticated) return;
      setLoading(true);
      try {
        const res = await userAPI.getMe();
        setProfile(res.data);
      } catch (e) {
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [isAuthenticated]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      // ignore errors, just clear local state
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const firstName = profile?.firstName ?? '';
  const lastName = profile?.lastName ?? '';
  const displayName = (firstName || lastName) ? `${firstName} ${lastName}` : (user?.email || 'User');
  const roleColor = user?.role === 'ADMIN' ? '#e74c3c' : '#2ecc71';

  return (
    <nav className="navbar" style={{ background: t.bg, padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: `1px solid ${t.border}` }}>
      <div className="navbar-brand">
        <Link to="/" style={{ color: t.brandText, textDecoration: 'none', fontSize: '1.5rem', fontWeight: 'bold' }}>Expense Tracker</Link>
      </div>
      <div className="navbar-nav" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" style={{ color: t.linkText, textDecoration: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px' }}>Dashboard</Link>
            <Link to="/expenses" style={{ color: t.linkText, textDecoration: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px' }}>Expenses</Link>
            {user?.role === 'ADMIN' && <Link to="/users" style={{ color: t.linkText, textDecoration: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px' }}>Users</Link>}
            <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', borderRadius: '4px', border: `1px solid ${t.border}`, cursor: 'default', title: user?.email || '' }}>
              <span style={{ fontWeight: '600', marginRight: '0.5rem', color: t.text }}>{displayName}</span>
              <span style={{ color: roleColor, fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase' }}>{user?.role}</span>
            </div>
            <button className="btn btn-outline" onClick={handleLogout} style={{ padding: '0.4rem 0.8rem', background: 'transparent', color: t.text, border: `1px solid ${t.border}`, borderRadius: '4px', cursor: 'pointer' }}>
              Logout
            </button>
            <button onClick={toggleTheme} style={{ marginLeft: '0.5rem', padding: '0.4rem 0.8rem', background: t.border, color: t.text, border: `1px solid ${t.text}`, borderRadius: '4px', cursor: 'pointer' }}>
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: t.linkText, textDecoration: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px' }}>Login</Link>
            <Link to="/register" style={{ color: t.linkText, textDecoration: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px' }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
