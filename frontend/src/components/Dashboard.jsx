import React from 'react';
import { useExpenses } from '../context/ExpenseContext';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

const Dashboard = () => {
    const { expenses, getTotals, loading } = useExpenses();
    const { income, expense, balance } = getTotals();

    if (loading) return <div className="animate-in" style={{ padding: '3rem 0', color: 'var(--text-secondary)' }}>Loading analytical data...</div>;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    const expenseOnly = expenses.filter(e => e.type === 'expense');
    const categoryTotals = expenseOnly.reduce((acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
        return acc;
    }, {});
    
    const pieData = Object.keys(categoryTotals).map(key => ({
        name: key,
        value: categoryTotals[key]
    }));

    // Soft Indigo / Slate / Emerald Premium Palette
    const COLORS = ['#4f46e5', '#818cf8', '#38bdf8', '#fbbf24', '#059669', '#cbd5e1'];

    const dailyTotals = expenseOnly.reduce((acc, curr) => {
        const dateStr = curr.date;
        acc[dateStr] = (acc[dateStr] || 0) + curr.amount;
        return acc;
    }, {});

    const sortedDates = Object.keys(dailyTotals).sort();
    const recentDates = sortedDates.slice(-7);
    
    const barData = recentDates.map(date => ({
        date: date.substring(5), 
        amount: dailyTotals[date]
    }));

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            <div className="stats-grid animate-in delay-1">
                <div className="modern-card">
                    <h3 className="label-text">Net Balance</h3>
                    <div className="stat-value">{formatCurrency(balance)}</div>
                </div>
                <div className="modern-card">
                    <h3 className="label-text">Total Income</h3>
                    <div className="stat-value" style={{ color: 'var(--accent-green)' }}>{formatCurrency(income)}</div>
                </div>
                <div className="modern-card">
                    <h3 className="label-text">Total Expenses</h3>
                    <div className="stat-value" style={{ color: 'var(--text-secondary)' }}>{formatCurrency(expense)}</div>
                </div>
            </div>

            {expenses.length > 0 && (
                <div className="animate-in delay-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>
                    
                    <div className="modern-card">
                        <h3 className="label-text" style={{ marginBottom: '1.5rem', paddingLeft: '0.2rem' }}>Spending Distribution</h3>
                        {pieData.length > 0 ? (
                            <div style={{ height: '260px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            innerRadius={75}
                                            outerRadius={105}
                                            paddingAngle={4}
                                            dataKey="value"
                                            stroke="none"
                                            cornerRadius={6}
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ transition: 'all 0.3s', cursor: 'pointer' }} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip 
                                            formatter={(value) => formatCurrency(value)}
                                            contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '12px', padding: '12px', boxShadow: 'var(--shadow-lg)' }}
                                            itemStyle={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem', paddingLeft: '0.2rem' }}>Awaiting records...</p>
                        )}
                    </div>

                    <div className="modern-card">
                        <h3 className="label-text" style={{ marginBottom: '1.5rem', paddingLeft: '0.5rem' }}>Outflow (Last 7 Days)</h3>
                        {barData.length > 0 ? (
                            <div style={{ height: '260px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <XAxis dataKey="date" stroke="var(--border-focus)" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} dy={10} />
                                        <YAxis stroke="var(--border-focus)" axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                                        <RechartsTooltip 
                                            cursor={{ fill: 'var(--bg-input)', radius: 6 }}
                                            formatter={(value) => formatCurrency(value)}
                                            contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '12px', padding: '12px', boxShadow: 'var(--shadow-lg)' }}
                                            itemStyle={{ color: 'var(--brand-primary)', fontWeight: 700, fontSize: '0.95rem' }}
                                        />
                                        <Bar dataKey="amount" fill="var(--brand-primary)" radius={[6, 6, 0, 0]} barSize={32} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem', paddingLeft: '0.5rem' }}>Awaiting records...</p>
                        )}
                    </div>

                </div>
            )}
        </div>
    );
};

export default Dashboard;
