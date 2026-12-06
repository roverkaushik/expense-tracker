import { useState, useEffect } from 'react';
import { expenseAPI } from '../services/api';

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({
    amount: '',
    category: '',
    description: '',
    expenseDate: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const response = await expenseAPI.getAllExpenses();
      console.log('Expenses fetched:', response.data);
      setExpenses(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Fetch expenses error:', err);
      const msg = err.response?.data?.message || err.response?.data?.error || err.response?.statusText || err.message || 'Failed to load expenses';
      setApiError(msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const payload = {
        amount: parseFloat(form.amount),
        category: form.category,
        description: form.description || '',
        expenseDate: form.expenseDate,
      };
      if (editingId) {
        await expenseAPI.updateExpense(editingId, payload);
        setSuccess('Expense updated successfully');
        setEditingId(null);
      } else {
        await expenseAPI.createExpense(payload);
        setSuccess('Expense created successfully');
      }
      setForm({ amount: '', category: '', description: '', expenseDate: '' });
      await fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to save expense');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (expense) => {
    setEditingId(expense.id);
    setForm({
      amount: expense.amount,
      category: expense.category,
      description: expense.description || '',
      expenseDate: expense.expenseDate,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    try {
      await expenseAPI.deleteExpense(id);
      setSuccess('Expense deleted successfully');
      await fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to delete expense');
    }
  };

  return (
    <div style={{ padding: '20px', minHeight: '400px', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ color: '#333' }}>Expense Management</h2>
      {apiError && (
        <div style={{ background: '#fdecea', color: '#c0392b', padding: '1rem', borderRadius: '4px', marginBottom: '1rem', border: '1px solid #f5c6c6' }}>
          <strong>API Error:</strong> {apiError}
        </div>
      )}
      {error && (
        <div style={{ background: '#fdecea', color: '#c0392b', padding: '1rem', borderRadius: '4px', marginBottom: '1rem', border: '1px solid #f5c6c6' }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ background: '#e8f8f5', color: '#27ae60', padding: '1rem', borderRadius: '4px', marginBottom: '1rem', border: '1px solid #bcdbc4' }}>
          {success}
        </div>
      )}
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#333' }}>{editingId ? 'Edit Expense' : 'Add New Expense'}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', color: '#555' }}>Amount</label>
              <input type="number" step="0.01" name="amount" required value={form.amount} onChange={handleChange} style={{ width: '100%', padding: '0.6rem', border: '1px solid #ddd', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', color: '#555' }}>Category</label>
              <select name="category" required value={form.category} onChange={handleChange} style={{ width: '100%', padding: '0.6rem', border: '1px solid #ddd', borderRadius: '4px' }}>
                <option value="">Select Category</option>
                <option value="Food & Dining">Food & Dining</option>
                <option value="Housing & Utilities">Housing & Utilities</option>
                <option value="Transportation">Transportation</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Shopping">Shopping</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Travel">Travel</option>
                <option value="Education">Education</option>
                <option value="Insurance">Insurance</option>
                <option value="Loans & EMIs">Loans & EMIs</option>
                <option value="Personal">Personal</option>
                <option value="Grooming">Grooming</option>
                <option value="Pets">Pets</option>
                <option value="Taxes & Government">Taxes & Government</option>
                <option value="Events & Occasions">Events & Occasions</option>
                <option value="Others">Others</option>
              </select>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', color: '#555' }}>Description</label>
            <input type="text" name="description" value={form.description} onChange={handleChange} style={{ width: '100%', padding: '0.6rem', border: '1px solid #ddd', borderRadius: '4px' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', color: '#555' }}>Expense Date</label>
            <input type="date" name="expenseDate" required value={form.expenseDate} onChange={handleChange} style={{ width: '100%', padding: '0.6rem', border: '1px solid #ddd', borderRadius: '4px' }} />
          </div>
          <button type="submit" disabled={loading} style={{ padding: '0.6rem 1.2rem', background: loading ? '#95a5a6' : '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Saving...' : editingId ? 'Update Expense' : 'Add Expense'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm({ amount: '', category: '', description: '', expenseDate: '' }); }} style={{ marginLeft: '0.5rem', padding: '0.6rem 1.2rem', background: 'transparent', color: '#3498db', border: '1px solid #3498db', borderRadius: '4px', cursor: 'pointer' }}>
              Cancel
            </button>
          )}
        </form>
      </div>
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h3 style={{ marginBottom: '1rem', color: '#333' }}>Your Expenses</h3>
        {loading ? (
          <p style={{ color: '#666' }}>Loading...</p>
        ) : apiError ? (
          <p style={{ color: '#c0392b' }}>Unable to load expenses: {apiError}</p>
        ) : expenses.length === 0 ? (
          <p style={{ color: '#666' }}>No expenses found. Add your first expense above!</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
            <thead>
              <tr>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid #eee', background: '#f8f9fa' }}>Amount</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid #eee', background: '#f8f9fa' }}>Category</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid #eee', background: '#f8f9fa' }}>Description</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid #eee', background: '#f8f9fa' }}>Date</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: '1px solid #eee', background: '#f8f9fa' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => (
                <tr key={exp.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.8rem' }}>{exp.amount}</td>
                  <td style={{ padding: '0.8rem' }}>{exp.category}</td>
                  <td style={{ padding: '0.8rem' }}>{exp.description || '-'}</td>
                  <td style={{ padding: '0.8rem' }}>{exp.expenseDate}</td>
                  <td style={{ padding: '0.8rem' }}>
                    <button onClick={() => handleEdit(exp)} style={{ padding: '0.3rem 0.6rem', background: 'transparent', color: '#3498db', border: '1px solid #3498db', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', marginRight: '0.5rem' }}>Edit</button>
                    <button onClick={() => handleDelete(exp.id)} style={{ padding: '0.3rem 0.6rem', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>Delete</button>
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

export default Dashboard;
