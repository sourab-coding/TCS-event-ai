import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import CompanyDashboard from './components/CompanyDashboard';
import LandingPage from './components/LandingPage';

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
        <Route path="/dashboard/*" element={<CompanyDashboard />} />
      </Routes>
    </Router>
  )
}

export default App
