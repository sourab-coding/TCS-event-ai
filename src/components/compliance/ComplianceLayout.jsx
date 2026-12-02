import React from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, FileCheck, CheckSquare, Database, AlertCircle, RefreshCw, FileText, XCircle, FileSearch, Calendar, GitMerge, Brain, Activity, Settings } from 'lucide-react';
import ComplianceOverview from './ComplianceOverview';
import ControlCenter from './ControlCenter';
import Frameworks from './Frameworks';
import EvidenceCenter from './EvidenceCenter';
import ComplianceFindings from './ComplianceFindings';
import Remediation from './Remediation';
import AIIntelligence from './AIIntelligence';
import CrossFramework from './CrossFramework';
import AuditCenter from './AuditCenter';
import Policies from './Policies';
import Exceptions from './Exceptions';
import ComplianceCalendar from './ComplianceCalendar';

const ComplianceLayout = ({ orgName }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const navGroups = [
    {
      title: 'Compliance',
      items: [
        { name: 'Compliance Overview', path: '/dashboard/compliance', icon: <Activity size={16} /> },
        { name: 'Frameworks', path: '/dashboard/compliance/frameworks', icon: <FileCheck size={16} /> },
        { name: 'Cross-Framework', path: '/dashboard/compliance/mapping', icon: <GitMerge size={16} /> }
      ]
    },
    {
      title: 'Controls & Evidence',
      items: [
        { name: 'Control Center', path: '/dashboard/compliance/controls', icon: <CheckSquare size={16} /> },
        { name: 'Evidence Center', path: '/dashboard/compliance/evidence', icon: <Database size={16} /> },
        { name: 'Policies', path: '/dashboard/compliance/policies', icon: <FileText size={16} /> }
      ]
    },
    {
      title: 'Insights & Actions',
      items: [
        { name: 'Compliance Findings', path: '/dashboard/compliance/findings', icon: <AlertCircle size={16} /> },
        { name: 'Remediation', path: '/dashboard/compliance/remediation', icon: <RefreshCw size={16} /> },
        { name: 'Exceptions', path: '/dashboard/compliance/exceptions', icon: <XCircle size={16} /> },
        { name: 'AI Intelligence', path: '/dashboard/compliance/intelligence', icon: <Brain size={16} /> }
      ]
    },
    {
      title: 'Audit & Tracking',
      items: [
        { name: 'Audit Center', path: '/dashboard/compliance/audits', icon: <FileSearch size={16} /> },
        { name: 'Compliance Calendar', path: '/dashboard/compliance/calendar', icon: <Calendar size={16} /> }
      ]
    }
  ];

  return (
    <div style={{ display: 'flex', gap: 24, height: '100%' }}>
      
      {/* Sidebar Navigation */}
      <div className="no-scrollbar" style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 24, overflowY: 'auto', paddingRight: 8 }}>
        {navGroups.map((group, i) => (
          <div key={group.title} style={{ animation: `fadeIn 0.3s ease ${i * 0.1}s both` }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, paddingLeft: 12 }}>
              {group.title}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {group.items.map(item => {
                const isActive = currentPath === item.path || (item.path === '/dashboard/compliance' && currentPath === '/dashboard/compliance/');
                return (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.path)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 12,
                      padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
                      background: isActive ? 'rgba(10, 132, 255, 0.1)' : 'transparent',
                      color: isActive ? '#0A84FF' : '#a1a1aa',
                      fontSize: 13, fontWeight: isActive ? 600 : 500,
                      transition: 'all 0.2s', textAlign: 'left', width: '100%'
                    }}
                    onMouseOver={e => { if(!isActive) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#fff'; } }}
                    onMouseOut={e => { if(!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#a1a1aa'; } }}
                  >
                    {item.icon} {item.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="no-scrollbar" style={{ flex: 1, minWidth: 0, background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflowY: 'auto' }}>
        <Routes>
          <Route path="/" element={<ComplianceOverview orgName={orgName} />} />
          <Route path="/controls" element={<ControlCenter orgName={orgName} />} />
          <Route path="/frameworks" element={<Frameworks orgName={orgName} />} />
          <Route path="/evidence" element={<EvidenceCenter orgName={orgName} />} />
          <Route path="/findings" element={<ComplianceFindings orgName={orgName} />} />
          <Route path="/remediation" element={<Remediation orgName={orgName} />} />
          <Route path="/intelligence" element={<AIIntelligence orgName={orgName} />} />
          <Route path="/mapping" element={<CrossFramework orgName={orgName} />} />
          <Route path="/audits" element={<AuditCenter orgName={orgName} />} />
          <Route path="/policies" element={<Policies orgName={orgName} />} />
          <Route path="/exceptions" element={<Exceptions orgName={orgName} />} />
          <Route path="/calendar" element={<ComplianceCalendar orgName={orgName} />} />
          <Route path="*" element={<PlaceholderView title="Module under development" />} />
        </Routes>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

const PlaceholderView = ({ title }) => (
  <div style={{ padding: 60, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', animation: 'slideUpFade 0.6s ease both' }}>
    <Settings size={48} color="#3f3f46" style={{ marginBottom: 24 }} />
    <h3 style={{ color: '#fff', fontSize: 24, fontWeight: 700, margin: '0 0 12px 0' }}>{title}</h3>
    <p style={{ color: '#a1a1aa', fontSize: 16, maxWidth: 500 }}>This specific compliance module is currently being built in Phase 2.</p>
  </div>
);

export default ComplianceLayout;
