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

    const seedDemoData = async () => {
        try {
            setLoading(true);
            const demoExpenses = [];
            const categories = {
                expense: ['Food', 'Travel', 'Home', 'Bills', 'Shopping', 'Entertainment', 'Savings'],
                income: ['Salary', 'Freelance', 'Investments']
            };
            const currentYear = new Date().getFullYear();
            
            // Generate for previous year and current year
            for (let year = currentYear - 1; year <= currentYear; year++) {
                for (let month = 0; month <= 11; month++) {
                    // Add monthly salary
                    demoExpenses.push({
                        title: 'Monthly Salary',
                        amount: Math.floor(Math.random() * (8500 - 6000) + 6000),
                        category: 'Salary',
                        type: 'income',
                        date: new Date(year, month, 1).toISOString().split('T')[0]
                    });
                    
                    // Add rent
                    demoExpenses.push({
                        title: 'Monthly Rent',
                        amount: 1500,
                        category: 'Home',
                        type: 'expense',
                        date: new Date(year, month, 2).toISOString().split('T')[0]
                    });

                    // Add 3-5 random expenses per month
                    const numExpenses = Math.floor(Math.random() * 3) + 3;
                    for (let i = 0; i < numExpenses; i++) {
                        const cat = categories.expense[Math.floor(Math.random() * categories.expense.length)];
                        demoExpenses.push({
                            title: `${cat} generic`,
                            amount: Math.floor(Math.random() * (400 - 20) + 20),
                            category: cat,
                            type: 'expense',
                            date: new Date(year, month, Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0]
                        });
                    }
                }
            }

            // Post to bulk endpoint
            await axios.post('/api/expenses/bulk', { expenses: demoExpenses }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            // Refresh local state
            await fetchExpenses();
            return { success: true };
        } catch (err) {
            console.error(err);
            return { success: false, error: 'Failed to seed data' };
        } finally {
            setLoading(false);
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
            refresh: fetchExpenses,
            seedDemoData
        }}>
            {children}
        </ExpenseContext.Provider>
    );
};
