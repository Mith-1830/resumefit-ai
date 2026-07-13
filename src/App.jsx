import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, FileText, Sparkles, Key, ArrowRight, ShieldAlert, Award, LogOut } from 'lucide-react';
import Settings from './components/Settings';
import ResumeBuilder from './components/ResumeBuilder';
import AtsScoreChecker from './components/AtsScoreChecker';
import Login from './components/Login'; 
import { supabase } from './utils/supabaseClient'; // Connected backend reference
import { getStoredApiKey } from './utils/groq';
import './App.css';

function App() {
  const [user, setUser] = useState(null); 
  const [authLoading, setAuthLoading] = useState(true); // Prevents flash of dashboard content
  const [activeView, setActiveView] = useState('dashboard');
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState('');

  // Read stored Auth state from Supabase on mount
  useEffect(() => {
    // 1. Check current logged-in user active session status
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setUser(session.user);
      setAuthLoading(false); // Done checking initial state
    });

    // 2. Listen natively for updates (Logins, Signouts, Google OAuth callbacks)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false); // Done syncing updates
    });

    return () => subscription.unsubscribe();
  }, []);

  // Read stored Groq API key on mount
  useEffect(() => {
    setApiKey(getStoredApiKey());
  }, []);

  const handleKeySaved = (key) => {
    setApiKey(key);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setActiveView('dashboard'); // Reset workspace view pointer
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'builder':
        return (
          <ResumeBuilder 
            hasApiKey={!!apiKey} 
            openSettings={() => setShowSettings(true)} 
          />
        );
      case 'checker':
        return (
          <AtsScoreChecker 
            hasApiKey={!!apiKey} 
            openSettings={() => setShowSettings(true)} 
          />
        );
      default:
        return (
          <div className="container">
            {/* Hero Section */}
            <div className="hero-section">
              <h1 className="hero-title">Elevate Your Career with ResumeFit AI</h1>
              <p className="hero-subtitle">
                Optimize your professional profile. Build ATS-compliant resumes and audit compatibility scoring in real-time.
              </p>
            </div>

            {/* Warning Banner if API Key is missing */}
            {!apiKey && (
              <div className="alert-box alert-warning" style={{ maxWidth: '800px', margin: '0 auto 2rem' }}>
                <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>API Key Configuration Required:</strong> You haven't added a Groq API key yet. 
                  Both features require a key to function. Click the settings gear above or{' '}
                  <button 
                    onClick={() => setShowSettings(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-warning)',
                      textDecoration: 'underline',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: 'inherit'
                    }}
                  >
                    configure settings key
                  </button>{' '}
                  to paste one.
                </div>
              </div>
            )}

            {/* Dashboard Cards Grid */}
            <div className="dashboard-grid">
              {/* Feature 1: Resume Builder */}
              <div className="glass-card feature-card" onClick={() => setActiveView('builder')}>
                <div className="feature-icon-wrapper">
                  <FileText size={32} />
                </div>
                <h3 className="feature-title">Resume Builder</h3>
                <p className="feature-description">
                  Build an ATS-optimized, clean resume using tailored prompt parameters. Incorporates active verbs, standard section templates, and relevant career keywords automatically.
                </p>
                <span className="feature-link">
                  Launch Builder <ArrowRight size={16} />
                </span>
              </div>

              {/* Feature 2: ATS Checker */}
              <div className="glass-card feature-card" onClick={() => setActiveView('checker')}>
                <div className="feature-icon-wrapper">
                  <Sparkles size={32} />
                </div>
                <h3 className="feature-title">ATS Score Checker</h3>
                <p className="feature-description">
                  Verify your current resume alignment against any target Job Description. Receives a structured category score breakdown, keyword matching, and direct action plans.
                </p>
                <span className="feature-link">
                  Launch Checker <ArrowRight size={16} />
                </span>
              </div>
            </div>

            {/* Why ATS Matters info section */}
            <div className="glass-card" style={{ maxWidth: '800px', margin: '0 auto 4rem', textAlign: 'left' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={20} style={{ color: 'var(--accent-secondary)' }} /> Why optimize for ATS?
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                Over 98% of Fortune 500 companies use Applicant Tracking Systems (ATS) to filter candidate applications before human recruiters see them. Standard templates with graphics, icons, tables, or columns often read as corrupt or scrambled text to ATS engines. ResumeFit AI outputs plain-text layouts and verifies keywords to maximize your candidate match rates.
              </p>
            </div>
          </div>
        );
    }
  };

  // 1. Initial background handshake check is loading
  if (authLoading) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0d0d15', color: '#fff' }}>
        <p style={{ fontSize: '1.1rem', letterSpacing: '0.05em' }}>Loading Secure Session...</p>
      </div>
    );
  }

  // 2. Handshake is complete and user session token does not exist
  if (!user) {
    return <Login onLoginSuccess={(userData) => setUser(userData)} />;
  }

  return (
    <>
      {/* Header */}
      <header className="app-header no-print">
        <div className="container header-content">
          <div className="logo" onClick={() => setActiveView('dashboard')}>
            <span>ResumeFit</span>AI
          </div>
          
          <nav className="nav-links">
            <button 
              className={`nav-btn ${activeView === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveView('dashboard')}
            >
              Dashboard
            </button>
            <button 
              className={`nav-btn ${activeView === 'builder' ? 'active' : ''}`}
              onClick={() => setActiveView('builder')}
            >
              Build Resume
            </button>
            <button 
              className={`nav-btn ${activeView === 'checker' ? 'active' : ''}`}
              onClick={() => setActiveView('checker')}
            >
              ATS Checker
            </button>

            <button 
              className={`icon-btn ${showSettings ? 'active' : ''}`} 
              onClick={() => setShowSettings(true)}
              title="API Settings"
            >
              <SettingsIcon size={20} />
            </button>

            {/* Sign Out Button */}
            <button 
              className="icon-btn" 
              onClick={handleLogout}
              title="Log Out Session"
              style={{ color: '#ff4d4d' }}
            >
              <LogOut size={20} />
            </button>
          </nav>
        </div>
      </header>

      {/* Main Workspace content */}
      <main style={{ flexGrow: 1, paddingBottom: '3rem' }}>
        {renderActiveView()}
      </main>

      {/* Footer */}
      <footer className="app-footer no-print">
        <div className="container">
          <p>
            ResumeFit AI built by MITHUN.R.I
          </p>
        </div>
      </footer>

      {/* Settings Modal overlay */}
      <Settings 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        onKeySaved={handleKeySaved}
      />
    </>
  );
}

export default App;