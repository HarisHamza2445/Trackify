import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const ExpenseContext = createContext();
const API_URL = '/api/expenses';

export const useExpenses = () => useContext(ExpenseContext);

export const ExpenseProvider = ({ children }) => {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch initial expenses
    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        try {
            setLoading(true);
            const res = await axios.get(API_URL);
            // Sort by date descending
            const data = res.data.sort((a, b) => new Date(b.date) - new Date(a.date));
            setExpenses(data);
            setError(null);
        } catch (err) {
            setError('Failed to load expenses');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const addExpense = async (expenseData) => {
        try {
            const res = await axios.post(API_URL, expenseData);
            setExpenses(prev => [res.data, ...prev]);
            return { success: true };
        } catch (err) {
            console.error(err);
            return { success: false, error: 'Failed to add' };
        }
    };

    const deleteExpense = async (id) => {
        try {
            await axios.delete(`${API_URL}/${id}`);
            setExpenses(prev => prev.filter(exp => exp.id !== id));
            return { success: true };
        } catch (err) {
            console.error(err);
            return { success: false, error: 'Failed to delete' };
        }
    };

    const getTotals = () => {
        const income = expenses.filter(e => e.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
        const expense = expenses.filter(e => e.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
        return {
            income,
            expense,
            balance: income - expense
        };
    };

    return (
        <ExpenseContext.Provider value={{
            expenses,
            loading,
            error,
            addExpense,
            deleteExpense,
            getTotals,
            refresh: fetchExpenses
        }}>
            {children}
        </ExpenseContext.Provider>
    );
};
