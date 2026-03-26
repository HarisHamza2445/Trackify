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

    if (loading) return <div className="animate-in" style={{ padding: '3rem 0', color: 'var(--text-secondary)' }}>Loading data...</div>;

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

    const COLORS = ['#111111', '#444444', '#777777', '#aaaaaa', '#cccccc'];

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
                <div className="modern-card" style={{ padding: '2rem' }}>
                    <h3 className="label-text">Net Balance</h3>
                    <div className="stat-value">{formatCurrency(balance)}</div>
                </div>
                <div className="modern-card" style={{ padding: '2rem' }}>
                    <h3 className="label-text">Total Income</h3>
                    <div className="stat-value" style={{ color: 'var(--accent-green)' }}>{formatCurrency(income)}</div>
                </div>
                <div className="modern-card" style={{ padding: '2rem' }}>
                    <h3 className="label-text">Total Expenses</h3>
                    <div className="stat-value">{formatCurrency(expense)}</div>
                </div>
            </div>

            {expenses.length > 0 && (
                <div className="animate-in delay-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                    
                    <div className="modern-card" style={{ padding: '2rem' }}>
                        <h3 className="label-text" style={{ marginBottom: '1.5rem' }}>Distribution</h3>
                        {pieData.length > 0 ? (
                            <div style={{ height: '240px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            innerRadius={70}
                                            outerRadius={90}
                                            paddingAngle={4}
                                            dataKey="value"
                                            stroke="none"
                                            cornerRadius={4}
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ transition: 'all 0.3s' }} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip 
                                            formatter={(value) => formatCurrency(value)}
                                            contentStyle={{ backgroundColor: '#fff', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '10px', boxShadow: 'var(--shadow-hover)' }}
                                            itemStyle={{ color: '#000', fontWeight: 500, fontSize: '0.9rem' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>No data</p>
                        )}
                    </div>

                    <div className="modern-card" style={{ padding: '2rem' }}>
                        <h3 className="label-text" style={{ marginBottom: '1.5rem' }}>Outflow (7 Days)</h3>
                        {barData.length > 0 ? (
                            <div style={{ height: '240px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={barData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                                        <XAxis dataKey="date" stroke="var(--border-light)" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} dy={10} />
                                        <YAxis stroke="var(--border-light)" axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
                                        <RechartsTooltip 
                                            cursor={{ fill: 'var(--bg-secondary)', radius: 4 }}
                                            formatter={(value) => formatCurrency(value)}
                                            contentStyle={{ backgroundColor: '#fff', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '10px', boxShadow: 'var(--shadow-hover)' }}
                                            itemStyle={{ color: '#000', fontWeight: 500, fontSize: '0.9rem' }}
                                        />
                                        <Bar dataKey="amount" fill="var(--text-primary)" radius={[4, 4, 0, 0]} barSize={28}>
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>No data</p>
                        )}
                    </div>

                </div>
            )}
        </div>
    );
};

export default Dashboard;
