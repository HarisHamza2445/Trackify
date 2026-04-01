# 💳 Trackify – Premium Expense Manager

**Trackify** is a modern, ultra-premium financial dashboard designed to help users track their income, expenses, and overall wealth. Built with a focus on deep visual aesthetics—featuring "Soft Emerald Light" and "Glassmorphic" designs—Trackify turns budgeting into a beautiful and fluid experience.

---

## ✨ Key Features

- **🔐 Secure Authentication**: Full multi-tenant system with JWT-based email and password login. All data is securely bound to individual user accounts.
- **📊 Premium Analytics View**:
    - **Dynamic Donut Charts**: Visualize category spending distributions instantly.
    - **Monthly Area Trends**: Track income vs. outflow over time with sleek, smooth-curve SVG charts.
- **💰 Comprehensive Ledger**: Add transactions categorized dynamically (Food, Travel, Home, Savings, etc.) with real-time balance calculations.
- **🎨 Glassmorphic Interface**: Custom engineered CSS architecture focusing on soft blurs, vibrant hovering glows, and tactile micro-animations.
- **🛠️ Self-Healing Data Backend**: Built on Node.js with automated UTF-8 data structure healing to prevent crash loops and ensure file continuity.

---

## 🛠️ Technology Stack

| Component | Technology | Description |
|-----------|------------|-------------|
| **Frontend** | React (Vite) | High-performance user interfaces |
| **Styling** | Vanilla CSS | Custom design tokens and glass effects |
| **Icons & Charts**| Lucide-React & Recharts | Modern SVG iconography and data visualization |
| **Backend** | Node.js + Express | Lightweight server handling API routing |
| **Security** | JSONWebToken & BcryptJS | Payload encryption and password hashing |
| **Database** | File System (JSON) | Ultra-portable local database system |

---

## 🚀 Getting Started

Follow these instructions to run the project locally.

### 1. Prerequisite
Ensure you have [Node.js](https://nodejs.org/) installed.

### 2. Backend Initialization
The backend server handles all the secure API routes and database storage.

```bash
cd backend
# Install dependencies
npm install
# Start the server (runs on port 5000)
npm start
```

### 3. Frontend Initialization
The frontend server hosts the React application. Open a **new terminal tab**.

```bash
cd frontend
# Install dependencies
npm install
# Start the development server (runs on port 5173)
npm run dev
```

### 4. Create an Account
Open `http://localhost:5173` in your browser. Since Trackify uses a multi-tenant backend, you will first need to create your own secure dashboard by registering a new account.

---

## 📸 Design Philosophy
This project was meticulously designed to break away from "boring" financial tools. By leveraging CSS tokens like `--brand-primary` (Indigo), `--accent-green`, and heavy `-webkit-backdrop-filters`, we achieved an immersive interface that encourages frequent financial check-ins without feeling like a chore.

---
*Built with passion by Haris Hamza.*
