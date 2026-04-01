import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const ExpenseContext = createContext();
const API_URL = '/api/expenses';

export const useExpenses = () => useContext(ExpenseContext);

export const ExpenseProvider = ({ children }) => {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { token, isAuthenticated } = useAuth();

    const fetchExpenses = useCallback(async () => {
        if (!isAuthenticated || !token) {
            setExpenses([]);
            return;
        }

        try {
            setLoading(true);
            const res = await axios.get(API_URL, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = res.data.sort((a, b) => new Date(b.date) - new Date(a.date));
            setExpenses(data);
            setError(null);
        } catch (err) {
            setError('Failed to load expenses');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token, isAuthenticated]);

    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    const addExpense = async (expenseData) => {
        try {
            const res = await axios.post(API_URL, expenseData, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setExpenses(prev => [res.data, ...prev]);
            return { success: true };
        } catch (err) {
            console.error(err);
            return { success: false, error: 'Failed to add' };
        }
    };

    const deleteExpense = async (id) => {
        try {
            await axios.delete(`${API_URL}/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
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
