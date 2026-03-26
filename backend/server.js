const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(cors());
app.use(express.json());

// Initialize data.json if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

// Helper to read data
const readData = () => {
    const data = fs.readFileSync(DATA_FILE);
    return JSON.parse(data);
};

// Helper to write data
const writeData = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// --- API Routes ---

// Get all expenses
app.get('/api/expenses', (req, res) => {
    try {
        const expenses = readData();
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read expenses' });
    }
});

// Add a new expense
app.post('/api/expenses', (req, res) => {
    try {
        const { title, amount, category, type, date } = req.body;
        
        if (!title || !amount || !category || !type) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const expenses = readData();
        const newExpense = {
            id: Date.now().toString(),
            title,
            amount: parseFloat(amount),
            category,
            type, // 'income' or 'expense'
            date: date || new Date().toISOString().split('T')[0],
        };

        expenses.push(newExpense);
        writeData(expenses);
        
        res.status(201).json(newExpense);
    } catch (error) {
        res.status(500).json({ error: 'Failed to save expense' });
    }
});

// Delete an expense
app.delete('/api/expenses/:id', (req, res) => {
    try {
        const expenses = readData();
        const updatedExpenses = expenses.filter(exp => exp.id !== req.params.id);
        
        if (expenses.length === updatedExpenses.length) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        writeData(updatedExpenses);
        res.json({ message: 'Expense deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete expense' });
    }
});

// --- Deployment Hosting ---
// Serve static frontend files from 'frontend/dist' when in production
const frontendDistPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

// Catch-all to route any other request to the React index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Unified Server running on port ${PORT}`);
});
