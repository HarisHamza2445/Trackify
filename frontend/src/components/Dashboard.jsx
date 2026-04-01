import React, { useState, useMemo } from 'react';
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
  CartesianGrid
} from 'recharts';
import { Calendar, TrendingUp } from 'lucide-react';

const Dashboard = () => {
    const { expenses, loading } = useExpenses();
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    // Calculate available years from expenses
    const availableYears = useMemo(() => {
        const years = [...new Set(expenses.map(e => new Date(e.date).getFullYear().toString()))];
        if (!years.includes(new Date().getFullYear().toString())) {
            years.push(new Date().getFullYear().toString());
        }
        return years.sort((a, b) => b - a);
    }, [expenses]);

    // Filter expenses by selected year
    const yearlyExpenses = useMemo(() => {
        return expenses.filter(e => new Date(e.date).getFullYear().toString() === selectedYear);
    }, [expenses, selectedYear]);

    const { income, expense, balance } = useMemo(() => {
        const inc = yearlyExpenses.filter(e => e.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
        const exp = yearlyExpenses.filter(e => e.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
        return { income: inc, expense: exp, balance: inc - exp };
    }, [yearlyExpenses]);

    const expenseOnly = yearlyExpenses.filter(e => e.type === 'expense');
    
    // Category Breakdown for Pie Chart
    const pieData = useMemo(() => {
        const categoryTotals = expenseOnly.reduce((acc, curr) => {
            acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
            return acc;
        }, {});
        return Object.keys(categoryTotals).map(key => ({
            name: key,
            value: categoryTotals[key]
        }));
    }, [expenseOnly]);

    // Monthly Breakdown for Bar Chart
    const monthlyData = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const totals = new Array(12).fill(0);
        
        expenseOnly.forEach(e => {
            const monthIndex = new Date(e.date).getMonth();
            totals[monthIndex] += e.amount;
        });

        return months.map((name, index) => ({
            name,
            amount: totals[index]
        }));
    }, [expenseOnly]);

    // Colors for chart
    const COLORS = ['#4f46e5', '#818cf8', '#38bdf8', '#fbbf24', '#059669', '#cbd5e1', '#f43f5e', '#8b5cf6'];

    if (loading) return <div className="animate-in" style={{ padding: '3rem 0', color: 'var(--text-secondary)' }}>Loading analytical data...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Header with Year Selector */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Calendar className="brand-primary" style={{ color: 'var(--brand-primary)' }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Yearly Summary</h3>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="label-text" style={{ margin: 0 }}>Select Year:</span>
                    <select 
                        className="minimal-input" 
                        style={{ padding: '0.4rem 2rem 0.4rem 1rem', width: 'auto', minWidth: '120px' }}
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                    >
                        {availableYears.map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="stats-grid animate-in delay-1">
                <div className="modern-card">
                    <h3 className="label-text">Yearly Balance</h3>
                    <div className="stat-value">{formatCurrency(balance)}</div>
                </div>
                <div className="modern-card">
                    <h3 className="label-text">Yearly Income</h3>
                    <div className="stat-value" style={{ color: 'var(--accent-green)' }}>{formatCurrency(income)}</div>
                </div>
                <div className="modern-card">
                    <h3 className="label-text">Yearly Outflow</h3>
                    <div className="stat-value" style={{ color: 'var(--text-primary)' }}>{formatCurrency(expense)}</div>
                </div>
            </div>

            {yearlyExpenses.length > 0 ? (
                <div className="animate-in delay-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>
                    
                    {/* Pie Chart: Spending by Category */}
                    <div className="modern-card">
                        <h3 className="label-text" style={{ marginBottom: '1.5rem' }}>Spending Distribution</h3>
                        {pieData.length > 0 ? (
                            <div style={{ height: '300px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            innerRadius={80}
                                            outerRadius={110}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                            cornerRadius={8}
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip 
                                            formatter={(value) => formatCurrency(value)}
                                            contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: '2rem' }}>No expense data for this year.</p>
                        )}
                    </div>

                    {/* Bar Chart: Monthly Trend */}
                    <div className="modern-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <TrendingUp size={18} color="var(--brand-primary)" />
                            <h3 className="label-text" style={{ margin: 0 }}>Monthly Trend</h3>
                        </div>
                        <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                                    <YAxis hide />
                                    <RechartsTooltip 
                                        cursor={{ fill: 'var(--bg-input)', radius: 8 }}
                                        formatter={(value) => formatCurrency(value)}
                                        contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)' }}
                                    />
                                    <Bar dataKey="amount" fill="var(--brand-primary)" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                </div>
            ) : (
                <div className="modern-card animate-in delay-2" style={{ textAlign: 'center', padding: '4rem' }}>
                    <Calendar size={48} color="var(--text-tertiary)" style={{ marginBottom: '1rem' }} />
                    <h3 style={{ color: 'var(--text-secondary)' }}>No records found for {selectedYear}</h3>
                    <p style={{ color: 'var(--text-tertiary)', marginTop: '0.5rem' }}>Start adding your income and expenses to see insights.</p>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
