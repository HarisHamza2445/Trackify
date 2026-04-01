import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Login from './components/Login';
import Register from './components/Register';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ExpenseProvider } from './context/ExpenseContext';
import { LayoutGrid, List, User, Activity, LogOut } from 'lucide-react';
import './index.css';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--text-tertiary)' }}>Loading session...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

const Navbar = () => {
  const { logout, user, isAuthenticated } = useAuth();
  const location = useLocation();
  const activeTab = location.pathname === '/' ? 'dashboard' : 'transactions';

  if (!isAuthenticated) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
          <Link to="/" className="nav-brand">
            <div className="brand-icon">
              <Activity size={16} color="white" strokeWidth={2.5} />
            </div>
            Trackify
          </Link>
          
          <div className="nav-links">
            <Link 
              to="/" 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            >
              <LayoutGrid size={18} /> Dashboard
            </Link>
            <Link 
              to="/transactions" 
              className={`nav-item ${activeTab === 'transactions' ? 'active' : ''}`}
            >
              <List size={18} /> Transactions
            </Link>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="nav-user" title={user?.email || 'User'}>
             <User size={18} color="var(--text-secondary)" />
          </div>
          <button onClick={logout} className="btn-ghost" title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
};

const MainApp = () => {
  const location = useLocation();
  const activeTab = location.pathname === '/' ? 'dashboard' : 'transactions';

  return (
    <div className="page-wrapper animate-in">
      <header className="page-header">
        <h2>{activeTab === 'dashboard' ? 'Financial Overview' : 'Transaction History'}</h2>
        <p className="subtitle">
          {activeTab === 'dashboard' ? 'Monitor your wealth and track your daily spending.' : 'A detailed ledger of all activity.'}
        </p>
      </header>

      <main style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
        <Routes>
          <Route path="/" element={
            <>
              <Dashboard />
              <div className="dashboard-layout animate-in delay-2">
                <ExpenseForm />
                <ExpenseList />
              </div>
            </>
          } />
          <Route path="/transactions" element={
            <div className="animate-in delay-1" style={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
                <ExpenseList />
            </div>
          } />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ExpenseProvider>
        <Router>
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/*" element={
              <ProtectedRoute>
                <MainApp />
              </ProtectedRoute>
            } />
          </Routes>
        </Router>
      </ExpenseProvider>
    </AuthProvider>
  );
}

export default App;
