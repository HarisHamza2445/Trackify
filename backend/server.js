const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'trackify-secret-key-2024';

const EXPENSES_FILE = path.join(__dirname, 'expenses.json');
const USERS_FILE = path.join(__dirname, 'users.json');

// Middleware
app.use(cors());
app.use(express.json());

// Helper functions (Self-healing data files)
const readData = (file) => {
    try {
        if (!fs.existsSync(file)) {
            fs.writeFileSync(file, JSON.stringify([], null, 2), 'utf8');
            return [];
        }
        const content = fs.readFileSync(file);
        if (content.length === 0) return [];
        
        let text;
        if (content[0] === 0xff && content[1] === 0xfe) { // UTF-16LE
            text = content.toString('utf16le').replace(/^\uFEFF/, '');
        } else {
            text = content.toString('utf8');
        }
        return JSON.parse(text);
    } catch (error) {
        console.error(`Error reading ${file}:`, error);
        return [];
    }
};
const writeData = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');

// Ensure files exist on startup
if (!fs.existsSync(EXPENSES_FILE)) fs.writeFileSync(EXPENSES_FILE, JSON.stringify([], null, 2), 'utf8');
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), 'utf8');

// --- Auth Middleware ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Access denied' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            console.error('JWT Verification Error:', err);
            return res.status(403).json({ error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// --- API Routes (Auth) ---

// Register
app.post('/api/auth/register', [
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
    }

    try {
        const { email, password } = req.body;
        const users = readData(USERS_FILE);
        
        if (users.find(u => u.email === email)) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = { id: Date.now().toString(), email, password: hashedPassword };
        
        users.push(newUser);
        writeData(USERS_FILE, users);

        res.status(201).json({ message: 'Registration successful' });
    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login
app.post('/api/auth/login', [
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').exists().withMessage('Password is required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
    }

    try {
        const { email, password } = req.body;
        const users = readData(USERS_FILE);
        const user = users.find(u => u.email === email);

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, user: { id: user.id, email: user.email } });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});


// --- API Routes (Expenses) ---

app.get('/api/expenses', authenticateToken, (req, res) => {
    try {
        const expenses = readData(EXPENSES_FILE);
        const userExpenses = expenses.filter(e => e.userId === req.user.id);
        res.json(userExpenses);
    } catch (error) {
        console.error('Fetch Expenses Error:', error);
        res.status(500).json({ error: 'Failed to fetch expenses' });
    }
});

app.post('/api/expenses', authenticateToken, (req, res) => {
    try {
        const { title, amount, category, type, date } = req.body;
        if (!title || !amount || !category || !type) {
            return res.status(400).json({ error: 'Missing fields' });
        }

        const expenses = readData(EXPENSES_FILE);
        const newExpense = {
            id: Date.now().toString(),
            userId: req.user.id,
            title,
            amount: parseFloat(amount),
            category,
            type,
            date: date || new Date().toISOString().split('T')[0],
        };

        expenses.push(newExpense);
        writeData(EXPENSES_FILE, expenses);
        res.status(201).json(newExpense);
    } catch (error) {
        console.error('Save Expense Error:', error);
        res.status(500).json({ error: 'Failed to save expense' });
    }
});

app.post('/api/expenses/bulk', authenticateToken, (req, res) => {
    try {
        const items = req.body.expenses;
        if (!Array.isArray(items)) {
            return res.status(400).json({ error: 'Expected an array of expenses' });
        }

        const expenses = readData(EXPENSES_FILE);
        
        const newExpenses = items.map((item, index) => ({
            id: Date.now().toString() + '-' + index,
            userId: req.user.id,
            title: item.title,
            amount: parseFloat(item.amount),
            category: item.category,
            type: item.type,
            date: item.date || new Date().toISOString().split('T')[0],
        }));

        expenses.push(...newExpenses);
        writeData(EXPENSES_FILE, expenses);
        res.status(201).json({ message: `Successfully inserted ${newExpenses.length} records.`, count: newExpenses.length });
    } catch (error) {
        console.error('Bulk Save Error:', error);
        res.status(500).json({ error: 'Failed to save bulk expenses' });
    }
});

app.delete('/api/expenses/:id', authenticateToken, (req, res) => {
    try {
        const expenses = readData(EXPENSES_FILE);
        const expenseIndex = expenses.findIndex(e => e.id === req.params.id && e.userId === req.user.id);
        
        if (expenseIndex === -1) return res.status(404).json({ error: 'Expense not found' });

        expenses.splice(expenseIndex, 1);
        writeData(EXPENSES_FILE, expenses);
        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        console.error('Deletion Error:', error);
        res.status(500).json({ error: 'Deletion failed' });
    }
});

// Deployment Hosting
const frontendDistPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

app.use((req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Trackify Server (Authenticated) running on port ${PORT}`);
});
