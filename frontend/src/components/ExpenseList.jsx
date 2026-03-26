import React from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Trash2, BoxSelect } from 'lucide-react';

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
        <div className="modern-card" style={{ padding: '2rem 1.5rem', height: '100%' }}>
            <h3 className="label-text" style={{ paddingLeft: '0.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Recent Ledger</h3>
            
            {expenses.length === 0 ? (
                <div style={{ 
                    padding: '4rem 2rem', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    border: '2px dashed var(--border-light)',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--bg-input)',
                    marginTop: '0.5rem'
                }}>
                    <div style={{ background: '#fff', padding: '1rem', borderRadius: '12px', marginBottom: '1rem', boxShadow: 'var(--shadow-sm)' }}>
                        <BoxSelect size={32} color="var(--brand-primary)" strokeWidth={1.5} />
                    </div>
                    <p style={{ color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.25rem' }}>No records found</p>
                    <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem', textAlign: 'center' }}>Transactions will automatically populate here.</p>
                </div>
            ) : (
                <div className="ledger-container">
                    {expenses.map((expense) => (
                        <div key={expense.id} className="list-item">
                            <div>
                                <h4 className="item-title">{expense.title}</h4>
                                <div className="item-meta">
                                    <span className="badge">{expense.category}</span>
                                    <span>·</span>
                                    <span>{expense.date}</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                <span className="item-amount" style={{ 
                                    color: expense.type === 'income' ? 'var(--accent-green)' : 'var(--text-primary)'
                                }}>
                                    {expense.type === 'income' ? '+' : '-'}{formatCurrency(expense.amount)}
                                </span>
                                
                                <button 
                                    onClick={() => deleteExpense(expense.id)}
                                    className="btn-ghost"
                                    aria-label="Remove"
                                    title="Delete Record"
                                >
                                    <Trash2 size={18} />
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
