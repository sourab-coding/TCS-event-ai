import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import CaseQueue from './CaseQueue';
import CaseDetail from './CaseDetail';
import CaseAnalytics from './CaseAnalytics';
import PlaybookEngine from '../agentic/PlaybookEngine';
import { Layers, CheckCircle, History, Zap, Archive, Activity } from 'lucide-react';

const CasesLayout = ({ orgName }) => {
  const location = useLocation();

  const navItems = [
    { path: '/dashboard/cases', label: 'Case Queue', icon: <Layers size={16} /> },
    { path: '/dashboard/cases/my-cases', label: 'My Cases', icon: <CheckCircle size={16} /> },
    { path: '/dashboard/cases/playbooks', label: 'SOAR Playbooks', icon: <Zap size={16} /> },
    { path: '/dashboard/cases/analytics', label: 'Analytics', icon: <Activity size={16} /> },
    { path: '/dashboard/cases/closed', label: 'Closed Cases', icon: <Archive size={16} /> }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Module Header / Sub-navigation */}
      <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: '#09090b', flexShrink: 0 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Case Management & SOAR</h1>
        <p style={{ color: '#a1a1aa', fontSize: 14, margin: '0 0 24px 0' }}>Investigation hub, evidence tracking, and orchestration playbooks.</p>
        
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
          {navItems.map(item => {
            // Precise active logic: if path exactly matches or we are in a sub-case but the item is Case Queue
            const isActive = location.pathname === item.path || 
              (item.path === '/dashboard/cases' && location.pathname.match(/^\/dashboard\/cases\/[a-f0-9-]+$/i));
            
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: 'none',
                  color: isActive ? '#fff' : '#a1a1aa',
                  background: isActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                  border: '1px solid',
                  borderColor: isActive ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                  transition: 'all 0.2s'
                }}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', background: '#09090b', padding: 32 }}>
        <Routes>
          <Route path="/" element={<CaseQueue orgName={orgName} />} />
          <Route path="/:id" element={<CaseDetail />} />
          
          <Route path="/my-cases" element={<CaseQueue filter="my-cases" orgName={orgName} />} />
          <Route path="/closed" element={<CaseQueue filter="closed" orgName={orgName} />} />
          
          <Route path="/playbooks" element={<PlaybookEngine orgName={orgName} />} />
          <Route path="/analytics" element={<CaseAnalytics />} />
        </Routes>
      </div>
    </div>
  );
};

export default CasesLayout;
