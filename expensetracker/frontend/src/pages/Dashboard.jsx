import { useState, useEffect } from 'react';
import { expenseAPI, userAPI } from '../services/api';

const CATEGORY_COLORS = {
  'Food & Dining': '#e74c3c',
  'Housing & Utilities': '#3498db',
  Transportation: '#f39c12',
  Healthcare: '#2ecc71',
  Shopping: '#9b59b6',
  Entertainment: '#e67e22',
  Travel: '#1abc9c',
  Education: '#34495e',
  Insurance: '#7f8c8d',
  'Loans & EMIs': '#c0392b',
  Personal: '#8e44ad',
  Grooming: '#16a085',
  Pets: '#d35400',
  'Taxes & Government': '#2c3e50',
  'Events & Occasions': '#f1c40f',
  Others: '#95a5a6',
};

const getColor = (category) => CATEGORY_COLORS[category] ?? '#95a5a6';

const currency = (value) => {
  if (value == null) return '-';
  return Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [income, setIncome] = useState(null);
  const [incomeInput, setIncomeInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [expRes, meRes] = await Promise.all([expenseAPI.getAllExpenses(), userAPI.getMe()]);
      setExpenses(Array.isArray(expRes.data) ? expRes.data : []);
      setIncome(meRes.data?.monthlyIncome ?? null);
      setIncomeInput(meRes.data?.monthlyIncome ?? '');
    } catch (err) {
      console.error('Dashboard load error:', err);
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const totalExpense = expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount || 0);
    return acc;
  }, {});
  const maxCategory = Math.max(...Object.values(categoryTotals), 0);
  const remaining = income == null ? null : Number(income) - totalExpense;
  const percent = income && Number(income) > 0 ? (totalExpense / Number(income)) * 100 : 0;
  const overboard = income != null && totalExpense > Number(income);

  const handleIncomeChange = (e) => setIncomeInput(e.target.value);

  const saveIncome = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const value = parseFloat(incomeInput);
    if (Number.isNaN(value) || value < 0) {
      setError('Enter a valid monthly income');
      return;
    }
    try {
      await userAPI.updateIncome(value);
      setIncome(value);
      setSuccess('Monthly income saved successfully');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to save income');
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
        <h2>Dashboard</h2>
        <p style={{ color: '#666' }}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', minHeight: '400px', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ color: '#333' }}>Expense Dashboard</h2>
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
      {overboard && (
        <div style={{ background: '#fdecea', color: '#c0392b', padding: '1rem', borderRadius: '4px', marginBottom: '1rem', border: '1px solid #f5c6c6', fontWeight: '600' }}>
          Warning: Total expenses ({currency(totalExpense)}) exceed your monthly income ({currency(income)}). You are overboarding the income-to-expense ratio.
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '0.85rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Monthly Income</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#2ecc71', marginTop: '0.25rem' }}>{income == null ? 'Not set' : currency(income)}</div>
        </div>
        <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '0.85rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Expense</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#e74c3c', marginTop: '0.25rem' }}>{currency(totalExpense)}</div>
        </div>
        <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '0.85rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Remaining</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: remaining == null ? '#666' : remaining < 0 ? '#c0392b' : '#27ae60', marginTop: '0.25rem' }}>{remaining == null ? '-' : currency(remaining)}</div>
        </div>
        <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '0.85rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Income Used</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: overboard ? '#c0392b' : '#3498db', marginTop: '0.25rem' }}>{income == null ? '-' : percent.toFixed(1) + '%'}</div>
        </div>
      </div>

      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#333' }}>Set Monthly Income</h3>
        <form onSubmit={saveIncome} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <input type="number" step="0.01" name="monthlyIncome" required value={incomeInput} onChange={handleIncomeChange} placeholder="Monthly income" style={{ padding: '0.6rem', border: '1px solid #ddd', borderRadius: '4px', minWidth: '200px' }} />
          <button type="submit" disabled={loading} style={{ padding: '0.6rem 1.2rem', background: loading ? '#95a5a6' : '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Saving...' : 'Save Income'}
          </button>
          {income == null && (
            <span style={{ marginLeft: '0.5rem', color: '#666', fontSize: '0.85rem' }}>Income not set yet — percentage cannot be calculated</span>
          )}
        </form>
      </div>

      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '0.75rem', color: '#333' }}>Income vs Expense</h3>
        <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: '#555' }}>
          {income == null ? 'Set your monthly income to see the ratio.' : `You have spent ${currency(totalExpense)} out of ${currency(income)} (${percent.toFixed(1)}% of income).`}
        </div>
        <div style={{ background: '#ecf0f1', height: '24px', borderRadius: '12px', overflow: 'hidden', width: '100%' }}>
          <div style={{ height: '100%', width: income == null ? 0 : Math.min(percent, 100), background: overboard ? '#e74c3c' : percent > 70 ? '#f39c12' : '#2ecc71', transition: 'width 0.5s ease' }} />
          {income != null && percent > 100 && (
            <div style={{ position: 'relative', top: '-26px', left: '100%', transform: 'translateX(-100%)', fontSize: '0.75rem', color: '#c0392b', whiteSpace: 'nowrap' }}>Over budget</div>
          )}
        </div>
      </div>

      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h3 style={{ marginBottom: '1rem', color: '#333' }}>Expenses by Category</h3>
        {expenses.length === 0 ? (
          <p style={{ color: '#666' }}>No expenses found. Add expenses on the Expenses page.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {Object.entries(categoryTotals)
              .sort((a, b) => b[1] - a[1])
              .map(([category, amount]) => {
                const pct = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
                const barWidth = maxCategory > 0 ? (amount / maxCategory) * 100 : 0;
                const color = getColor(category);
                return (
                  <div key={category} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ width: '150px', fontSize: '0.9rem', color: '#333' }}>{category}</span>
                    <div style={{ flex: 1, background: '#ecf0f1', height: '20px', borderRadius: '10px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: barWidth + '%', background: color }} />
                    </div>
                    <span style={{ width: '80px', textAlign: 'right', fontSize: '0.9rem', color: '#555', fontWeight: '600' }}>{currency(amount)} ({pct.toFixed(1)}%)</span>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
