import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';

const Users = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Restrict to admin users only
  if (user?.role !== 'ADMIN') {
    navigate('/dashboard', { replace: true });
    return null;
  }

  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    password: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await userAPI.getAllUsers();
      setUsers(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      if (editingId) {
        await userAPI.updateUser(editingId, form);
        setSuccess('User updated successfully');
        setEditingId(null);
      } else {
        await userAPI.createUser(form);
        setSuccess('User created successfully');
      }
      setForm({
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        password: '',
      });
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingId(user.userId);
    setForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      contactNumber: user.contactNumber,
      password: '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await userAPI.deleteUser(id);
      setSuccess('User deleted successfully');
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="page" style={{ padding: '20px', minHeight: '400px', fontFamily: 'Arial, sans-serif', background: 'var(--page-bg)', color: 'var(--text)' }}>
      <h2 style={{ color: 'var(--text)' }}>User Management</h2>
      {error && <div style={{ background: 'var(--error-bg)', color: 'var(--error-text)', padding: '1rem', borderRadius: '4px', marginBottom: '1rem', border: '1px solid var(--error-border)' }}>{error}</div>}
      {success && <div style={{ background: 'var(--success-bg)', color: 'var(--success-text)', padding: '1rem', borderRadius: '4px', marginBottom: '1rem', border: '1px solid var(--success-border)' }}>{success}</div>}

      <div style={{ background: 'var(--card-bg)', padding: '1.5rem', borderRadius: '8px', boxShadow: 'var(--card-shadow)', marginBottom: '2rem', border: '1px solid var(--border)' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--text)' }}>{editingId ? 'Edit User' : 'Add New User'}</h3>
        <form onSubmit={handleSubmit} className="user-form" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontWeight: '600', color: 'var(--text-muted)' }}>First Name</label>
              <input
                type="text"
                name="firstName"
                required
                value={form.firstName}
                onChange={handleChange}
                style={{ padding: '0.6rem', border: '1px solid var(--input-border)', borderRadius: '4px', background: 'var(--input-bg)', color: 'var(--text)' }}
              />
            </div>
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Last Name</label>
              <input
                type="text"
                name="lastName"
                required
                value={form.lastName}
                onChange={handleChange}
                style={{ padding: '0.6rem', border: '1px solid var(--input-border)', borderRadius: '4px', background: 'var(--input-bg)', color: 'var(--text)' }}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Email</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                style={{ padding: '0.6rem', border: '1px solid var(--input-border)', borderRadius: '4px', background: 'var(--input-bg)', color: 'var(--text)' }}
              />
            </div>
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Contact Number</label>
              <input
                type="text"
                name="contactNumber"
                required
                value={form.contactNumber}
                onChange={handleChange}
                style={{ padding: '0.6rem', border: '1px solid var(--input-border)', borderRadius: '4px', background: 'var(--input-bg)', color: 'var(--text)' }}
              />
            </div>
          </div>
          {!editingId && (
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Password (min 8 chars)</label>
              <input
                type="password"
                name="password"
                required
                minLength={8}
                value={form.password}
                onChange={handleChange}
                style={{ padding: '0.6rem', border: '1px solid var(--input-border)', borderRadius: '4px', background: 'var(--input-bg)', color: 'var(--text)' }}
              />
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0.6rem 1.2rem', background: loading ? '#95a5a6' : '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Saving...' : editingId ? 'Update User' : 'Add User'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm({
                  firstName: '',
                  lastName: '',
                  email: '',
                  contactNumber: '',
                  password: '',
                });
              }}
              style={{ marginTop: '0.5rem', padding: '0.6rem 1.2rem', background: 'transparent', color: '#3498db', border: '1px solid #3498db', borderRadius: '4px', cursor: 'pointer' }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      <div style={{ background: 'var(--card-bg)', padding: '1.5rem', borderRadius: '8px', boxShadow: 'var(--card-shadow)', border: '1px solid var(--border)' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--text)' }}>All Users</h3>
        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
        ) : users.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No users found.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
            <thead>
              <tr>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid var(--table-border)', background: 'var(--table-header-bg)' }}>Name</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid var(--table-border)', background: 'var(--table-header-bg)' }}>Email</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid var(--table-border)', background: 'var(--table-header-bg)' }}>Contact</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid var(--table-border)', background: 'var(--table-header-bg)' }}>User ID</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid var(--table-border)', background: 'var(--table-header-bg)' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.userId} style={{ borderBottom: '1px solid var(--table-border)' }}>
                  <td style={{ padding: '0.8rem', color: 'var(--text)' }}>{user.firstName} {user.lastName}</td>
                  <td style={{ padding: '0.8rem', color: 'var(--text)' }}>{user.email}</td>
                  <td style={{ padding: '0.8rem', color: 'var(--text)' }}>{user.contactNumber || '-'}</td>
                  <td style={{ padding: '0.8rem', color: 'var(--text)' }}>{user.userId}</td>
                  <td style={{ padding: '0.8rem' }}>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => handleEdit(user)}
                      style={{ padding: '0.3rem 0.6rem', background: 'transparent', color: '#3498db', border: '1px solid #3498db', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', marginRight: '0.5rem' }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(user.userId)}
                      style={{ padding: '0.3rem 0.6rem', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Users;
