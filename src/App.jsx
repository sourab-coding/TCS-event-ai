import React, { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PlatformAuth from './components/PlatformAuth'
import { auth, destination } from './session'
import CompanyDashboard from './components/CompanyDashboard';
import LandingPage from './components/LandingPage';

function WorkspaceGate({ onboarding = false }) {
  const location = useLocation();
  const [state, setState] = useState({});
  useEffect(() => {
    let active = true;
    auth('me').then(account => active && setState({ account }))
      .catch(error => active && setState({ error }));
    return () => { active = false; };
  }, [onboarding]);
  const next = onboarding ? destination(location.search) : location.pathname + location.search;
  const search = '?next=' + encodeURIComponent(next);
  if (state.error?.status === 401) return <Navigate to={'/login' + search} replace />;
  if (state.error) return <p role="alert">Could not reach the local account service. Refresh to retry.</p>;
  if (!state.account) return <p>Opening workspace…</p>;
  if (!state.account.workspace_id) return onboarding ? <PlatformAuth /> : <Navigate to={'/workspace' + search} replace />;
  return onboarding ? <Navigate to={next} replace /> : <CompanyDashboard account={state.account} />;
}

function App() {
  useEffect(() => {
    const applyTheme = (theme) => {
      if (theme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    };
    
    // Initial load
    applyTheme(localStorage.getItem('fw_theme') || 'dark');
    
    // Listen for changes from AppearanceSettings
    const handleThemeChange = (e) => applyTheme(e.detail);
    window.addEventListener('theme-changed', handleThemeChange);
    
    return () => window.removeEventListener('theme-changed', handleThemeChange);
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public SaaS Landing */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PlatformAuth key="login" />} />
        <Route path="/register" element={<PlatformAuth key="register" />} />
        <Route path="/workspace" element={<WorkspaceGate key="onboarding" onboarding />} />
        <Route path="/dashboard/*" element={<WorkspaceGate key="dashboard" />} />
      </Routes>
    </Router>
  )
}

export default App
