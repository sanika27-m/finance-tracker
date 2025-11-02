import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Wallet, TrendingUp, TrendingDown, DollarSign, Plus, Trash2, Edit2, Check, X } from 'lucide-react';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    description: '',
    amount: '',
    type: 'expense',
    category: 'food',
    date: new Date().toISOString().split('T')[0]
  });
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');

  const categories = {
    expense: ['food', 'transport', 'entertainment', 'utilities', 'healthcare', 'shopping', 'other'],
    income: ['salary', 'freelance', 'investment', 'gift', 'other']
  };

  const categoryColors = {
    food: '#FF6B6B',
    transport: '#4ECDC4',
    entertainment: '#45B7D1',
    utilities: '#FFA07A',
    healthcare: '#98D8C8',
    shopping: '#F7DC6F',
    salary: '#48C9B0',
    freelance: '#5DADE2',
    investment: '#85C1E2',
    gift: '#BB8FCE',
    other: '#95A5A6'
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const saved = localStorage.getItem('finance_transactions');
    if (saved) {
      setTransactions(JSON.parse(saved));
    }
  };

  const saveData = (data) => {
    localStorage.setItem('finance_transactions', JSON.stringify(data));
  };

  const handleSubmit = () => {
    if (!form.description || !form.amount) return;

    const newTransaction = {
      id: editingId || Date.now(),
      ...form,
      amount: parseFloat(form.amount),
      date: form.date
    };

    let updatedTransactions;
    if (editingId) {
      updatedTransactions = transactions.map(t => t.id === editingId ? newTransaction : t);
      setEditingId(null);
    } else {
      updatedTransactions = [newTransaction, ...transactions];
    }

    setTransactions(updatedTransactions);
    saveData(updatedTransactions);
    setForm({
      description: '',
      amount: '',
      type: 'expense',
      category: 'food',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleEdit = (transaction) => {
    setForm(transaction);
    setEditingId(transaction.id);
  };

  const handleDelete = (id) => {
    const updatedTransactions = transactions.filter(t => t.id !== id);
    setTransactions(updatedTransactions);
    saveData(updatedTransactions);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({
      description: '',
      amount: '',
      type: 'expense',
      category: 'food',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'all') return true;
    return t.type === filter;
  });

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const expenseByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const pieData = Object.entries(expenseByCategory).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const trendData = last7Days.map(date => {
    const dayExpenses = transactions
      .filter(t => t.date === date && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const dayIncome = transactions
      .filter(t => t.date === date && t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      expense: dayExpenses,
      income: dayIncome
    };
  });

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom right, #e0e7ff, #ffffff, #faf5ff)' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 16px' }}>
        <header style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Wallet style={{ width: '32px', height: '32px', color: '#4f46e5' }} />
            <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Finance Tracker</h1>
          </div>
          <p style={{ color: '#6b7280', margin: 0 }}>Manage your income and expenses efficiently</p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '32px' }}>
          <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px', borderLeft: '4px solid #4f46e5' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#6b7280', fontWeight: '500' }}>Total Balance</span>
              <DollarSign style={{ width: '24px', height: '24px', color: '#4f46e5' }} />
            </div>
            <div style={{ fontSize: '30px', fontWeight: 'bold', color: balance >= 0 ? '#059669' : '#dc2626' }}>
              ${balance.toFixed(2)}
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px', borderLeft: '4px solid #10b981' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#6b7280', fontWeight: '500' }}>Total Income</span>
              <TrendingUp style={{ width: '24px', height: '24px', color: '#10b981' }} />
            </div>
            <div style={{ fontSize: '30px', fontWeight: 'bold', color: '#059669' }}>
              ${totalIncome.toFixed(2)}
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px', borderLeft: '4px solid #ef4444' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#6b7280', fontWeight: '500' }}>Total Expenses</span>
              <TrendingDown style={{ width: '24px', height: '24px', color: '#ef4444' }} />
            </div>
            <div style={{ fontSize: '30px', fontWeight: 'bold', color: '#dc2626' }}>
              ${totalExpense.toFixed(2)}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
            <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Plus style={{ width: '24px', height: '24px' }} />
                {editingId ? 'Edit Transaction' : 'Add Transaction'}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>Type</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <button
                      onClick={() => setForm({ ...form, type: 'expense', category: 'food' })}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontWeight: '500',
                        border: 'none',
                        cursor: 'pointer',
                        background: form.type === 'expense' ? '#ef4444' : '#f3f4f6',
                        color: form.type === 'expense' ? 'white' : '#374151'
                      }}
                    >
                      Expense
                    </button>
                    <button
                      onClick={() => setForm({ ...form, type: 'income', category: 'salary' })}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontWeight: '500',
                        border: 'none',
                        cursor: 'pointer',
                        background: form.type === 'income' ? '#10b981' : '#f3f4f6',
                        color: form.type === 'income' ? 'white' : '#374151'
                      }}
                    >
                      Income
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>Description</label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    style={{ width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px' }}
                    placeholder="Enter description"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    style={{ width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px' }}
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    style={{ width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px' }}
                  >
                    {categories[form.type].map(cat => (
                      <option key={cat} value={cat}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    style={{ width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={handleSubmit}
                    style={{
                      flex: 1,
                      background: '#4f46e5',
                      color: 'white',
                      padding: '12px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    {editingId ? <Check style={{ width: '20px', height: '20px' }} /> : <Plus style={{ width: '20px', height: '20px' }} />}
                    {editingId ? 'Update' : 'Add'}
                  </button>
                  {editingId && (
                    <button
                      onClick={cancelEdit}
                      style={{
                        padding: '12px 16px',
                        background: '#e5e7eb',
                        color: '#374151',
                        borderRadius: '8px',
                        fontWeight: '500',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <X style={{ width: '20px', height: '20px' }} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {transactions.length > 0 && (
                <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px' }}>
                  <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '24px' }}>Analytics</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px' }}>
                    {pieData.length > 0 && (
                      <div>
                        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#374151', marginBottom: '16px', textAlign: 'center' }}>Expenses by Category</h3>
                        <ResponsiveContainer width="100%" height={250}>
                          <PieChart>
                            <Pie
                              data={pieData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={categoryColors[entry.name.toLowerCase()]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#374151', marginBottom: '16px', textAlign: 'center' }}>7-Day Trend</h3>
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={trendData}>
                          <XAxis dataKey="date" stroke="#6B7280" />
                          <YAxis stroke="#6B7280" />
                          <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                          <Legend />
                          <Line type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2} />
                          <Line type="monotone" dataKey="expense" stroke="#EF4444" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                  <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Transactions</h2>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {['all', 'income', 'expense'].map(f => (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '8px',
                          fontWeight: '500',
                          border: 'none',
                          cursor: 'pointer',
                          background: filter === f ? '#4f46e5' : '#f3f4f6',
                          color: filter === f ? 'white' : '#374151'
                        }}
                      >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredTransactions.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '48px 0', color: '#6b7280' }}>
                    <p style={{ fontSize: '18px' }}>No transactions yet</p>
                    <p style={{ fontSize: '14px', marginTop: '8px' }}>Add your first transaction to get started</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '600px', overflowY: 'auto' }}>
                    {filteredTransactions.map(transaction => (
                      <div
                        key={transaction.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '16px',
                          background: '#f9fafb',
                          borderRadius: '12px',
                          gap: '16px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
                          <div
                            style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: `${categoryColors[transaction.category]}20`
                            }}
                          >
                            {transaction.type === 'income' ? (
                              <TrendingUp style={{ width: '24px', height: '24px', color: categoryColors[transaction.category] }} />
                            ) : (
                              <TrendingDown style={{ width: '24px', height: '24px', color: categoryColors[transaction.category] }} />
                            )}
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontWeight: '600', color: '#1f2937', margin: 0 }}>{transaction.description}</p>
                            <p style={{ fontSize: '14px', color: '#6b7280', margin: '4px 0 0 0' }}>
                              {transaction.category.charAt(0).toUpperCase() + transaction.category.slice(1)} • {new Date(transaction.date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <span style={{ fontSize: '20px', fontWeight: 'bold', color: transaction.type === 'income' ? '#059669' : '#dc2626' }}>
                            {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                          </span>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => handleEdit(transaction)}
                              style={{ padding: '8px', color: '#2563eb', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '8px' }}
                            >
                              <Edit2 style={{ width: '20px', height: '20px' }} />
                            </button>
                            <button
                              onClick={() => handleDelete(transaction.id)}
                              style={{ padding: '8px', color: '#dc2626', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '8px' }}
                            >
                              <Trash2 style={{ width: '20px', height: '20px' }} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;