import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Activity, ShieldCheck, Settings, Monitor, FileText, CheckCircle, AlertTriangle, Cloud, Server, Database, Lock, Shield, Target, TrendingUp, BarChart2, List } from 'lucide-react';
import { db } from '../../localData';
import PostureOverview from './PostureOverview';
import SecurityScore from './SecurityScore';
import ControlCenter from './ControlCenter';
import ConfigurationHealth from './ConfigurationHealth';
import SecurityBaselines from './SecurityBaselines';
import ControlCoverage from './ControlCoverage';
import PostureFindings from './PostureFindings';
import PostureRecommendations from './PostureRecommendations';
import ConfigurationDrift from './ConfigurationDrift';
import PostureInitiatives from './PostureInitiatives';
import Exceptions from './Exceptions';
import PostureTrends from './PostureTrends';
import Analytics from './Analytics';
import EnvironmentReadiness from './EnvironmentReadiness';
import DataSources from './DataSources';
import PosturePolicies from './PosturePolicies';

export default function SecurityPostureLayout({ orgName }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [score, setScore] = useState({
    overall_score: 84,
    metrics: { critical_findings: 18, high_findings: 47, medium_findings: 132, assets_assessed: 4821, failed_controls: 23 },
    breakdown: { 'Endpoint Security': 84, 'Identity Security': 71, 'Cloud Security': 79, 'Network Security': 82 }
  });

  useEffect(() => {
    const fetchPosture = async () => {
      try {
        const res = await apiFetch(`http://localhost:8011/api/security-posture/score?org_name=${encodeURIComponent(orgName)}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.overall_score !== undefined) {
            setScore({
              overall_score: data.overall_score,
              metrics: data.metrics || { critical_findings: 18, high_findings: 47, medium_findings: 132, assets_assessed: 4821, failed_controls: 23 },
              breakdown: data.breakdown || { 'Endpoint Security': 84, 'Identity Security': 71, 'Cloud Security': 79, 'Network Security': 82 }
            });
            return;
          }
        }
        const { data } = await db.from('posture_metrics').select('*').eq('org_name', orgName).maybeSingle();
        if (data) {
          setScore({
            overall_score: data.overall_score,
            metrics: data.metrics,
            breakdown: data.breakdown
          });
        }
      } catch (err) {
        console.error("Failed to fetch posture metrics:", err);
      }
    };
    fetchPosture();
  }, [orgName]);

  const navGroups = [
    {
      group: "Executive View",
      items: [
        { name: 'Posture Overview', path: '/dashboard/posture', icon: <Activity size={16} /> },
        { name: 'Security Score', path: '/dashboard/posture/score', icon: <Target size={16} /> },
        { name: 'Posture Trends', path: '/dashboard/posture/trends', icon: <TrendingUp size={16} /> },
        { name: 'Analytics', path: '/dashboard/posture/analytics', icon: <BarChart2 size={16} /> },
      ]
    },
    {
      group: "Controls & Hygiene",
      items: [
        { name: 'Control Center', path: '/dashboard/posture/controls', icon: <ShieldCheck size={16} /> },
        { name: 'Control Coverage', path: '/dashboard/posture/coverage', icon: <Monitor size={16} /> },
        { name: 'Configuration Health', path: '/dashboard/posture/health', icon: <Settings size={16} /> },
        { name: 'Security Baselines', path: '/dashboard/posture/baselines', icon: <List size={16} /> },
        { name: 'Configuration Drift', path: '/dashboard/posture/drift', icon: <Cloud size={16} /> },
      ]
    },
    {
      group: "Findings & Risk",
      items: [
        { name: 'Posture Findings', path: '/dashboard/posture/findings', icon: <AlertTriangle size={16} /> },
        { name: 'Recommendations', path: '/dashboard/posture/recommendations', icon: <CheckCircle size={16} /> },
        { name: 'Exceptions', path: '/dashboard/posture/exceptions', icon: <Lock size={16} /> },
        { name: 'Initiatives', path: '/dashboard/posture/initiatives', icon: <Shield size={16} /> },
      ]
    },
    {
      group: "Operations",
      items: [
        { name: 'Environment Readiness', path: '/dashboard/posture/readiness', icon: <Server size={16} /> },
        { name: 'Data Sources', path: '/dashboard/posture/sources', icon: <Database size={16} /> },
        { name: 'Posture Policies', path: '/dashboard/posture/policies', icon: <FileText size={16} /> },
      ]
    }
  ];

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 64px)', background: '#09090b', fontFamily: '"Inter", sans-serif', color: '#e4e4e7', margin: '-48px -64px' }}>
      
      {/* Secondary Sidebar */}
      <div style={{ width: 280, borderRight: '1px solid rgba(255, 255, 255, 0.05)', background: '#09090b', display: 'flex', flexDirection: 'column' }}>
        
        {/* Top Header / Score Summary */}
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <div style={{ color: '#a1a1aa', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
            Overall Posture Score
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 36, fontWeight: 800, color: '#fff', letterSpacing: '-1px' }}>
              {score ? score.overall_score : '--'}
            </span>
            <span style={{ color: '#71717a', fontSize: 16, fontWeight: 500 }}>/ 100</span>
          </div>
          {score && (
            <div style={{ color: '#34d399', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
              ↑ +2.1% from last 30 days
            </div>
          )}
        </div>

        {/* Navigation Groups */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px' }}>
          {navGroups.map((group, i) => (
            <div key={i} style={{ marginBottom: 24 }}>
              <div style={{ padding: '0 12px', color: '#71717a', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                {group.group}
              </div>
              {group.items.map(item => {
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    style={{
                      width: '100%',
                      background: isActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                      color: isActive ? '#fff' : '#a1a1aa',
                      border: 'none',
                      padding: '10px 12px',
                      borderRadius: 8,
                      fontSize: 14,
                      fontWeight: isActive ? 600 : 500,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      textAlign: 'left'
                    }}
                    onMouseOver={(e) => !isActive && (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)')}
                    onMouseOut={(e) => !isActive && (e.currentTarget.style.background = 'transparent')}
                  >
                    <div style={{ color: isActive ? '#3b82f6' : '#71717a' }}>{item.icon}</div>
                    {item.name}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', background: '#09090b' }}>
        <Routes>
          <Route path="/" element={<PostureOverview orgName={orgName} scoreData={score} />} />
          <Route path="/score" element={<SecurityScore orgName={orgName} />} />
          <Route path="/controls" element={<ControlCenter orgName={orgName} />} />
          <Route path="/coverage" element={<ControlCoverage orgName={orgName} />} />
          <Route path="/health" element={<ConfigurationHealth orgName={orgName} />} />
          <Route path="/baselines" element={<SecurityBaselines orgName={orgName} />} />
          <Route path="/drift" element={<ConfigurationDrift orgName={orgName} />} />
          <Route path="/findings" element={<PostureFindings orgName={orgName} />} />
          <Route path="/recommendations" element={<PostureRecommendations orgName={orgName} />} />
          <Route path="/exceptions" element={<Exceptions orgName={orgName} />} />
          <Route path="/initiatives" element={<PostureInitiatives orgName={orgName} />} />
          <Route path="/trends" element={<PostureTrends orgName={orgName} />} />
          <Route path="/analytics" element={<Analytics orgName={orgName} />} />
          <Route path="/readiness" element={<EnvironmentReadiness orgName={orgName} />} />
          <Route path="/sources" element={<DataSources orgName={orgName} />} />
          <Route path="/policies" element={<PosturePolicies orgName={orgName} />} />
        </Routes>
      </div>

    </div>
  );
}
