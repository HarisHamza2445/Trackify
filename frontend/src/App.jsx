import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import { Home, Activity, User, Briefcase } from 'lucide-react';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div>
      {/* Vercel-Style Top Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
            {/* Brand */}
            <a href="#" className="nav-brand" onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}>
              <div style={{ width: '24px', height: '24px', background: 'var(--text-primary)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Briefcase size={14} color="white" />
              </div>
              Trackify
            </a>
            
            {/* Nav Links */}
            <div className="nav-links">
              <a 
                className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} 
                onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}
              >
                <Home size={16} /> Dashboard
              </a>
              <a 
                className={`nav-item ${activeTab === 'activity' ? 'active' : ''}`} 
                onClick={(e) => { e.preventDefault(); setActiveTab('activity'); }}
              >
                <Activity size={16} /> Activity
              </a>
            </div>
          </div>

          {/* User Profile / Settings */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
             {/* Feedback button removed as requested */}
             <div className="nav-user" style={{ cursor: 'pointer' }}>
               <User size={16} color="var(--text-secondary)" />
             </div>
          </div>
        </div>
      </nav>

      {/* Main Page Content */}
      <div className="page-wrapper animate-in">
        <header className="page-header">
          <h2>{activeTab === 'dashboard' ? 'Overview' : 'Recent Activity'}</h2>
          <p className="subtitle">
            {activeTab === 'dashboard' ? 'Your finances, beautifully tracked.' : 'Detailed transaction ledger.'}
          </p>
        </header>

        <main style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {activeTab === 'dashboard' ? (
              <>
                <Dashboard />
                <div className="dashboard-layout animate-in delay-2">
                  <div>
                    <ExpenseForm />
                  </div>
                  <div>
                    <ExpenseList />
                  </div>
                </div>
              </>
          ) : (
              <div className="animate-in delay-1" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
                  <ExpenseList />
              </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
