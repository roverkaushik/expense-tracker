import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import { Sun, Moon } from 'lucide-react';

import { expenseAPI, userAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const THEMES = {
  light: {
    pageBg: '#f5f5f5',
    cardBg: '#ffffff',
    text: '#333333',
    textMuted: '#666666',
    border: '#dddddd',
    cardShadow: '0 2px 4px rgba(0,0,0,0.1)',
    inputBg: '#ffffff',
    inputBorder: '#dddddd',
    tableHeaderBg: '#f8f9fa',
    tableBorder: '#eeeeee',
    tableRowHover: '#f5f5f5',
    chartPanelBg: '#f8f9fa',
    errorBg: '#fdecea',
    errorText: '#c0392b',
    errorBorder: '#f5c6c6',
    successBg: '#e8f8f5',
    successText: '#27ae60',
    successBorder: '#bcdbc4',
    warnBg: '#fdecea',
    warnText: '#c0392b',
    warnBorder: '#f5c6c6',
    progressBg: '#ecf0f1',
    categoryBarBg: '#ecf0f1',
    toggleBg: '#e2e8f0',
    toggleKnob: '#ffffff',
    axisColor: '#999999',
    primaryColor: '#3498db',
    secondaryColor: '#e74c3c',
    areaColor: '#10b981',
    areaColor2: '#3498db',
  },
  dark: {
    pageBg: '#0a0e14',
    cardBg: '#141b27',
    text: '#ffffff',
    textMuted: '#94a3b8',
    border: '#334155',
    cardShadow: '0 2px 4px rgba(0,0,0,0.3)',
    inputBg: '#1e293b',
    inputBorder: '#475569',
    tableHeaderBg: '#1e293b',
    tableBorder: '#334155',
    tableRowHover: '#1a2333',
    chartPanelBg: '#1e293b',
    errorBg: '#7f1d1d',
    errorText: '#fca5a5',
    errorBorder: '#991b1b',
    successBg: '#064e3b',
    successText: '#6ee7b7',
    successBorder: '#047857',
    warnBg: '#7f1d1d',
    warnText: '#fca5a5',
    warnBorder: '#991b1b',
    progressBg: '#334155',
    categoryBarBg: '#334155',
    toggleBg: '#475569',
    toggleKnob: '#ffffff',
    axisColor: '#64748b',
    primaryColor: '#3b82f6',
    secondaryColor: '#ef4444',
    areaColor: '#22c55e',
    areaColor2: '#3b82f6',
  },
};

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
  const [chartType, setChartType] = useState('area');
  const { theme, toggleTheme } = useTheme();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    fetchData();
  }, [theme]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const expRes = await expenseAPI.getAllExpenses();
      setExpenses(Array.isArray(expRes.data) ? expRes.data : []);
    } catch (err) {
      console.error('Fetch expenses error:', err);
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to load expenses');
    }

    try {
      const meRes = await userAPI.getMe();
      setIncome(meRes.data?.monthlyIncome ?? null);
      setIncomeInput(meRes.data?.monthlyIncome ?? '');
    } catch (err) {
      console.warn('Could not load monthly income:', err.message);
      setIncome(null);
      setIncomeInput('');
    }

    setLoading(false);
  };

  // Monthly filtering
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthExpenses = selectedMonth ? expenses.filter((exp) => exp.expenseDate?.slice(0, 7) === selectedMonth) : expenses;
  const monthTotal = monthExpenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);

  // Historical monthly data
  const monthlyData = expenses.reduce((acc, exp) => {
    const m = exp.expenseDate?.slice(0, 7);
    if (!m) return acc;
    acc[m] = (acc[m] || 0) + Number(exp.amount || 0);
    return acc;
  }, {});
  const monthlyHistory = Object.entries(monthlyData)
    .map(([month, amount]) => ({ month, amount }))
    .sort((a, b) => b.month.localeCompare(a.month));

  // Use filtered month data for summary when a specific month is selected
  const displayExpenses = selectedMonth === 'all' ? expenses : monthExpenses;
  const totalExpense = displayExpenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
  const categoryTotals = displayExpenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount || 0);
    return acc;
  }, {});
  const maxCategory = Math.max(...Object.values(categoryTotals), 0);
  const remaining = income == null ? null : Number(income) - totalExpense;
  const percent = income && Number(income) > 0 ? (totalExpense / Number(income)) * 100 : 0;
  const overboard = income != null && totalExpense > Number(income);

  const t = THEMES[theme];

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

  const exportToExcel = () => {
    const expenseData = expenses.map((exp) => ({
      Date: exp.expenseDate,
      Category: exp.category,
      Description: exp.description || '-',
      Amount: Number(exp.amount || 0),
    }));

    const summaryData = [
      { Metric: 'Monthly Income', Value: income == null ? '-' : Number(income) },
      { Metric: 'Total Expense', Value: totalExpense },
      { Metric: 'Remaining', Value: remaining == null ? '-' : remaining },
      { Metric: 'Income Used %', Value: income == null ? '-' : percent.toFixed(1) },
    ];

    const wsExpenses = XLSX.utils.json_to_sheet(expenseData);
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');
    XLSX.utils.book_append_sheet(wb, wsExpenses, 'Expenses');

    XLSX.writeFile(wb, `expense-dashboard-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const dailyTotals = displayExpenses.reduce((acc, exp) => {
    const d = exp.expenseDate;
    acc[d] = (acc[d] || 0) + Number(exp.amount || 0);
    return acc;
  }, {});
  const sortedDates = Object.keys(dailyTotals).sort();
  const last30 = sortedDates.slice(-30);
  const areaChartData = last30.map((day) => ({ day, amount: dailyTotals[day] }));
  const categoryChartData = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));

  const maxArea = Math.max(...areaChartData.map((d) => d.amount), 100);
  const maxCat = Math.max(...categoryChartData.map((d) => d.value), 10);

  if (loading) {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', background: t.pageBg, color: t.text, minHeight: '400px' }}>
        <h2>Dashboard</h2>
        <p style={{ color: t.textMuted }}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', minHeight: '400px', fontFamily: 'Arial, sans-serif', background: t.pageBg, color: t.text }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ color: t.text, margin: 0 }}>Expense Dashboard</h2>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <label style={{ fontSize: '0.9rem', color: t.textMuted, marginRight: '0.4rem' }}>Month:</label>
          <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} style={{ padding: '0.4rem 0.6rem', border: `1px solid ${t.border}`, borderRadius: '4px', background: t.inputBg, color: t.text, fontSize: '0.9rem' }}>
            {monthlyHistory.map((m) => (
              <option key={m.month} value={m.month}>
                {new Date(m.month + '-01').toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
              </option>
            ))}
            <option value="all">All Time</option>
          </select>
          <button onClick={toggleTheme} style={{ padding: '0.5rem 1rem', background: t.toggleBg, color: t.text, border: `1px solid ${t.border}`, borderRadius: '4px', cursor: 'pointer' }}>
            {theme === 'light' ? <Moon style={{ width: 18, height: 18, marginRight: 0.5 }} /> : <Sun style={{ width: 18, height: 18, marginRight: 0.5 }} />}
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>
      </div>
      <button onClick={exportToExcel} style={{ padding: '0.6rem 1.2rem', background: '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', marginBottom: '1rem', marginRight: '0.5rem' }}>
        Export to Excel
      </button>
      {error && (
        <div style={{ background: t.errorBg, color: t.errorText, padding: '1rem', borderRadius: '4px', marginBottom: '1rem', border: `1px solid ${t.errorBorder}` }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ background: t.successBg, color: t.successText, padding: '1rem', borderRadius: '4px', marginBottom: '1rem', border: `1px solid ${t.successBorder}` }}>
          {success}
        </div>
      )}
      {overboard && (
        <div style={{ background: t.warnBg, color: t.warnText, padding: '1rem', borderRadius: '4px', marginBottom: '1rem', border: `1px solid ${t.warnBorder}`, fontWeight: '600' }}>
          Warning: Total expenses ({currency(totalExpense)}) exceed your monthly income ({currency(income)}). You are overboarding the income-to-expense ratio.
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: t.cardBg, padding: '1.25rem', borderRadius: '8px', boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
          <div style={{ fontSize: '0.85rem', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Monthly Income</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#2ecc71', marginTop: '0.25rem' }}>{income == null ? 'Not set' : currency(income)}</div>
        </div>
        <div style={{ background: t.cardBg, padding: '1.25rem', borderRadius: '8px', boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
          <div style={{ fontSize: '0.85rem', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Expense</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#e74c3c', marginTop: '0.25rem' }}>{currency(totalExpense)}</div>
        </div>
        <div style={{ background: t.cardBg, padding: '1.25rem', borderRadius: '8px', boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
          <div style={{ fontSize: '0.85rem', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Remaining</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: remaining == null ? t.textMuted : remaining < 0 ? '#c0392b' : '#27ae60', marginTop: '0.25rem' }}>{remaining == null ? '-' : currency(remaining)}</div>
        </div>
        <div style={{ background: t.cardBg, padding: '1.25rem', borderRadius: '8px', boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
          <div style={{ fontSize: '0.85rem', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Income Used</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: overboard ? '#c0392b' : '#3498db', marginTop: '0.25rem' }}>{income == null ? '-' : percent.toFixed(1) + '%'}</div>
        </div>
      </div>

      {/* Charts Section */}
      <div style={{ background: t.cardBg, padding: '1.5rem', borderRadius: '8px', boxShadow: t.cardShadow, marginBottom: '2rem', border: `1px solid ${t.border}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0, color: t.text }}>Charts</h3>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['area', 'pie', 'bar'].map((type) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                style={{
                  padding: '0.4rem 0.9rem',
                  background: chartType === type ? '#3498db' : t.chartPanelBg,
                  color: chartType === type ? '#fff' : t.textMuted,
                  border: `1px solid ${t.border}`,
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: chartType === type ? '600' : '400',
                }}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div style={{ background: t.chartPanelBg, padding: '1rem', borderRadius: '8px', border: `1px solid ${t.border}` }}>
            <h4 style={{ marginTop: 0, color: t.text, marginBottom: '1rem', fontSize: '1rem' }}>Expense Overview Chart</h4>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'pie' && categoryChartData.length > 0 ? (
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {categoryChartData.map((entry) => (
                        <Cell key={`cell-${entry.name}`} fill={getColor(entry.name)} />
                      ))}
                    </Pie>
                  </PieChart>
                ) : chartType === 'bar' ? (
                  <BarChart data={areaChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={t.axisColor} />
                    <XAxis dataKey="day" stroke={t.axisColor} fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke={t.axisColor} fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: t.cardBg,
                        border: `1px solid ${t.border}`,
                        borderRadius: '12px',
                        color: t.text,
                      }}
                      labelStyle={{ color: t.text, fontSize: '12px', fontWeight: 'bold' }}
                      itemStyle={{ color: t.primaryColor, fontSize: '13px' }}
                    />
                    <Bar dataKey="amount" fill={t.primaryColor} radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : (
                  <AreaChart data={areaChartData}>
                    <defs>
                      <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={t.areaColor} stopOpacity={0.25} />
                        <stop offset="95%" stopColor={t.areaColor} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" stroke={t.axisColor} fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke={t.axisColor} fontSize={10} tickLine={false} axisLine={false} domain={[0, maxArea]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: t.cardBg,
                        border: `1px solid ${t.border}`,
                        borderRadius: '12px',
                        color: t.text,
                      }}
                      labelStyle={{ color: t.text, fontSize: '12px', fontWeight: 'bold' }}
                      itemStyle={{ color: t.areaColor, fontSize: '13px' }}
                    />
                    <Area type="monotone" dataKey="amount" stroke={t.areaColor} strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
                  </AreaChart>
                )}
                {areaChartData.length === 0 && (
                  <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.textMuted }}>
                    No data available
                  </div>
                )}
              </ResponsiveContainer>
            </div>
          </div>
          <div style={{ background: t.chartPanelBg, padding: '1rem', borderRadius: '8px', border: `1px solid ${t.border}` }}>
            <h4 style={{ marginTop: 0, color: t.text, marginBottom: '1rem', fontSize: '1rem' }}>Spending Categories Chart</h4>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'pie' && categoryChartData.length > 0 ? (
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {categoryChartData.map((entry) => (
                        <Cell key={`cell2-${entry.name}`} fill={getColor(entry.name)} />
                      ))}
                    </Pie>
                  </PieChart>
                ) : chartType === 'bar' ? (
                  <BarChart data={categoryChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={t.axisColor} />
                    <XAxis dataKey="name" stroke={t.axisColor} fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke={t.axisColor} fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: t.cardBg,
                        border: `1px solid ${t.border}`,
                        borderRadius: '12px',
                        color: t.text,
                      }}
                      labelStyle={{ color: t.text, fontSize: '12px', fontWeight: 'bold' }}
                      itemStyle={{ color: t.secondaryColor, fontSize: '13px' }}
                    />
                    <Bar dataKey="value" fill={t.secondaryColor} radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : (
                  <AreaChart data={categoryChartData}>
                    <defs>
                      <linearGradient id="colorCat" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={t.areaColor2} stopOpacity={0.25} />
                        <stop offset="95%" stopColor={t.areaColor2} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke={t.axisColor} fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke={t.axisColor} fontSize={10} tickLine={false} axisLine={false} domain={[0, maxCat]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: t.cardBg,
                        border: `1px solid ${t.border}`,
                        borderRadius: '12px',
                        color: t.text,
                      }}
                      labelStyle={{ color: t.text, fontSize: '12px', fontWeight: 'bold' }}
                      itemStyle={{ color: t.areaColor2, fontSize: '13px' }}
                    />
                    <Area type="monotone" dataKey="value" stroke={t.areaColor2} strokeWidth={2} fillOpacity={1} fill="url(#colorCat)" />
                  </AreaChart>
                )}
                {categoryChartData.length === 0 && (
                  <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.textMuted }}>
                    No data available
                  </div>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly History Section */}
      <div style={{ background: t.cardBg, padding: '1.5rem', borderRadius: '8px', boxShadow: t.cardShadow, marginBottom: '2rem', border: `1px solid ${t.border}` }}>
        <h3 style={{ marginBottom: '1rem', color: t.text }}>Monthly Expense History</h3>
        {monthlyHistory.length === 0 ? (
          <p style={{ color: t.textMuted }}>No expense history found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '0.5rem' }}>
              <thead>
                <tr>
                  <th style={{ padding: '0.8rem', textAlign: 'left', borderBottom: `2px solid ${t.border}`, background: t.tableHeaderBg }}>Month</th>
                  <th style={{ padding: '0.8rem', textAlign: 'right', borderBottom: `2px solid ${t.border}`, background: t.tableHeaderBg }}>Total Expense</th>
                  <th style={{ padding: '0.8rem', textAlign: 'right', borderBottom: `2px solid ${t.border}`, background: t.tableHeaderBg }}>% of Income</th>
                </tr>
              </thead>
              <tbody>
                {monthlyHistory.map((m) => {
                  const pct = income && Number(income) > 0 ? (m.amount / Number(income)) * 100 : 0;
                  const isCurrent = m.month === selectedMonth;
                  return (
                    <tr key={m.month} style={{ borderBottom: `1px solid ${t.tableBorder}`, background: isCurrent ? t.tableRowHover : 'transparent' }}>
                      <td style={{ padding: '0.8rem', color: t.text, fontWeight: isCurrent ? '600' : '400' }}>
                        {new Date(m.month + '-01').toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
                        {isCurrent && <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#2ecc71' }}>(Current)</span>}
                      </td>
                      <td style={{ padding: '0.8rem', textAlign: 'right', color: t.text }}>{currency(m.amount)}</td>
                      <td style={{ padding: '0.8rem', textAlign: 'right', color: t.textMuted }}>{pct.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={{ background: t.cardBg, padding: '1.5rem', borderRadius: '8px', boxShadow: t.cardShadow, marginBottom: '2rem', border: `1px solid ${t.border}` }}>
        <h3 style={{ marginBottom: '1rem', color: t.text }}>Set Monthly Income</h3>
        <form onSubmit={saveIncome} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <input type="number" step="0.01" name="monthlyIncome" required value={incomeInput} onChange={handleIncomeChange} placeholder="Monthly income" style={{ padding: '0.6rem', border: `1px solid ${t.inputBorder}`, borderRadius: '4px', minWidth: '200px', background: t.inputBg, color: t.text }} />
          <button type="submit" disabled={loading} style={{ padding: '0.6rem 1.2rem', background: loading ? '#95a5a6' : '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Saving...' : 'Save Income'}
          </button>
          {income == null && (
            <span style={{ marginLeft: '0.5rem', color: t.textMuted, fontSize: '0.85rem' }}>Income not set yet — percentage cannot be calculated</span>
          )}
        </form>
      </div>

      <div style={{ background: t.cardBg, padding: '1.5rem', borderRadius: '8px', boxShadow: t.cardShadow, marginBottom: '2rem', border: `1px solid ${t.border}` }}>
        <h3 style={{ marginBottom: '0.75rem', color: t.text }}>Income vs Expense</h3>
        <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: t.textMuted }}>
          {income == null ? 'Set your monthly income to see the ratio.' : `You have spent ${currency(totalExpense)} out of ${currency(income)} (${percent.toFixed(1)}% of income).`}
        </div>
        <div style={{ background: t.progressBg, height: '24px', borderRadius: '12px', overflow: 'hidden', width: '100%' }}>
          <div style={{ height: '100%', width: income == null ? '0%' : `${Math.min(percent, 100)}%`, background: overboard ? '#e74c3c' : percent > 70 ? '#f39c12' : '#2ecc71', transition: 'width 0.5s ease' }} />
          {income != null && percent > 100 && (
            <div style={{ position: 'relative', top: '-26px', left: '100%', transform: 'translateX(-100%)', fontSize: '0.75rem', color: '#c0392b', whiteSpace: 'nowrap' }}>Over budget</div>
          )}
        </div>
      </div>

      <div style={{ background: t.cardBg, padding: '1.5rem', borderRadius: '8px', boxShadow: t.cardShadow, marginBottom: '2rem', border: `1px solid ${t.border}` }}>
        <h3 style={{ marginBottom: '1rem', color: t.text }}>Expenses by Category</h3>
        {expenses.length === 0 ? (
          <p style={{ color: t.textMuted }}>No expenses found. Add expenses on the Expenses page.</p>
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
                    <span style={{ width: '150px', fontSize: '0.9rem', color: t.text }}>{category}</span>
                    <div style={{ flex: 1, background: t.categoryBarBg, height: '20px', borderRadius: '10px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: barWidth + '%', background: color }} />
                    </div>
                    <span style={{ width: '80px', textAlign: 'right', fontSize: '0.9rem', color: t.textMuted, fontWeight: '600' }}>{currency(amount)} ({pct.toFixed(1)}%)</span>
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
