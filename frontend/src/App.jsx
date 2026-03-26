import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import { LayoutGrid, List, User, Activity } from 'lucide-react';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div>
      {/* Premium Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
            {/* Brand Logo */}
            <a href="#" className="nav-brand" onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}>
              <div className="brand-icon">
                <Activity size={16} color="white" strokeWidth={2.5} />
              </div>
              Trackify
            </a>
            
            {/* Nav Pill Links */}
            <div className="nav-links">
              <a 
                className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} 
                onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}
              >
                <LayoutGrid size={18} /> Dashboard
              </a>
              <a 
                className={`nav-item ${activeTab === 'activity' ? 'active' : ''}`} 
                onClick={(e) => { e.preventDefault(); setActiveTab('activity'); }}
              >
                <List size={18} /> Transactions
              </a>
            </div>
          </div>

          <div className="nav-user">
             <User size={18} color="var(--text-secondary)" />
          </div>
        </div>
      </nav>

      <div className="page-wrapper animate-in">
        <header className="page-header">
          <h2>{activeTab === 'dashboard' ? 'Financial Overview' : 'Transaction History'}</h2>
          <p className="subtitle">
            {activeTab === 'dashboard' ? 'Monitor your wealth and track your daily spending.' : 'A detailed ledger of all imported activities.'}
          </p>
        </header>

        <main style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {activeTab === 'dashboard' ? (
              <>
                <Dashboard />
                <div className="dashboard-layout animate-in delay-2">
                  <ExpenseForm />
                  <ExpenseList />
                </div>
              </>
          ) : (
              <div className="animate-in delay-1" style={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
                  <ExpenseList />
              </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
