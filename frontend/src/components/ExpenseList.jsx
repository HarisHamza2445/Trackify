import React from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { X, Inbox } from 'lucide-react';

const ExpenseList = () => {
    const { expenses, deleteExpense, loading } = useExpenses();

    if (loading) return null;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    return (
        <div className="modern-card">
            <h3 className="label-text" style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Ledger</h3>
            
            {expenses.length === 0 ? (
                <div style={{ 
                    padding: '3rem 2rem', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    border: '1px dashed var(--border-light)',
                    borderRadius: 'var(--radius-lg)',
                    marginTop: '0.5rem'
                }}>
                    <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
                        <Inbox size={28} color="var(--text-tertiary)" strokeWidth={1.5} />
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 500, marginBottom: '0.25rem' }}>It's quiet here.</p>
                    <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', textAlign: 'center' }}>Transactions will appear once added successfully.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '500px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                    {expenses.map((expense) => (
                        <div key={expense.id} className="list-item">
                            <div>
                                <h4 className="item-title">{expense.title}</h4>
                                <div className="item-meta">
                                    <span>{expense.category}</span>
                                    <span>·</span>
                                    <span>{expense.date}</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                                <span className="item-amount" style={{ 
                                    color: expense.type === 'income' ? 'var(--accent-green)' : 'var(--text-primary)'
                                }}>
                                    {expense.type === 'income' ? '+' : '-'}{formatCurrency(expense.amount)}
                                </span>
                                
                                <button 
                                    onClick={() => deleteExpense(expense.id)}
                                    className="btn-ghost"
                                    aria-label="Remove"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ExpenseList;
