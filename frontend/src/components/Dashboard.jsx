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
import { Calendar, TrendingUp, TrendingDown, Database } from 'lucide-react';

const Dashboard = () => {
    const { expenses, loading, seedDemoData } = useExpenses();
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [selectedMonth, setSelectedMonth] = useState('All');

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

    const monthsList = [
        { value: 'All', label: 'All Year' },
        { value: '0', label: 'January' }, { value: '1', label: 'February' }, 
        { value: '2', label: 'March' }, { value: '3', label: 'April' },
        { value: '4', label: 'May' }, { value: '5', label: 'June' },
        { value: '6', label: 'July' }, { value: '7', label: 'August' },
        { value: '8', label: 'September' }, { value: '9', label: 'October' },
        { value: '10', label: 'November' }, { value: '11', label: 'December' }
    ];

    // Filter expenses (Year + Month)
    const filteredExpenses = useMemo(() => {
        return expenses.filter(e => {
            const date = new Date(e.date);
            const matchesYear = date.getFullYear().toString() === selectedYear;
            const matchesMonth = selectedMonth === 'All' || date.getMonth().toString() === selectedMonth;
            return matchesYear && matchesMonth;
        });
    }, [expenses, selectedYear, selectedMonth]);

    // Data specifically for BarChart (Always shows full year trend regardless of month filter)
    const yearlyExpenses = useMemo(() => {
        return expenses.filter(e => new Date(e.date).getFullYear().toString() === selectedYear);
    }, [expenses, selectedYear]);

    const fullPrevYearExpenses = useMemo(() => {
        return expenses.filter(e => new Date(e.date).getFullYear().toString() === (parseInt(selectedYear) - 1).toString());
    }, [expenses, selectedYear]);

    // Prev Year Expenses for YoY logic
    const prevYearExpenses = useMemo(() => {
        return expenses.filter(e => {
            const date = new Date(e.date);
            const matchesYear = date.getFullYear().toString() === (parseInt(selectedYear) - 1).toString();
            const matchesMonth = selectedMonth === 'All' || date.getMonth().toString() === selectedMonth;
            return matchesYear && matchesMonth;
        });
    }, [expenses, selectedYear, selectedMonth]);

    // Current Totals
    const { income, expense, balance } = useMemo(() => {
        const inc = filteredExpenses.filter(e => e.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
        const exp = filteredExpenses.filter(e => e.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
        return { income: inc, expense: exp, balance: inc - exp };
    }, [filteredExpenses]);

    // Previous Totals
    const { prevIncome, prevExpense, prevBalance } = useMemo(() => {
        const inc = prevYearExpenses.filter(e => e.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
        const exp = prevYearExpenses.filter(e => e.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
        return { prevIncome: inc, prevExpense: exp, prevBalance: inc - exp };
    }, [prevYearExpenses]);

    const calculateYoY = (current, previous) => {
        if (previous === 0 && current === 0) return null;
        if (previous === 0) return { val: 100, isPositive: current > 0 };
        const percent = ((current - previous) / previous) * 100;
        return { val: percent.toFixed(1), isPositive: percent >= 0 };
    };

    const YoYBadge = ({ data, invertColors }) => {
        if (!data) return <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>No prior data</span>;
        
        // If invertColors is true (like for expenses), an increase is "bad" (red).
        let isGood = data.isPositive;
        if (invertColors) isGood = !isGood;

        const color = isGood ? 'var(--accent-green)' : '#ef4444';
        const Icon = data.isPositive ? TrendingUp : TrendingDown;

        return (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', fontWeight: 600, color }}>
                <Icon size={14} /> {Math.abs(data.val)}% vs last yr
            </span>
        );
    };

    // Category Breakdown for Pie Chart
    const expenseOnly = filteredExpenses.filter(e => e.type === 'expense');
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

    // Monthly Breakdown for Dual Bar Chart (Current vs Previous Year)
    const monthlyData = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentTotals = new Array(12).fill(0);
        const prevTotals = new Array(12).fill(0);
        
        yearlyExpenses.filter(e => e.type === 'expense').forEach(e => {
            const monthIndex = new Date(e.date).getMonth();
            currentTotals[monthIndex] += e.amount;
        });

        fullPrevYearExpenses.filter(e => e.type === 'expense').forEach(e => {
            const monthIndex = new Date(e.date).getMonth();
            prevTotals[monthIndex] += e.amount;
        });

        return months.map((name, index) => ({
            name,
            currentAmount: currentTotals[index],
            prevAmount: prevTotals[index]
        }));
    }, [yearlyExpenses, fullPrevYearExpenses]);

    // Colors for chart
    const COLORS = ['#4f46e5', '#818cf8', '#38bdf8', '#fbbf24', '#059669', '#cbd5e1', '#f43f5e', '#8b5cf6'];

    if (loading) return <div className="animate-in" style={{ padding: '3rem 0', color: 'var(--text-secondary)' }}>Loading analytical data...</div>;

    // --- EMPTY STATE (DEMO DATA GENERATOR) ---
    if (expenses.length === 0) {
        return (
            <div className="modern-card animate-in delay-2" style={{ textAlign: 'center', padding: '5rem 2rem', marginTop: '2rem' }}>
                <div style={{ background: 'var(--bg-input)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
                    <Database size={40} color="var(--brand-primary)" />
                </div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>Welcome to Trackify!</h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto 2.5rem', lineHeight: '1.6' }}>
                    Your ledger is currently completely clean. You can start adding transactions manually, or if you'd like to explore the full power of Trackify's analytical engine instantly, generate some demo data.
                </p>
                <button onClick={seedDemoData} className="btn-modern" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '0.8rem 2rem', fontSize: '1.05rem' }}>
                    <TrendingUp size={20} /> Generate Demo Analytics
                </button>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Header with Year/Month Selectors */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Calendar className="brand-primary" style={{ color: 'var(--brand-primary)' }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Financial Analytics</h3>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    
                    <select 
                        className="minimal-input" 
                        style={{ padding: '0.4rem 2rem 0.4rem 1rem', width: 'auto', minWidth: '140px' }}
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                    >
                        {monthsList.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>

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
                    <h3 className="label-text">Net Balance</h3>
                    <div className="stat-value">{formatCurrency(balance)}</div>
                </div>
                <div className="modern-card">
                    <h3 className="label-text">Total Income</h3>
                    <div className="stat-value" style={{ color: 'var(--accent-green)' }}>{formatCurrency(income)}</div>
                </div>
                <div className="modern-card">
                    <h3 className="label-text">Total Outflow</h3>
                    <div className="stat-value" style={{ color: 'var(--text-primary)' }}>{formatCurrency(expense)}</div>
                </div>
            </div>

            {filteredExpenses.length > 0 ? (
                <div className="animate-in delay-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>
                    
                    {/* Pie Chart: Spending by Category */}
                    <div className="modern-card">
                        <h3 className="label-text" style={{ marginBottom: '1.5rem' }}>Category Heatmap</h3>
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
                            <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: '2rem' }}>No expense data for this period.</p>
                        )}
                    </div>

                    {/* Bar Chart: Yearly Trend Context */}
                    <div className="modern-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <TrendingUp size={18} color="var(--brand-primary)" />
                            <h3 className="label-text" style={{ margin: 0 }}>Yearly Burn Rate Comparison</h3>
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
                                    <Bar dataKey="prevAmount" name={`${parseInt(selectedYear) - 1}`} fill="var(--text-tertiary)" radius={[6, 6, 0, 0]} opacity={0.5} />
                                    <Bar dataKey="currentAmount" name={`${selectedYear}`} fill="var(--brand-primary)" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                </div>
            ) : (
                <div className="modern-card animate-in delay-2" style={{ textAlign: 'center', padding: '4rem' }}>
                    <Calendar size={48} color="var(--text-tertiary)" style={{ marginBottom: '1rem' }} />
                    <h3 style={{ color: 'var(--text-secondary)' }}>No records discovered</h3>
                    <p style={{ color: 'var(--text-tertiary)', marginTop: '0.5rem' }}>Change the date filters or add new transactions.</p>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
