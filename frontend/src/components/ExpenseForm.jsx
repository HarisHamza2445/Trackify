import React, { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { CheckCircle2, Plus } from 'lucide-react';

const ExpenseForm = () => {
    const { addExpense } = useExpenses();
    const [formData, setFormData] = useState({
        title: '',
        amount: '',
        category: 'Food',
        type: 'expense',
        date: new Date().toISOString().split('T')[0]
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const categories = ['Food', 'Travel', 'Shopping', 'Home', 'Finance', 'Salary', 'Freelance', 'Other'];

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const res = await addExpense(formData);
        if (res.success) {
            setFormData({
                title: '',
                amount: '',
                category: 'Food',
                type: 'expense',
                date: new Date().toISOString().split('T')[0]
            });
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000); // Hide success after 3s
        }
        setLoading(false);
    };

    return (
        <div className="modern-card animate-in delay-3" style={{ position: 'sticky', top: '5.5rem' }}>
            <h3 className="label-text" style={{ paddingLeft: '0.2rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>New Record</h3>
            
            {success && (
                <div className="success-msg">
                    <CheckCircle2 size={16} strokeWidth={2.5} />
                    Transaction saved successfully.
                </div>
            )}
            
            <form onSubmit={handleSubmit}>
                <div style={{ display: 'flex', gap: '1rem' }} className="input-group">
                    <div style={{ flex: 1 }}>
                        <select 
                            name="type" 
                            className="minimal-input" 
                            value={formData.type} 
                            onChange={handleChange}
                        >
                            <option value="expense">Expense (-)</option>
                            <option value="income">Income (+)</option>
                        </select>
                    </div>

                    <div style={{ flex: 1 }}>
                        <input 
                            type="number" 
                            step="0.01" 
                            name="amount" 
                            className="minimal-input" 
                            placeholder="0.00"
                            value={formData.amount}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="input-group">
                    <input 
                        type="text" 
                        name="title" 
                        className="minimal-input" 
                        placeholder="Description"
                        value={formData.title}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div style={{ display: 'flex', gap: '1rem' }} className="input-group">
                    <div style={{ flex: 1 }}>
                        <select 
                            name="category" 
                            className="minimal-input" 
                            value={formData.category} 
                            onChange={handleChange}
                        >
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div style={{ flex: 1 }}>
                        <input 
                            type="date" 
                            name="date" 
                            className="minimal-input" 
                            value={formData.date}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <button 
                    type="submit" 
                    className="btn-modern"
                    disabled={loading}
                    style={{ marginTop: '0.75rem' }}
                >
                    {loading ? 'Processing...' : (
                        <>
                            <Plus size={18} strokeWidth={2.5} /> Add Record
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default ExpenseForm;
