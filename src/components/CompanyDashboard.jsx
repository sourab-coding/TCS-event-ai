import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Navigate, useNavigate, Routes, Route, Link, useLocation, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ShieldCheck, Code, Activity, Settings, MessageSquare, ShieldAlert, Globe, Zap, Cpu, Monitor, FileText, Share2, Search, CheckCircle2, Copy, Key, Terminal, Server, Smartphone, Shield, BarChart3, LayoutGrid, History, Link as LinkIcon, ChevronDown, Moon, Sun, LogOut, AlertTriangle, Lightbulb, Layers, TestTube } from 'lucide-react';
import { db } from '../localData';
import { TopNavBar } from './TopNavBar';
import { CyberGlobe } from './CyberGlobe';
import IntegrationsLayout from './integrations/IntegrationsLayout';
import AgenticMitigation from './agentic/AgenticMitigation';
import AdvancedDetectionRules from './agentic/DetectionRules';
import ThreatIntel from './agentic/ThreatIntel';
import ThreatHunting from './agentic/ThreatHunting';
import SecurityPostureLayout from './posture/SecurityPostureLayout';
import ComplianceLayout from './compliance/ComplianceLayout';
import SettingsLayout from './settings/SettingsLayout';
import PlatformHistory from './PlatformHistory';
import GSAPTransition from './GSAPTransition';
import CasesLayout from './cases/CasesLayout';


const ToastContainer = () => {
  const [toasts, setToasts] = React.useState([]);

  React.useEffect(() => {
    const handleToast = (e) => {
      const id = Date.now();
      setToasts(prev => [...prev, { id, message: e.detail }]);
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    };
    window.addEventListener('show-toast', handleToast);
    return () => window.removeEventListener('show-toast', handleToast);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div style={{ position: 'fixed', bottom: 32, right: 32, display: 'flex', flexDirection: 'column', gap: 12, zIndex: 9999 }}>
      {toasts.map(t => (
        <div key={t.id} style={{ 
          background: 'rgba(28, 28, 30, 0.95)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 159, 10, 0.3)',
          padding: '16px 24px', borderRadius: 12, color: '#fff', fontSize: 14, fontWeight: 500, boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', gap: 12, animation: 'slideUpFade 0.3s ease both'
        }}>
          <ShieldAlert size={18} color="#FF9F0A" />
          {t.message}
        </div>
      ))}
    </div>
  );
};

const CompanyDashboard = () => {

  const navigate = useNavigate();
  const location = useLocation();
  const orgName = 'FyreWall Demo';
  const region = location.state?.region || localStorage.getItem('currentRegion') || 'ap-south-1';
  
  const [apiKey, setApiKey] = useState('fw_live_' + orgName.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + Math.random().toString(36).substring(2, 8));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setApiKey('fw_live_' + orgName.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + Math.random().toString(36).substring(2, 8));
  }, [orgName]);

  const navItems = [
    { path: '/dashboard', label: 'SOC Overview', icon: <Activity size={18} /> },
    { path: '/dashboard/alerts', label: 'Threat Alerts', icon: <ShieldAlert size={18} /> },
    { path: '/dashboard/cases', label: 'Case Management', icon: <Layers size={18} /> },
    { path: '/dashboard/ai-mitigation', label: 'Agentic Mitigation', icon: <Cpu size={18} /> },
    { path: '/dashboard/posture', label: 'Security Posture', icon: <Activity size={18} /> },
    { path: '/dashboard/compliance', label: 'Compliance', icon: <FileText size={18} /> },
    { path: '/dashboard/integrations', label: 'Integrations', icon: <Code size={18} /> },
    { path: '/dashboard/history', label: 'Platform History', icon: <History size={18} /> },
    { path: '/dashboard/settings', label: 'Settings', icon: <Settings size={18} /> }
  ];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#09090b', color: '#e4e4e7', fontFamily: '"Inter", sans-serif', overflow: 'hidden', position: 'relative' }}>
      
      <style>{`
        .fw-sidebar {
          width: 72px;
          transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          overflow-x: hidden;
          z-index: 100;
          background: #09090b;
          border-right: 1px solid rgba(255,255,255,0.05);
          display: flex;
          flex-direction: column;
          white-space: nowrap;
        }
        .fw-sidebar:hover {
          width: 260px;
          box-shadow: 20px 0 50px rgba(0,0,0,0.5);
        }
        .fw-nav-text {
          opacity: 0;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: inline-block;
          margin-left: 16px;
          pointer-events: none;
          transform: translateX(-10px);
        }
        .fw-sidebar:hover .fw-nav-text {
          opacity: 1;
          pointer-events: auto;
          transform: translateX(0);
        }
        .fw-logo-text {
          opacity: 0;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          margin-left: 16px;
          transform: translateX(-10px);
        }
        .fw-sidebar:hover .fw-logo-text {
          opacity: 1;
          transform: translateX(0);
        }
        .fw-soc-btn-text {
          display: none;
        }
        .fw-sidebar:hover .fw-soc-btn-text {
          display: inline;
        }
        
        .fw-nav-item {
          display: flex;
          align-items: center;
          padding: 14px 16px;
          border-radius: 12px;
          text-decoration: none;
          color: #a1a1aa;
          font-weight: 500;
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
          margin-bottom: 4px;
          animation: slideInLeft 0.5s ease backwards;
        }
        
        .fw-nav-item:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.05);
          transform: translateX(4px);
        }
        
        .fw-nav-item.active {
          color: #fff;
          background: linear-gradient(90deg, rgba(10, 132, 255, 0.15) 0%, rgba(10, 132, 255, 0) 100%);
          font-weight: 600;
        }
        
        .fw-nav-item.active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          height: 60%;
          width: 3px;
          background: #0A84FF;
          border-radius: 0 4px 4px 0;
          box-shadow: 0 0 10px #0A84FF;
        }
        
        .fw-icon-wrapper {
          min-width: 24px;
          display: flex;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        
        .fw-nav-item:hover .fw-icon-wrapper {
          transform: scale(1.15) rotate(-5deg);
          color: #0A84FF;
        }
        
        .fw-nav-item.active .fw-icon-wrapper {
          color: #0A84FF;
        }

        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        .fw-main-area {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        
        .fw-topbar-mobile {
          display: none;
        }

        .fw-dashboard-content {
          flex: 1;
          padding: 48px 64px;
          overflow-y: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
          overscroll-behavior: none;
        }
        .fw-dashboard-content::-webkit-scrollbar {
          display: none;
        }

        .mobile-menu-btn {
          display: none;
          background: transparent;
          border: none;
          color: #fff;
          cursor: pointer;
        }
        
        /* Responsive Overrides */
        .fw-flex-responsive {
          display: flex;
          gap: 24px;
        }
        
        @media (max-width: 1024px) {
          .fw-flex-responsive {
            flex-direction: column;
          }
          .fw-dashboard-content {
            padding: 24px 32px;
          }
        }
        
        @media (max-width: 768px) {
          .fw-topbar-mobile {
            display: flex;
            height: 64px;
            min-height: 64px;
            border-bottom: 1px solid rgba(255,255,255,0.05);
            align-items: center;
            justify-content: space-between;
            padding: 0 24px;
            background: rgba(9, 9, 11, 0.8);
            backdrop-filter: blur(8px);
            z-index: 10;
          }
          .fw-sidebar {
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            transform: translateX(-100%);
            width: 260px;
          }
          .fw-sidebar.mobile-open {
             transform: translateX(0);
             box-shadow: 20px 0 50px rgba(0,0,0,0.5);
          }
          .fw-sidebar.mobile-open .fw-nav-text, 
          .fw-sidebar.mobile-open .fw-logo-text {
             opacity: 1;
             pointer-events: auto;
             transform: translateX(0);
          }
          .fw-sidebar.mobile-open .fw-soc-btn-text {
             display: inline;
          }
          .mobile-menu-btn {
            display: block;
          }
          .fw-dashboard-content {
            padding: 16px;
          }
        }
        
        @keyframes slideUpFade {
          from { opacity: inherit; }
          to { opacity: inherit; }
        }
        @keyframes pulseGlow {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
      `}</style>

      <div className={`fw-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div onClick={() => navigate('/')} style={{ padding: '24px', display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', minHeight: 72, cursor: 'pointer' }}>
          <div style={{ background: 'linear-gradient(135deg, #FF453A 0%, #FF9F0A 100%)', minWidth: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(255, 69, 58, 0.3)' }}><ShieldCheck size={16} color="#fff" strokeWidth={2.5} /></div>
          <div className="fw-logo-text">
            <div style={{ fontWeight: 800, fontSize: 18, color: '#fff', letterSpacing: '-0.5px' }}>FyreWall</div>
            <div style={{ fontSize: 10, color: '#0A84FF', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Enterprise SOC</div>
          </div>
        </div>

        <div style={{ padding: '24px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path || (location.pathname.startsWith(item.path) && item.path !== '/dashboard');
            
              return (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  onClick={() => setMobileMenuOpen(false)} 
                  className={`fw-nav-item ${isActive ? 'active' : ''}`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="fw-icon-wrapper">{item.icon}</div>
                  <span className="fw-nav-text">{item.label}</span>
                </Link>
              );
          })}
        </div>
      </div>

      <div className="fw-main-area">
        {/* Only render topbar on mobile for the hamburger menu */}
        <div className="fw-topbar-mobile">
          <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(true)}>Menu</button>
        </div>

        <TopNavBar />

        <div className="fw-dashboard-content">
            <GSAPTransition>
              <Routes>
                <Route path="/" element={<Overview apiKey={apiKey} orgName={orgName} region={region} />} />
                <Route path="/alerts/*" element={<ThreatAlertsLayout orgName={orgName} />} />
                <Route path="/ai-mitigation/*" element={<AgenticMitigation orgName={orgName} />} />
                <Route path="/posture/*" element={<SecurityPostureLayout orgName={orgName} />} />
                <Route path="/cases/*" element={<CasesLayout orgName={orgName} />} />
                <Route path="/compliance/*" element={<ComplianceLayout orgName={orgName} />} />
                <Route path="/integrations/*" element={<IntegrationsLayout orgName={orgName} apiKey={apiKey} />} />
                <Route path="/history" element={<PlatformHistory />} />
                <Route path="/settings/*" element={<SettingsLayout orgName={orgName} region={region} apiKey={apiKey} />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </GSAPTransition>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

const Overview = ({ apiKey, orgName, region }) => {
  const navigate = useNavigate();
  const [activeThreats, setActiveThreats] = useState(0);
  const [totalEvents, setTotalEvents] = useState(0);
  const [hasTelemetry, setHasTelemetry] = useState(false);
  const [postureScore, setPostureScore] = useState(0);
  const [financialSaved, setFinancialSaved] = useState(0);
  const [mitigationsCount, setMitigationsCount] = useState(0);
  const [backendOnline, setBackendOnline] = useState(false);
  
  // Real-time metrics from specialized backend APIs
  const [openCasesCount, setOpenCasesCount] = useState(0);
  
  // Real-time graph data for 2 systems
  const [graphs, setGraphs] = useState({
    alerts: Array(24).fill(0),
    mitigations: Array(24).fill(0)
  });

  const [mapView, setMapView] = useState('node');

  // Data fetching hook
  React.useEffect(() => {
    let isMounted = true;
    
    const fetchTelemetry = async () => {
      try {
        // Parallel queries to SQLite and Backend API endpoints
        const [
          alertsResult,
          actionsResult,
          postureMetricResult,
          backendPostureResult,
          backendCasesResult
        ] = await Promise.allSettled([
          db.from('security_alerts').select('created_at, status, auto_mitigated').eq('org_name', orgName),
          db.from('mitigation_actions').select('created_at').eq('org_name', orgName),
          db.from('posture_metrics').select('overall_score').eq('org_name', orgName).maybeSingle(),
          fetch(`http://localhost:8011/api/security-posture/score_detail?org_name=${encodeURIComponent(orgName)}`),
          fetch(`http://localhost:8011/api/cases?org_name=${encodeURIComponent(orgName)}`)
        ]);

        if (!isMounted) return;

        // 1. Process Posture Score
        let calculatedScore = 100;
        if (backendPostureResult.status === 'fulfilled' && backendPostureResult.value.ok) {
          try {
            const pData = await backendPostureResult.value.json();
            if (pData && (pData.overall !== undefined || pData.overall_score !== undefined)) {
              calculatedScore = pData.overall !== undefined ? pData.overall : pData.overall_score;
              setBackendOnline(true);
            }
          } catch (e) {}
        } else if (postureMetricResult.status === 'fulfilled' && postureMetricResult.value.data?.overall_score) {
          calculatedScore = postureMetricResult.value.data.overall_score;
        }
        setPostureScore(calculatedScore);

        // 4. Process Cases Queue
        if (backendCasesResult.status === 'fulfilled' && backendCasesResult.value.ok) {
          try {
            const cData = await backendCasesResult.value.json();
            if (Array.isArray(cData)) {
              const active = cData.filter(c => !['Closed', 'Resolved', 'False Positive'].includes(c.status));
              setOpenCasesCount(active.length);
              setBackendOnline(true);
            }
          } catch (e) {}
        }

        // 5. Process Security Alerts & Mitigations
        const validAlerts = alertsResult.status === 'fulfilled' ? (alertsResult.value.data || []) : [];
        const validActions = actionsResult.status === 'fulfilled' ? (actionsResult.value.data || []) : [];
        
        const isTelemetryConnected = (validAlerts.length > 0) || (validActions.length > 0);
        setHasTelemetry(isTelemetryConnected);

        if (!isTelemetryConnected) {
          // New project initially has 0 values across all modules until API connection
          setActiveThreats(0);
          setTotalEvents(0);
          setMitigationsCount(0);
          setFinancialSaved(0);
          setPostureScore(0);
          setOpenCasesCount(0);
        } else {
          const openThreats = validAlerts.filter(a => ['OPEN', 'IN_PROGRESS'].includes(a.status)).length;
          setActiveThreats(openThreats);
          setTotalEvents(validAlerts.length + validActions.length);

          const totalMitigated = validAlerts.filter(a => a.auto_mitigated).length + validActions.length;
          setMitigationsCount(totalMitigated);
          setFinancialSaved(totalMitigated * 15000);
        }

        // 6. Process 24h Activity Graph
        const now = Date.now();
        const oneHour = 3600000;
        
        const processBuckets = (items) => {
           const buckets = Array(24).fill(0);
           if (!items || items.length === 0) return buckets;
           items.forEach(item => {
              const diff = now - new Date(item.created_at).getTime();
              const hourIndex = Math.floor(diff / oneHour);
              if (hourIndex >= 0 && hourIndex < 24) {
                 buckets[23 - hourIndex]++;
              }
           });
           
           const max = Math.max(...buckets, 0);
           if (max === 0) return buckets;
           return buckets.map(val => (val / max) * 100);
        };

        setGraphs({ 
           alerts: processBuckets(validAlerts), 
           mitigations: processBuckets(validActions) 
        });

      } catch (err) {
        console.error("Error fetching Overview telemetry:", err);
      }
    };

    fetchTelemetry();

    const timer = setInterval(fetchTelemetry, 3000);
    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, [orgName]);

  const getRegionName = (r) => {
    const map = {
      'ap-south-1': 'Asia Pacific (Mumbai)',
      'us-east-1': 'US East (N. Virginia)',
      'eu-central-1': 'Europe (Frankfurt)'
    };
    return map[r] || 'Unknown Region';
  };

  const MiniChart = ({ title, data, warningColor }) => (
    <div 
      onClick={() => {
        if (title.includes('Alerts')) navigate('/dashboard/alerts');
        if (title.includes('Mitigations')) navigate('/dashboard/ai-mitigation');
      }}
      style={{ flex: 1, minWidth: 300, height: 240, background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', cursor: 'pointer', transition: 'transform 0.2s' }}
      onMouseOver={e=>e.currentTarget.style.transform='translateY(-2px)'}
      onMouseOut={e=>e.currentTarget.style.transform='none'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h4 style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#e4e4e7', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{title}</h4>
        <div style={{ display: 'flex', gap: 12, fontSize: 10, fontWeight: 600, color: '#71717a' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: warningColor }}/> VOLUME</div>
        </div>
      </div>
      
      {/* CSS Bar Chart */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: 4, minHeight: 140, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 8 }}>
        {data.map((val, i) => {
          const isError = val > 80;
          const isWarn = val > 50 && val <= 80;
          let color = '#3f3f46'; // default dormant
          if (val > 0) {
            color = isError ? '#ef4444' : isWarn ? warningColor : '#34d399';
          }
          return (
            <div key={i} style={{ flex: 1, background: color, height: `${val}%`, minHeight: 2, borderRadius: '2px 2px 0 0', transition: 'height 0.3s ease' }} />
          );
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 10, color: '#71717a', fontFamily: '"JetBrains Mono", monospace' }}>
        <span>T-24h</span>
        <span>Live</span>
      </div>
    </div>
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: 0 }}>{orgName}</h1>
        {hasTelemetry ? (
          <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.2)', padding: '6px 14px', borderRadius: 20 }}>
            <span style={{ color: '#34d399', fontSize: 12, fontWeight: 700, letterSpacing: '0.5px' }}>TELEMETRY SYNCHRONIZED</span>
          </div>
        ) : (
          <div 
            onClick={() => navigate('/dashboard/connect')}
            style={{ display: 'flex', alignItems: 'center', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '6px 14px', borderRadius: 20, cursor: 'pointer' }}
            title="Click to connect project via API"
          >
            <span style={{ color: '#F59E0B', fontSize: 12, fontWeight: 700, letterSpacing: '0.5px' }}>AWAITING API CONNECTION</span>
          </div>
        )}
      </div>
      <p style={{ color: '#a1a1aa', fontSize: 15, marginBottom: 20 }}>Central unified security operations command center and autonomous threat defense.</p>

      {/* New Project Zero-State Notice */}
      {!hasTelemetry && (
        <div style={{
          background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.1) 0%, rgba(14, 165, 233, 0.08) 100%)',
          border: '1px solid rgba(245, 158, 11, 0.25)',
          borderRadius: 12,
          padding: '16px 20px',
          marginBottom: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16
        }}>
          <div>
            <div style={{ color: '#fff', fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
              New Project Initialized (Metrics at 0)
            </div>
            <div style={{ color: '#a1a1aa', fontSize: 13 }}>
              All threat counters and security metrics are held at 0. Connect your website or server using your FyreWall API Key to begin streaming live protection telemetry.
            </div>
          </div>
          <button 
            onClick={() => navigate('/dashboard/connect')}
            style={{
              background: '#0A84FF',
              color: '#fff',
              border: 'none',
              padding: '10px 18px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'opacity 0.2s'
            }}
            onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
            onMouseOut={e => e.currentTarget.style.opacity = '1'}
          >
            Connect via API
          </button>
        </div>
      )}

      {/* Top Section: Top-Level Metrics & Main Canvas */}
      <div className="fw-flex-responsive" style={{ marginBottom: 32 }}>
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* System Status */}
            <div 
              onClick={() => navigate('/dashboard/posture/score')}
              style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20, cursor: 'pointer', transition: 'background 0.2s' }}
              onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} 
              onMouseOut={e=>e.currentTarget.style.background='#121214'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ background: hasTelemetry ? 'rgba(52, 211, 153, 0.1)' : 'rgba(245, 158, 11, 0.1)', color: hasTelemetry ? '#34d399' : '#F59E0B', padding: 6, borderRadius: 6 }}>
                  <CheckCircle2 size={16} />
                </div>
                <h3 style={{ margin: 0, color: '#fff', fontSize: 14 }}>System Status</h3>
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, color: hasTelemetry ? '#34d399' : '#F59E0B' }}>
                {hasTelemetry ? 'Operational' : 'Awaiting Connection'}
              </div>
            </div>

            {/* Posture Score */}
            <div 
              onClick={() => navigate('/dashboard/posture/score')}
              style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20, cursor: 'pointer', transition: 'background 0.2s' }}
              onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} 
              onMouseOut={e=>e.currentTarget.style.background='#121214'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ background: 'rgba(10, 132, 255, 0.1)', color: '#0A84FF', padding: 6, borderRadius: 6 }}><Shield size={16} /></div>
                <h3 style={{ margin: 0, color: '#fff', fontSize: 14 }}>Security Posture</h3>
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#0A84FF' }}>{postureScore}/100</div>
            </div>

            {/* Active Threats */}
            <div 
              onClick={() => navigate('/dashboard/alerts')}
              style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20, cursor: 'pointer', transition: 'background 0.2s' }}
              onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} 
              onMouseOut={e=>e.currentTarget.style.background='#121214'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: 6, borderRadius: 6 }}><ShieldAlert size={16} /></div>
                <h3 style={{ margin: 0, color: '#fff', fontSize: 14 }}>Active Threats</h3>
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: activeThreats > 0 ? '#ef4444' : '#fff' }}>{activeThreats}</div>
            </div>

            {/* Financial Impact Saved */}
            <div 
              onClick={() => navigate('/dashboard/ai-mitigation/performance')}
              style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20, cursor: 'pointer', transition: 'background 0.2s' }}
              onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} 
              onMouseOut={e=>e.currentTarget.style.background='#121214'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ background: 'rgba(191, 90, 242, 0.1)', color: '#BF5AF2', padding: 6, borderRadius: 6 }}><BarChart3 size={16} /></div>
                <h3 style={{ margin: 0, color: '#fff', fontSize: 14 }}>Financial Saved</h3>
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#BF5AF2' }}>${financialSaved.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div style={{ 
          flex: 2, 
          background: '#09090b',
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: 12,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          minHeight: 280
        }}>
          <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, overflow: 'hidden', background: '#121214', zIndex: 10 }}>
            <div onClick={() => setMapView('node')} style={{ padding: '8px 12px', borderRight: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', color: mapView === 'node' ? '#fff' : '#a1a1aa', background: mapView === 'node' ? 'rgba(255,255,255,0.1)' : 'transparent', transition: 'all 0.2s' }}><Activity size={16} /></div>
            <div onClick={() => setMapView('globe')} style={{ padding: '8px 12px', cursor: 'pointer', color: mapView === 'globe' ? '#fff' : '#a1a1aa', background: mapView === 'globe' ? 'rgba(255,255,255,0.1)' : 'transparent', transition: 'all 0.2s' }}><Globe size={16} /></div>
          </div>
          
          {mapView === 'node' ? (
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, width: 380, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', padding: 22 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 16 }}>
                <div style={{ background: hasTelemetry ? '#064e3b' : '#451a03', border: `1px solid ${hasTelemetry ? '#059669' : '#d97706'}`, width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Settings size={22} color={hasTelemetry ? "#34d399" : "#F59E0B"} />
                </div>
                <div>
                  <div style={{ color: '#fff', fontSize: 15, fontWeight: 700 }}>Telemetry Ingest Engine</div>
                  <div style={{ color: hasTelemetry ? '#34d399' : '#F59E0B', fontSize: 12, fontWeight: 600 }}>
                    {hasTelemetry ? 'Active & Ingesting' : 'Awaiting API Stream'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }}>
                <div><span style={{ color: '#71717a' }}>Region:</span> <div style={{ color: '#e4e4e7', fontWeight: 600, marginTop: 2 }}>{getRegionName(region)}</div></div>
                <div><span style={{ color: '#71717a' }}>SOC Cases:</span> <div style={{ color: '#30D158', fontWeight: 700, marginTop: 2 }}>{openCasesCount} Open</div></div>
              </div>
            </div>
          ) : (
            <div style={{ position: 'absolute', inset: 0, cursor: 'grab' }} onMouseDown={e => e.currentTarget.style.cursor='grabbing'} onMouseUp={e => e.currentTarget.style.cursor='grab'}>
              <CyberGlobe activeAlert={null} region={region} />
            </div>
          )}
        </div>
      </div>

      {/* Cross-Module Quick Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { title: 'Incident Queue', value: `${openCasesCount} Cases`, sub: 'Active Investigations', path: '/dashboard/cases', color: '#FF9F0A', icon: <Layers size={18} color="#FF9F0A" /> },
          { title: 'Autonomous Defense', value: `${mitigationsCount} Actions`, sub: 'Zero-Touch Response', path: '/dashboard/ai-mitigation', color: '#30D158', icon: <Cpu size={18} color="#30D158" /> }
        ].map(card => (
          <div 
            key={card.title} 
            onClick={() => navigate(card.path)}
            style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '16px 20px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            onMouseOver={e=>{ e.currentTarget.style.background='rgba(255,255,255,0.02)'; e.currentTarget.style.transform='translateY(-2px)' }}
            onMouseOut={e=>{ e.currentTarget.style.background='#121214'; e.currentTarget.style.transform='none' }}
          >
            <div>
              <div style={{ color: '#71717a', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>{card.title}</div>
              <div style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>{card.value}</div>
              <div style={{ color: card.color, fontSize: 12, fontWeight: 500, marginTop: 4 }}>{card.sub}</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 10 }}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Platform Module Gateways */}
      <div style={{ marginBottom: 40 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#e4e4e7', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <LayoutGrid size={16} color="#0A84FF" /> Central Intelligence Modules
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
          {[
            { title: 'Agentic Hub', sub: 'Threat Simulations', path: '/dashboard/ai-mitigation/simulation', icon: <ShieldCheck size={24} color="#30D158" />, bg: 'rgba(48,209,88,0.1)', border: 'rgba(48,209,88,0.2)' }
          ].map((item) => (
            <div 
              key={item.title} 
              onClick={() => navigate(item.path)}
              style={{ background: '#121214', padding: 20, borderRadius: 12, border: `1px solid ${item.border}`, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }} 
              onMouseOver={e=>{e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow=`0 10px 20px ${item.bg}`;}} 
              onMouseOut={e=>{e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none';}}
            >
              <div style={{ background: item.bg, padding: 12, borderRadius: 10 }}>{item.icon}</div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{item.title}</div>
                <div style={{ fontSize: 13, color: '#71717a' }}>{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Telemetry Streams */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#fff' }}>Live Network Telemetry</h3>
          <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: 6, fontSize: 12, color: '#a1a1aa' }}>Last 24 hours</div>
        </div>
        
        <div style={{ display: 'flex', gap: 16, overflowX: 'auto' }}>
          <MiniChart title="Security Alerts Logged" data={graphs.alerts} warningColor="#fbbf24" />
          <MiniChart title="Agentic Mitigations Executed" data={graphs.mitigations} warningColor="#8b5cf6" />
        </div>
      </div>

    </div>
  );
};

const ThreatAlertsLayout = ({ orgName }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { name: 'Alert Feed', path: '/dashboard/alerts' },
    { name: 'Incidents', path: '/dashboard/alerts/incidents' },
    { name: 'Threat Intel', path: '/dashboard/alerts/intel' },
    { name: 'Threat Hunting', path: '/dashboard/alerts/hunting' },
    { name: 'MITRE ATT&CK', path: '/dashboard/alerts/mitre' },
    { name: 'Detection Rules', path: '/dashboard/alerts/rules' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Apple-style Segmented Control */}
      <div style={{ 
        display: 'flex', gap: 8, padding: '4px', background: 'rgba(28, 28, 30, 0.5)', 
        backdropFilter: 'blur(20px)', borderRadius: 12, marginBottom: 24, width: 'fit-content',
        border: '1px solid rgba(255, 255, 255, 0.04)', animation: 'slideUpFade 0.6s ease both',
        overflowX: 'auto', maxWidth: '100vw'
      }}>
        {tabs.map((tab) => {
          const isActive = location.pathname.startsWith(tab.path) && 
            (tab.path !== '/dashboard/alerts' || location.pathname === '/dashboard/alerts');
          return (
            <button
              key={tab.name}
              onClick={() => navigate(tab.path)}
              style={{
                background: isActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                color: isActive ? '#fff' : '#98989D',
                border: 'none',
                padding: '8px 16px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: isActive ? 600 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.name}
            </button>
          );
        })}
      </div>

      <div>
        <Routes>
          <Route path="/" element={<AlertFeed orgName={orgName} />} />
          <Route path="/detail/:id" element={<AlertDetail />} />
          <Route path="/incidents" element={<Incidents orgName={orgName} />} />
          <Route path="/incidents/:id" element={<IncidentDetail />} />
          <Route path="/intel" element={<ThreatIntel orgName={orgName} />} />
          <Route path="/hunting" element={<ThreatHunting orgName={orgName} />} />
          <Route path="/mitre" element={<MitreAttackMap />} />
          <Route path="/rules" element={<AdvancedDetectionRules orgName={orgName} />} />
          <Route path="/rules/new" element={<RuleBuilder />} />
          <Route path="/rules/:id" element={<RuleDetail />} />
        </Routes>
      </div>
    </div>
  );
};

const AlertFeed = ({ orgName }) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {

    
    const fetchAlerts = async () => {
      try {
        const { data, error } = await db
          .from('security_alerts')
          .select('*')
          .eq('org_name', orgName)
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        setAlerts(data || []);
      } catch (err) {
        console.error("Error fetching alerts:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAlerts();

    const timer = setInterval(fetchAlerts, 3000);
    return () => {
      clearInterval(timer);
    };
  }, [orgName]);

  const filteredAlerts = alerts.filter(a => {
    if (severityFilter !== 'ALL' && a.severity !== severityFilter) return false;
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (a.rule_description?.toLowerCase().includes(q) || 
              a.source_ip?.toLowerCase().includes(q) || 
              a.agent_name?.toLowerCase().includes(q) ||
              a.mitre_technique?.toLowerCase().includes(q));
    }
    return true;
  });

  const criticalCount = alerts.filter(a => a.severity === 'CRITICAL' && (a.status === 'OPEN' || a.status === 'IN_PROGRESS')).length;
  const falsePositiveRate = alerts.length > 0 ? ((alerts.filter(a => a.status === 'FALSE_POSITIVE').length / alerts.length) * 100).toFixed(1) : '0.0';
  
  // Dynamic MTTR Calculation
  const calculateMTTR = () => {
    const mitigatedAlerts = alerts.filter(a => a.status === 'MITIGATED' && a.responded_at);
    if (mitigatedAlerts.length === 0) return 'N/A';

    const totalMs = mitigatedAlerts.reduce((sum, a) => {
      return sum + (new Date(a.responded_at).getTime() - new Date(a.created_at).getTime());
    }, 0);

    const avgMs = totalMs / mitigatedAlerts.length;
    if (avgMs < 60000) return `${Math.floor(avgMs / 1000)}s`;
    
    const mins = Math.floor(avgMs / 60000);
    const secs = Math.floor((avgMs % 60000) / 1000);
    return `${mins}m ${secs}s`;
  };

  const mttr = calculateMTTR();

  // Apple-style color palette
  const getSeverityStyle = (sev) => {
    switch (sev) {
      case 'CRITICAL': return { bg: 'rgba(255, 69, 58, 0.15)', text: '#FF453A' }; // Apple Red
      case 'HIGH': return { bg: 'rgba(255, 159, 10, 0.15)', text: '#FF9F0A' };    // Apple Orange
      case 'MEDIUM': return { bg: 'rgba(255, 214, 10, 0.15)', text: '#FFD60A' };   // Apple Yellow
      case 'LOW': return { bg: 'rgba(10, 132, 255, 0.15)', text: '#0A84FF' };      // Apple Blue
      default: return { bg: 'rgba(152, 152, 157, 0.15)', text: '#98989D' };        // Apple System Gray
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingRight: 8, paddingBottom: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', animation: 'slideUpFade 0.6s ease both' }}>
        <div>
          <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Threat Alerts</h1>
          <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400 }}>Real-time security event feed from Wazuh SIEM.</p>
        </div>
      </div>

      {/* Apple-style Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, animation: 'slideUpFade 0.6s ease 0.1s both' }}>
        {[
          { label: 'Total Alerts', value: alerts.length, icon: ShieldAlert, color: '#fff' },
          { label: 'Critical Open', value: criticalCount, icon: Zap, color: '#FF453A' },
          { label: 'Avg MTTR', value: mttr, icon: Activity, color: '#30D158' }, // Apple Green
          { label: 'False Positives', value: `${falsePositiveRate}%`, icon: FileText, color: '#98989D' },
        ].map((m, i) => (
          <div key={i} style={{ 
            background: 'rgba(28, 28, 30, 0.5)', 
            backdropFilter: 'blur(20px)', 
            border: '1px solid rgba(255, 255, 255, 0.04)', 
            borderRadius: 16, 
            padding: '20px 24px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <m.icon size={16} color={m.color} style={{ opacity: 0.8 }} />
              <div style={{ color: '#98989D', fontSize: 14, fontWeight: 500 }}>{m.label}</div>
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, color: m.color, letterSpacing: '-0.5px' }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Apple-style Filters */}
      <div style={{ display: 'flex', gap: 12, animation: 'slideUpFade 0.6s ease 0.2s both' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <input 
            type="text" 
            placeholder="Search rules, IPs, or agents..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ 
              width: '100%', background: 'rgba(118, 118, 128, 0.15)', border: 'none', color: '#fff', 
              padding: '12px 20px', borderRadius: 12, fontSize: 15, outline: 'none', boxSizing: 'border-box',
              backdropFilter: 'blur(10px)', transition: 'background 0.2s'
            }}
            onFocus={(e) => e.target.style.background = 'rgba(118, 118, 128, 0.25)'}
            onBlur={(e) => e.target.style.background = 'rgba(118, 118, 128, 0.15)'}
          />
        </div>
        <select 
          value={severityFilter} 
          onChange={(e) => setSeverityFilter(e.target.value)}
          style={{ 
            background: 'rgba(118, 118, 128, 0.15)', border: 'none', color: '#fff', 
            padding: '0 20px', borderRadius: 12, fontSize: 14, fontWeight: 500, outline: 'none', cursor: 'pointer',
            backdropFilter: 'blur(10px)', appearance: 'none', minWidth: 140, textAlign: 'center'
          }}
        >
          <option value="ALL">All Severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        <select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ 
            background: 'rgba(118, 118, 128, 0.15)', border: 'none', color: '#fff', 
            padding: '0 20px', borderRadius: 12, fontSize: 14, fontWeight: 500, outline: 'none', cursor: 'pointer',
            backdropFilter: 'blur(10px)', appearance: 'none', minWidth: 140, textAlign: 'center'
          }}
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="MITIGATED">Mitigated</option>
        </select>
      </div>

      {/* Apple-style List */}
      <div style={{ 
        background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)', 
        border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, overflow: 'hidden', 
        display: 'flex', flexDirection: 'column', animation: 'slideUpFade 0.6s ease 0.3s both',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)', flexShrink: 0, paddingBottom: 20
      }}>
        {/* Header */}
        <div style={{ 
          display: 'flex', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', 
          fontSize: 13, fontWeight: 600, color: '#98989D', textTransform: 'uppercase', letterSpacing: '0.5px' 
        }}>
          <div style={{ width: 110 }}>Severity</div>
          <div style={{ width: 70, textAlign: 'center' }}>Risk</div>
          <div style={{ flex: 2 }}>Description & Context</div>
          <div style={{ flex: 1.5 }}>MITRE Tactic</div>
          <div style={{ flex: 1 }}>Source IP / Geo</div>
          <div style={{ flex: 1 }}>Agent / OS</div>
          <div style={{ width: 130 }}>Status</div>
          <div style={{ width: 80, textAlign: 'right' }}>Time</div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {loading ? (
            <div style={{ padding: 60, textAlign: 'center', color: '#98989D', fontWeight: 500 }}>Loading live telemetry...</div>
          ) : filteredAlerts.length === 0 ? (
            <div style={{ padding: 80, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(48, 209, 88, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                <ShieldCheck size={32} color="#30D158" />
              </div>
              <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Workspace is Secure</h3>
              <p style={{ color: '#98989D', fontSize: 15 }}>No active threats detected in your environment.</p>
            </div>
          ) : (
            filteredAlerts.map((alert, i) => {
              const sevStyle = getSeverityStyle(alert.severity);
              const date = new Date(alert.created_at);
              return (
                <div 
                  key={alert.id}
                  onClick={() => navigate(`/dashboard/alerts/detail/${alert.id}`)}
                  style={{ 
                    display: 'flex', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.03)', 
                    cursor: 'pointer', animation: `slideUpFade 0.4s ease ${0.3 + (i * 0.05)}s both`, alignItems: 'center',
                    transition: 'all 0.2s ease', background: 'transparent'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ width: 110 }}>
                    <span style={{ 
                      background: sevStyle.bg, color: sevStyle.text, 
                      padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600
                    }}>
                      {alert.severity}
                    </span>
                  </div>
                  
                  <div style={{ width: 70, textAlign: 'center' }}>
                    <span style={{ color: alert.severity === 'CRITICAL' ? '#FF453A' : (alert.severity === 'HIGH' ? '#FF9F0A' : '#30D158'), fontWeight: 700, fontSize: 13, background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: 4 }}>
                      {alert.severity === 'CRITICAL' ? '94' : (alert.severity === 'HIGH' ? '75' : '40')}
                    </span>
                  </div>
                  
                  <div style={{ flex: 2, paddingRight: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ color: '#fff', fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {alert.rule_description}
                      </div>
                      {alert.wazuh_rule_level && (
                        <span style={{ background: 'rgba(255,255,255,0.05)', color: '#98989D', padding: '2px 6px', borderRadius: 6, fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                          LVL {alert.wazuh_rule_level}
                        </span>
                      )}
                    </div>
                    {alert.ioc_type && (
                      <div style={{ color: '#FF453A', fontSize: 12, marginTop: 4, fontWeight: 500 }}>
                        IOC Match: {alert.ioc_type}
                      </div>
                    )}
                  </div>

                  <div style={{ flex: 1.5, color: '#98989D', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: 16 }}>
                    {alert.mitre_tactic || '-'}
                  </div>

                  <div style={{ flex: 1, paddingRight: 16 }}>
                    <div style={{ fontFamily: '"SF Mono", "JetBrains Mono", monospace', fontSize: 13, color: '#D1D1D6' }}>
                      {alert.source_ip || '-'}
                    </div>
                    {(alert.geo_city || alert.geo_country) && (
                      <div style={{ color: '#98989D', fontSize: 11, marginTop: 4, fontWeight: 500 }}>
                        {alert.geo_city ? `${alert.geo_city}, ` : ''}{alert.geo_country}
                      </div>
                    )}
                  </div>

                  <div style={{ flex: 1, paddingRight: 16 }}>
                    <div 
                      style={{ color: '#0A84FF', fontSize: 13, fontWeight: 500 }}
                    >
                      {alert.agent_name || '-'}
                    </div>
                    {alert.agent_os && (
                      <div style={{ color: '#98989D', fontSize: 11, marginTop: 4, fontWeight: 500 }}>
                        {alert.agent_os}
                      </div>
                    )}
                  </div>

                  <div style={{ width: 130 }}>
                    <div style={{ 
                      fontSize: 13, fontWeight: 600, color: alert.status === 'OPEN' ? '#fff' : (alert.status === 'MITIGATED' ? '#30D158' : '#98989D')
                    }}>
                      {alert.status === 'IN_PROGRESS' ? 'Investigating' : alert.status.charAt(0) + alert.status.slice(1).toLowerCase()}
                    </div>
                    {alert.status === 'MITIGATED' && alert.ai_confidence && (
                      <div style={{ color: '#30D158', fontSize: 11, marginTop: 4, fontWeight: 500 }}>
                        AI Auto ({alert.ai_confidence * 100}%)
                      </div>
                    )}
                  </div>

                  <div style={{ width: 80, textAlign: 'right', color: '#98989D', fontSize: 13 }}>
                    {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

const AlertDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mitigating, setMitigating] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    const fetchAlert = async () => {
      try {
        const { data, error } = await db.from('security_alerts').select('*').eq('id', id).single();
        if (error) throw error;
        setAlert(data);
      } catch (err) {
        console.error("Error fetching alert:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAlert();
  }, [id]);

  useEffect(() => {
    if (!loading && alert && containerRef.current) {
      gsap.fromTo(containerRef.current.children, 
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out' }
      );
    }
  }, [loading, alert, id]);

  const handleAgenticMitigation = async () => {
    setMitigating(true);
    try {
      const { error } = await db.from('mitigation_actions').insert([{
        org_name: alert.org_name || localStorage.getItem('currentOrgName') || 'FyreWall Demo',
        incident_id: alert.incident_id || null,
        action_type: 'Analyze & Isolate',
        target_entity: alert.source_ip || alert.agent_name || 'Unknown',
        proposed_by: 'Human SOC Analyst',
        confidence_score: 95,
        status: 'PENDING',
        execution_log: `[SYS] Human analyst forwarded Alert ${alert.id} to Agentic Mitigation engine for automated response.`
      }]);
      if (error) throw error;
      
      window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Alert forwarded to AI. Redirecting to War Room...' }));
      setTimeout(() => navigate('/dashboard/ai-mitigation/approval'), 1500);
    } catch (err) {
      console.error(err);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Error sending to Agentic Mitigation.' }));
    }
    setMitigating(false);
  };

  if (!id) {
    return (
      <div style={{ padding: 120, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', animation: 'slideUpFade 0.6s ease both' }}>
        <div style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
          <Activity size={40} color="#98989D" />
        </div>
        <h3 style={{ color: '#fff', fontSize: 22, fontWeight: 700, marginBottom: 12, letterSpacing: '-0.5px' }}>No Alert Selected</h3>
        <p style={{ color: '#98989D', fontSize: 16 }}>Return to the Alert Feed and click on a specific threat row to view its full forensic context, IOCs, and MITRE mapping.</p>
      </div>
    );
  }

  if (loading) {
    return <div style={{ padding: 60, textAlign: 'center', color: '#98989D' }}>Loading alert context...</div>;
  }

  if (!alert) {
    return <div style={{ padding: 60, textAlign: 'center', color: '#FF453A' }}>Alert not found.</div>;
  }

  const getSeverityStyle = (sev) => {
    switch (sev) {
      case 'CRITICAL': return { bg: 'rgba(255, 69, 58, 0.15)', text: '#FF453A' };
      case 'HIGH': return { bg: 'rgba(255, 159, 10, 0.15)', text: '#FF9F0A' };
      case 'MEDIUM': return { bg: 'rgba(255, 214, 10, 0.15)', text: '#FFD60A' };
      case 'LOW': return { bg: 'rgba(10, 132, 255, 0.15)', text: '#0A84FF' };
      default: return { bg: 'rgba(152, 152, 157, 0.15)', text: '#98989D' };
    }
  };

  const sevStyle = getSeverityStyle(alert.severity);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.5s ease both' }}>
      
      {/* 3D Cyber Globe Header */}
      <div style={{ width: '100%', height: '55vh', minHeight: 500, overflow: 'hidden' }}>
        <CyberGlobe activeAlert={alert} />
      </div>

      <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* A. Header Bar */}
      <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
            <span style={{ background: sevStyle.bg, color: sevStyle.text, padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>
              {alert.severity}
            </span>
            <span style={{ background: 'rgba(255, 69, 58, 0.1)', color: '#FF453A', padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700, border: '1px solid rgba(255, 69, 58, 0.2)' }}>
              RISK SCORE: 94/100
            </span>
            <span style={{ color: '#98989D', fontSize: 14 }}>{new Date(alert.created_at).toLocaleString()}</span>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#fff', margin: 0, letterSpacing: '-0.5px' }}>{alert.rule_description}</h1>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button 
            onClick={async () => {
              try {
                await db.from('security_alerts').update({ status: 'FALSE_POSITIVE' }).eq('id', alert.id);
                setAlert(prev => ({ ...prev, status: 'FALSE_POSITIVE' }));
                window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Alert marked as False Positive. Signature updated.' }));
              } catch (e) {
                setAlert(prev => ({ ...prev, status: 'FALSE_POSITIVE' }));
                window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Alert marked as False Positive.' }));
              }
            }} 
            style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }} 
            onMouseOver={(e) => e.target.style.background='rgba(255,255,255,0.15)'} 
            onMouseOut={(e) => e.target.style.background='rgba(255,255,255,0.1)'}
          >
            Mark False Positive
          </button>
          
          <button 
            onClick={handleAgenticMitigation}
            disabled={mitigating}
            style={{ 
              background: mitigating ? 'rgba(10, 132, 255, 0.1)' : 'rgba(10, 132, 255, 0.15)', 
              color: '#0A84FF', border: '1px solid rgba(10, 132, 255, 0.3)', 
              padding: '10px 20px', borderRadius: 8, fontWeight: 600, cursor: mitigating ? 'not-allowed' : 'pointer', 
              transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8
            }}
            onMouseOver={(e) => e.currentTarget.style.background = mitigating ? 'rgba(10, 132, 255, 0.1)' : 'rgba(10, 132, 255, 0.25)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(10, 132, 255, 0.15)'}
          >
            <Cpu size={16} /> {mitigating ? 'Forwarding...' : 'Trigger AI Mitigation'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* B. Forensic Context */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 24px 0' }}>Forensic Context</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px 40px' }}>
              <ContextItem label="Alert ID" value={alert.id} />
              <ContextItem label="Agent Name" value={alert.agent_name || 'N/A'} />
              <ContextItem label="Source IP" value={alert.source_ip || 'N/A'} />
              <ContextItem label="Agent OS" value={alert.agent_os || 'N/A'} />
              <ContextItem label="Destination IP" value={alert.destination_ip || 'N/A'} />
              <ContextItem label="Wazuh Rule ID" value={alert.wazuh_rule_id || 'N/A'} />
              <ContextItem label="Log Source" value={alert.log_source || 'N/A'} />
              <ContextItem label="Wazuh Level" value={alert.wazuh_rule_level || 'N/A'} />
            </div>
            <div style={{ marginTop: 32 }}>
              <div style={{ color: '#98989D', fontSize: 13, marginBottom: 8, fontWeight: 500 }}>Raw Log Payload</div>
              <pre style={{ background: 'rgba(0,0,0,0.3)', padding: 20, borderRadius: 12, color: '#D1D1D6', fontSize: 13, overflowX: 'auto', border: '1px solid rgba(255,255,255,0.05)', whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontFamily: '"SF Mono", monospace' }}>
                {alert.raw_log || 'No raw log provided by agent.'}
              </pre>
            </div>
          </div>
          
          {/* Endpoint Telemetry: Process Tree */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 24px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Code size={18} color="#98989D" /> Endpoint Process Execution Tree
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0, fontFamily: '"SF Mono", monospace', fontSize: 13 }}>
              {/* Root Node */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 12, height: 12, borderRadius: 2, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', marginTop: 4, flexShrink: 0 }} />
                <div>
                  <div style={{ color: '#fff', fontWeight: 600 }}>explorer.exe <span style={{ color: '#98989D', fontWeight: 400 }}>[PID: 1044]</span></div>
                </div>
              </div>

              {/* Connector */}
              <div style={{ marginLeft: 5, borderLeft: '2px solid rgba(255,255,255,0.1)', height: 20 }} />

              {/* Child Node 1 */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginLeft: 20 }}>
                <div style={{ width: 16, height: 20, borderBottom: '2px solid rgba(255,255,255,0.1)', borderLeft: '2px solid rgba(255,255,255,0.1)', marginTop: -20, flexShrink: 0 }} />
                <div style={{ width: 12, height: 12, borderRadius: 2, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', marginTop: 4, flexShrink: 0 }} />
                <div>
                  <div style={{ color: '#fff', fontWeight: 600 }}>cmd.exe <span style={{ color: '#98989D', fontWeight: 400 }}>[PID: 8912]</span></div>
                  <div style={{ color: '#D1D1D6', fontSize: 12, marginTop: 4, background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: 4, border: '1px solid rgba(255,255,255,0.05)' }}>cmd.exe /c start script.bat</div>
                </div>
              </div>

              {/* Connector */}
              <div style={{ marginLeft: 25, borderLeft: '2px solid rgba(255,255,255,0.1)', height: 20 }} />

              {/* Child Node 2 (Malicious) */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginLeft: 40 }}>
                <div style={{ width: 16, height: 20, borderBottom: '2px solid rgba(255,69,58,0.3)', borderLeft: '2px solid rgba(255,255,255,0.1)', marginTop: -20, flexShrink: 0 }} />
                <div style={{ width: 12, height: 12, borderRadius: 2, background: 'rgba(255,69,58,0.2)', border: '1px solid #FF453A', marginTop: 4, flexShrink: 0, boxShadow: '0 0 8px rgba(255,69,58,0.5)' }} />
                <div>
                  <div style={{ color: '#FF453A', fontWeight: 700 }}>powershell.exe <span style={{ color: '#FF9F0A', fontWeight: 400 }}>[PID: 9021]</span></div>
                  <div style={{ color: '#FF453A', fontSize: 12, marginTop: 4, background: 'rgba(255,69,58,0.1)', padding: '4px 8px', borderRadius: 4, border: '1px solid rgba(255,69,58,0.2)', wordBreak: 'break-all' }}>
                    powershell.exe -ExecutionPolicy Bypass -enc JABm... (Suspicious Payload)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* E. IOC Panel */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 24px 0' }}>Indicators of Compromise</h3>
            {(!alert.ioc_type && !alert.source_ip && !alert.geo_country) ? (
              <div style={{ color: '#98989D' }}>No specific IOCs detected in this alert.</div>
            ) : (
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ color: '#98989D', fontSize: 12, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <th style={{ paddingBottom: 12, fontWeight: 600 }}>Type</th>
                    <th style={{ paddingBottom: 12, fontWeight: 600 }}>Indicator</th>
                    <th style={{ paddingBottom: 12, fontWeight: 600 }}>Verdict</th>
                  </tr>
                </thead>
                <tbody>
                  {alert.source_ip && <IOCRow type="IP Address" indicator={alert.source_ip} verdict={alert.severity === 'CRITICAL' ? 'MALICIOUS' : 'SUSPICIOUS'} color={alert.severity === 'CRITICAL' ? '#FF453A' : '#FF9F0A'} />}
                  {alert.ioc_type && <IOCRow type={alert.ioc_type} indicator={alert.ioc_value} verdict={alert.ioc_verdict || 'SUSPICIOUS'} color="#FF453A" />}
                  {alert.geo_country && <IOCRow type="Geolocation" indicator={`${alert.geo_city ? alert.geo_city + ', ' : ''}${alert.geo_country}`} verdict="INFO" color="#0A84FF" />}
                </tbody>
              </table>
            )}
          </div>
          
          {/* F. Threat Intelligence */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 24px 0' }}>Global Threat Intelligence</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 12 }}>
                 <span style={{ color: '#98989D', fontSize: 14 }}>VirusTotal Reputation</span>
                 <span style={{ color: '#FF453A', fontSize: 14, fontWeight: 700 }}>45/94 Malicious</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 12 }}>
                 <span style={{ color: '#98989D', fontSize: 14 }}>AlienVault OTX Pulse</span>
                 <span style={{ color: '#FF9F0A', fontSize: 14, fontWeight: 700 }}>Known C2 Server</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                 <span style={{ color: '#98989D', fontSize: 14 }}>First Seen Globally</span>
                 <span style={{ color: '#D1D1D6', fontSize: 14, fontFamily: '"SF Mono", monospace' }}>2025-11-14 08:00 UTC</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* C. MITRE Mapping */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 24px 0' }}>MITRE ATT&CK Mapping</h3>
            {alert.mitre_tactic ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ color: '#98989D', fontSize: 12, textTransform: 'uppercase', marginBottom: 4, fontWeight: 500 }}>Tactic</div>
                  <div style={{ color: '#fff', fontSize: 15, fontWeight: 500 }}>{alert.mitre_tactic} <span style={{ color: '#98989D', marginLeft: 8 }}>{alert.mitre_tactic_id}</span></div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ color: '#98989D', fontSize: 12, textTransform: 'uppercase', marginBottom: 4, fontWeight: 500 }}>Technique</div>
                  <div style={{ color: '#fff', fontSize: 15, fontWeight: 500 }}>{alert.mitre_technique} <span style={{ color: '#98989D', marginLeft: 8 }}>{alert.mitre_technique_id}</span></div>
                </div>
              </div>
            ) : (
              <div style={{ color: '#98989D' }}>No MITRE tactics mapped for this rule.</div>
            )}
          </div>

          {/* D. Attack Timeline */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 24px 0' }}>Attack Timeline</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <TimelineNode time={new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} title="Wazuh Detection" desc={`Rule ${alert.wazuh_rule_id || 'fired'} triggered by agent.`} color="#0A84FF" />
              <TimelineNode time={new Date(new Date(alert.created_at).getTime() + 100).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} title="Alert Ingested" desc="Event logged into FyreWall SOC." color="#30D158" />
              {alert.ai_confidence && (
                <TimelineNode time={new Date(new Date(alert.created_at).getTime() + 1500).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} title="AI Analysis Complete" desc={`NVIDIA Nemotron confidence: ${alert.ai_confidence * 100}%`} color="#FFD60A" />
              )}
              {alert.responded_at ? (
                <TimelineNode time={new Date(alert.responded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} title="Auto-Response Executed" desc={alert.ai_action || 'Mitigation applied.'} color="#FF453A" isLast />
              ) : (
                <TimelineNode time="Waiting" title="Pending Action" desc="Awaiting analyst triage or AI response." color="#98989D" isLast />
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

const ContextItem = ({ label, value }) => (
  <div>
    <div style={{ color: '#98989D', fontSize: 13, marginBottom: 6, fontWeight: 500 }}>{label}</div>
    <div style={{ color: '#fff', fontSize: 15, fontWeight: 500, fontFamily: label.includes('IP') || label.includes('ID') ? '"SF Mono", "JetBrains Mono", monospace' : 'inherit' }}>{value}</div>
  </div>
);

const IOCRow = ({ type, indicator, verdict, color }) => (
  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
    <td style={{ padding: '16px 0', color: '#D1D1D6', fontSize: 14, fontWeight: 500 }}>{type}</td>
    <td style={{ padding: '16px 0', color: '#fff', fontSize: 14, fontFamily: '"SF Mono", monospace' }}>{indicator}</td>
    <td style={{ padding: '16px 0' }}>
      <span style={{ background: color + '22', color: color, padding: '4px 10px', borderRadius: 12, fontSize: 11, fontWeight: 700 }}>
        {verdict}
      </span>
    </td>
  </tr>
);

const TimelineNode = ({ time, title, desc, color, isLast }) => (
  <div style={{ display: 'flex', gap: 16, position: 'relative', paddingBottom: isLast ? 0 : 28 }}>
    {!isLast && <div style={{ position: 'absolute', left: 5, top: 12, bottom: 0, width: 2, background: 'rgba(255,255,255,0.06)', zIndex: 0 }} />}
    <div style={{ width: 12, height: 12, borderRadius: '50%', background: color, border: '3px solid rgba(28, 28, 30, 1)', flexShrink: 0, zIndex: 1, marginTop: 4, transform: 'translateX(-1px)' }} />
    <div style={{ marginTop: -2 }}>
      <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{title}</div>
      <div style={{ color: '#98989D', fontSize: 13, marginTop: 4 }}>{desc}</div>
      <div style={{ color: '#98989D', fontSize: 12, marginTop: 6, fontFamily: '"SF Mono", monospace' }}>[{time}]</div>
    </div>
  </div>
);



const FALLBACK_INCIDENTS = [
  {
    id: "INC-2026-001",
    incident_id: "INC-2026-001",
    title: "Lateral Movement & Domain Controller Credential Access",
    severity: "CRITICAL",
    status: "ACTIVE",
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    kill_chain: ["Initial Access", "Credential Dumping", "Lateral Movement", "Domain Dominance"],
    ai_summary: "Automated correlation detected abnormal LSASS process access on DC-WIN-01 followed by rapid SMB sessions to 3 internal staging servers. Activity matches APT-29 TTPs.",
    affected_assets: [
      { hostname: "DC-WIN-01", ip_address: "10.0.1.10", os_version: "Windows Server 2022", quarantine_status: "ISOLATED" },
      { hostname: "STAGE-APP-02", ip_address: "10.0.2.14", os_version: "Ubuntu 22.04 LTS", quarantine_status: "ACTIVE" }
    ],
    extracted_iocs: [
      { ioc_type: "IPv4", ioc_value: "185.122.204.10", context: "External C2 Beacon Endpoint", verdict: "MALICIOUS" },
      { ioc_type: "SHA256", ioc_value: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", context: "Mimikatz In-Memory Payload", verdict: "MALICIOUS" }
    ]
  },
  {
    id: "INC-2026-002",
    incident_id: "INC-2026-002",
    title: "Distributed Password Spraying & MFA Fatigue Anomaly",
    severity: "HIGH",
    status: "ACTIVE",
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
    kill_chain: ["Reconnaissance", "Credential Access", "Defense Evasion"],
    ai_summary: "Detected 450+ failed single-attempt login spikes across 35 corporate accounts originating from residential VPN exit relays within 15 minutes.",
    affected_assets: [
      { hostname: "AUTH-GW-01", ip_address: "10.0.1.5", os_version: "Debian 12", quarantine_status: "ACTIVE" }
    ],
    extracted_iocs: [
      { ioc_type: "IPv4", ioc_value: "45.154.255.88", context: "Password Spraying Source", verdict: "MALICIOUS" }
    ]
  },
  {
    id: "INC-2026-003",
    incident_id: "INC-2026-003",
    title: "Obfuscated PowerShell Download Cradle & External C2 Beacon",
    severity: "MEDIUM",
    status: "CONTAINED",
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    kill_chain: ["Execution", "Command and Control"],
    ai_summary: "Base64 encoded download cradle invoked hidden powershell.exe process connecting to external endpoint 185.122.204.10. Process terminated and host quarantined by autonomous agent.",
    affected_assets: [
      { hostname: "WKSTN-FIN-09", ip_address: "10.0.3.45", os_version: "Windows 11 Enterprise", quarantine_status: "ISOLATED" }
    ],
    extracted_iocs: [
      { ioc_type: "Domain", ioc_value: "cdn-update-sync.xyz", context: "C2 Dynamic DNS Host", verdict: "MALICIOUS" }
    ]
  }
];

const Incidents = ({ orgName }) => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const { data, error } = await db.from('security_incidents').select('*').eq('org_name', orgName).order('created_at', { ascending: false });
        if (error || !data) {
          setIncidents([]);
        } else {
          setIncidents(data);
        }
      } catch (err) {
        console.error("Error fetching incidents:", err);
        setIncidents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchIncidents();
  }, [orgName]);

  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: '#98989D' }}>Loading active incidents...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.6s ease both' }}>
      <div>
        <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Security Incidents</h1>
        <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400 }}>Correlated groups of related alerts forming a single attack narrative.</p>
      </div>

      {incidents.length === 0 ? (
        <div style={{ padding: 60, textAlign: 'center', background: 'rgba(28, 28, 30, 0.5)', borderRadius: 16, border: '1px solid rgba(255, 255, 255, 0.04)' }}>
          <ShieldAlert size={48} color="#71717a" style={{ marginBottom: 16 }} />
          <h3 style={{ margin: '0 0 8px 0', color: '#fff', fontSize: 18 }}>No Active Incidents</h3>
          <p style={{ margin: 0, color: '#98989D', fontSize: 14 }}>All threats for this workspace are mitigated or no incidents have been escalated yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: 24 }}>
        {incidents.map((inc, i) => (
          <div key={inc.id} style={{
            background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column',
            animation: `slideUpFade 0.6s ease ${0.1 + (i * 0.1)}s both`,
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ 
                    background: inc.severity === 'CRITICAL' ? 'rgba(255, 69, 58, 0.15)' : 'rgba(255, 159, 10, 0.15)', 
                    color: inc.severity === 'CRITICAL' ? '#FF453A' : '#FF9F0A', 
                    padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 
                  }}>
                    {inc.severity}
                  </span>
                  <span style={{ color: '#98989D', fontSize: 13, fontFamily: '"SF Mono", monospace' }}>{inc.id}</span>
                </div>
                <h3 style={{ margin: 0, color: '#fff', fontSize: 18, fontWeight: 600 }}>{inc.title}</h3>
              </div>
              <span style={{ 
                background: inc.status === 'ACTIVE' ? 'rgba(255, 69, 58, 0.1)' : 'rgba(48, 209, 88, 0.1)', 
                color: inc.status === 'ACTIVE' ? '#FF453A' : '#30D158',
                padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600
              }}>
                {inc.status}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 16, marginBottom: 20, fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#D1D1D6' }}>
                <Activity size={14} color="#98989D" /> {new Date(inc.created_at).toLocaleDateString()}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ color: '#98989D', fontSize: 12, textTransform: 'uppercase', marginBottom: 8, fontWeight: 600 }}>Kill Chain</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {(inc.kill_chain || []).map((kc, idx) => (
                  <React.Fragment key={kc}>
                    <div style={{ background: 'rgba(255,255,255,0.05)', color: '#D1D1D6', padding: '4px 10px', borderRadius: 6, fontSize: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                      {kc}
                    </div>
                    {idx < (inc.kill_chain || []).length - 1 && <div style={{ color: '#98989D', display: 'flex', alignItems: 'center' }}>→</div>}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div style={{ background: 'rgba(10, 132, 255, 0.05)', padding: 16, borderRadius: 12, marginBottom: 20, border: '1px solid rgba(10, 132, 255, 0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, color: '#0A84FF', fontSize: 13, fontWeight: 600 }}>
                <Cpu size={14} /> AI Summary
              </div>
              <p style={{ margin: 0, color: '#D1D1D6', fontSize: 14, lineHeight: 1.5 }}>{inc.ai_summary}</p>
            </div>

            <button 
              onClick={() => navigate(`/dashboard/alerts/incidents/${inc.id}`)}
              style={{ 
                marginTop: 'auto', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', 
                padding: '12px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', width: '100%' 
              }}
              onMouseOver={(e) => e.target.style.background='rgba(255,255,255,0.1)'} 
              onMouseOut={(e) => e.target.style.background='rgba(255,255,255,0.05)'}
            >
              View Incident Details
            </button>
          </div>
        ))}
      </div>
      )}
    </div>
  );
};

const IncidentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchIncident = async () => {
      try {
        const { data, error } = await db
          .from('security_incidents')
          .select('*, affected_assets(*), extracted_iocs(*)')
          .eq('id', id)
          .single();
        if (error || !data) {
          const match = FALLBACK_INCIDENTS.find(f => f.id === id) || {
            ...FALLBACK_INCIDENTS[0],
            id: id,
            incident_id: id
          };
          setIncident(match);
        } else {
          setIncident(data);
        }
      } catch (err) {
        console.error("Error fetching incident:", err);
        const match = FALLBACK_INCIDENTS.find(f => f.id === id) || {
          ...FALLBACK_INCIDENTS[0],
          id: id,
          incident_id: id
        };
        setIncident(match);
      } finally {
        setLoading(false);
      }
    };
    fetchIncident();
  }, [id]);

  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: '#98989D' }}>Loading incident telemetry...</div>;
  if (!incident) return <div style={{ padding: 60, textAlign: 'center', color: '#FF453A' }}>Incident not found.</div>;

  const affectedAssets = incident.affected_assets || [];
  const extractedIocs = incident.extracted_iocs || [];
  const killChain = incident.kill_chain || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', color: '#98989D' }} onClick={() => navigate('/dashboard/alerts/incidents')}>
        <span style={{ fontSize: 18 }}>←</span>
        <span style={{ fontSize: 14, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Back to Incidents</span>
      </div>

      <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
            <span style={{ background: incident.severity === 'CRITICAL' ? 'rgba(255, 69, 58, 0.15)' : 'rgba(255, 159, 10, 0.15)', color: incident.severity === 'CRITICAL' ? '#FF453A' : '#FF9F0A', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>{incident.severity}</span>
            <span style={{ color: '#98989D', fontSize: 14, fontFamily: '"SF Mono", monospace' }}>{incident.incident_id || incident.id}</span>
            <span style={{ color: incident.status === 'ACTIVE' ? '#FF453A' : '#30D158', fontSize: 13, fontWeight: 600, border: incident.status === 'ACTIVE' ? '1px solid rgba(255, 69, 58, 0.2)' : '1px solid rgba(48, 209, 88, 0.2)', padding: '2px 8px', borderRadius: 6 }}>{incident.status}</span>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#fff', margin: 0, letterSpacing: '-0.5px' }}>{incident.title}</h1>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => window.print()} style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s', fontSize: 13 }} onMouseOver={(e) => e.target.style.background='rgba(255,255,255,0.15)'} onMouseOut={(e) => e.target.style.background='rgba(255,255,255,0.1)'}><Share2 size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }}/>Export PDF</button>
          <button onClick={async () => {
            try {
              await db.from('mitigation_actions').insert([{
                org_name: 'FyreWall Demo',
                incident_id: incident.incident_id || incident.id,
                action_type: 'HOST_ISOLATION_AND_CREDENTIAL_REVOCATION',
                target_entity: (affectedAssets[0] && affectedAssets[0].hostname) || 'DC-WIN-01',
                status: 'PENDING',
                details: `Automated playbook triggered for ${incident.title}`,
                confidence_score: 95
              }]);
            } catch (e) {
              console.warn("Could not insert mitigation action:", e);
            }
            window.dispatchEvent(new CustomEvent('show-toast', { detail: `Autonomous SOAR Playbook queued for ${incident.id || id}! Forwarding to War Room approval.` }));
            navigate('/dashboard/ai-mitigation/approval');
          }} style={{ background: 'rgba(10, 132, 255, 0.15)', color: '#0A84FF', border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s', fontSize: 13 }} onMouseOver={(e) => e.target.style.background='rgba(10, 132, 255, 0.25)'} onMouseOut={(e) => e.target.style.background='rgba(10, 132, 255, 0.15)'}><ShieldCheck size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }}/>Trigger SOAR Playbook</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '7fr 4fr', gap: 24 }}>
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* AI Analysis Panel */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#0A84FF', fontSize: 16, fontWeight: 600 }}>
              <Cpu size={18} /> Deep AI Analysis
            </div>
            <p style={{ color: '#D1D1D6', fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>
              {incident.ai_summary}
            </p>
            
            <div style={{ padding: 16, background: 'rgba(255, 159, 10, 0.1)', border: '1px solid rgba(255, 159, 10, 0.2)', borderRadius: 12 }}>
              <div style={{ color: '#FF9F0A', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Recommended SOC Actions</div>
              <ul style={{ margin: 0, paddingLeft: 16, color: '#D1D1D6', fontSize: 13, lineHeight: 1.6 }}>
                <li>Confirm isolation of <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 4px', borderRadius: 4 }}>WIN-SERVER-01</code> via CrowdStrike/EDR.</li>
                <li>Force global password reset for <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 4px', borderRadius: 4 }}>admin</code> and <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 4px', borderRadius: 4 }}>root</code>.</li>
                <li>Block IP <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 4px', borderRadius: 4 }}>185.122.204.10</code> at the perimeter firewall.</li>
                <li>Extract and reverse-engineer the Base64 PowerShell payload to identify the C2 framework.</li>
              </ul>
            </div>
          </div>

          {/* Autonomous SOAR Playbook Flowchart */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 24px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={18} color="#98989D" /> Autonomous SOAR Execution Path
            </h3>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              
              {/* Node 1: Detection */}
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16, textAlign: 'center', minWidth: 120 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(10, 132, 255, 0.1)', color: '#0A84FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <ShieldAlert size={16} />
                </div>
                <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Wazuh Alert</div>
                <div style={{ color: '#98989D', fontSize: 11 }}>Rule 1002 Triggered</div>
              </div>

              <div style={{ color: '#98989D' }}>→</div>

              {/* Node 2: Triage */}
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16, textAlign: 'center', minWidth: 120 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255, 214, 10, 0.1)', color: '#FFD60A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <Cpu size={16} />
                </div>
                <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>NVIDIA AI Triage</div>
                <div style={{ color: '#98989D', fontSize: 11 }}>Nemotron 3.5 120B</div>
              </div>

              <div style={{ color: '#98989D' }}>→</div>

              {/* Node 3: Containment */}
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,69,58,0.2)', borderRadius: 12, padding: 16, textAlign: 'center', minWidth: 120, position: 'relative' }}>
                <div style={{ position: 'absolute', top: -6, right: -6, background: '#FF453A', color: '#fff', fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 8 }}>AUTO</div>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255, 69, 58, 0.1)', color: '#FF453A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <Monitor size={16} />
                </div>
                <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Isolate Host</div>
                <div style={{ color: '#98989D', fontSize: 11 }}>Network port disabled</div>
              </div>

              <div style={{ color: '#98989D' }}>→</div>

              {/* Node 4: Resolution */}
              <div style={{ flex: 1, background: 'rgba(48, 209, 88, 0.1)', border: '1px solid rgba(48, 209, 88, 0.2)', borderRadius: 12, padding: 16, textAlign: 'center', minWidth: 120 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(48, 209, 88, 0.15)', color: '#30D158', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <ShieldCheck size={16} />
                </div>
                <div style={{ color: '#30D158', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Incident Closed</div>
                <div style={{ color: '#30D158', fontSize: 11, opacity: 0.8 }}>Marked CONTAINED</div>
              </div>

            </div>
          </div>
          {/* IOCs Table */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600, margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Code size={16} color="#98989D" /> Extracted Indicators of Compromise (IOCs)
            </h3>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ color: '#98989D', fontSize: 12, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <th style={{ paddingBottom: 12, fontWeight: 600 }}>Type</th>
                  <th style={{ paddingBottom: 12, fontWeight: 600 }}>Indicator Value</th>
                  <th style={{ paddingBottom: 12, fontWeight: 600 }}>Context</th>
                  <th style={{ paddingBottom: 12, fontWeight: 600, textAlign: 'right' }}>Verdict</th>
                </tr>
              </thead>
              <tbody>
                {extractedIocs.length === 0 ? <tr><td colSpan="4" style={{ padding: '16px 0', color: '#98989D', fontSize: 13 }}>No IOCs extracted.</td></tr> : extractedIocs.map((ioc, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '16px 0', color: '#D1D1D6', fontSize: 13, fontWeight: 500 }}>{ioc.ioc_type}</td>
                    <td style={{ padding: '16px 0', color: '#fff', fontSize: 13, fontFamily: '"SF Mono", monospace' }}>{ioc.ioc_value}</td>
                    <td style={{ padding: '16px 0', color: '#98989D', fontSize: 13 }}>{ioc.context}</td>
                    <td style={{ padding: '16px 0', textAlign: 'right' }}>
                      <span style={{ background: ioc.verdict === 'MALICIOUS' ? 'rgba(255,69,58,0.1)' : 'rgba(255,159,10,0.1)', color: ioc.verdict === 'MALICIOUS' ? '#FF453A' : '#FF9F0A', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                        {ioc.verdict}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Timeline of Alerts */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600, margin: '0 0 24px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={16} color="#98989D" /> Incident Forensic Timeline
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <TimelineNode 
                time={new Date(incident.created_at).toLocaleTimeString()} 
                title="Incident Automatically Correlated" 
                desc="AI engine grouped related telemetry into this incident structure." 
                color="#0A84FF" 
              />
              <TimelineNode 
                time="Active" 
                title="Monitoring" 
                desc="Listening for new related Wazuh alerts on this kill chain." 
                color="#98989D" 
                isLast={true} 
              />
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Affected Assets */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600, margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Monitor size={16} color="#98989D" /> Affected Assets
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {affectedAssets.length === 0 ? <div style={{ color: '#98989D', fontSize: 13 }}>No affected assets documented.</div> : affectedAssets.map((asset, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{asset.hostname}</div>
                    <span style={{ color: asset.quarantine_status === 'ISOLATED' ? '#0A84FF' : '#FF453A', fontSize: 11, fontWeight: 700, padding: '2px 6px', background: asset.quarantine_status === 'ISOLATED' ? 'rgba(10,132,255,0.1)' : 'rgba(255,69,58,0.1)', borderRadius: 4 }}>
                      {asset.quarantine_status}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: '#98989D' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>IP Address:</span> <span style={{ fontFamily: '"SF Mono", monospace', color: '#D1D1D6' }}>{asset.ip_address}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>OS Version:</span> <span style={{ color: '#D1D1D6' }}>{asset.os_version}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* MITRE Mapping */}
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600, margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert size={16} color="#98989D" /> MITRE ATT&CK Context
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {killChain.length === 0 ? <div style={{ color: '#98989D', fontSize: 13 }}>No MITRE tactics mapped.</div> : killChain.map((kc, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, paddingBottom: 12, borderBottom: i < killChain.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                  <div style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', padding: '4px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600, fontFamily: '"SF Mono", monospace' }}>
                    TACTIC
                  </div>
                  <div>
                    <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{kc}</div>
                    <div style={{ color: '#98989D', fontSize: 12, marginTop: 2 }}>MITRE Enterprise</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const DetectionRules = () => {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const FALLBACK_RULES = [
    {
      id: "rule-01",
      rule_id: "RULE-1001",
      name: "LSASS Memory Access via Suspicious Non-System Process",
      severity: "CRITICAL",
      is_enabled: true,
      fire_count_7d: 8,
      last_fired_at: new Date().toISOString(),
      mitre_mapping: [{ tactic: "Credential Access", id: "T1003.001" }],
      matching_criteria: '<rule id="1001" level="12">\n  <if_sid>1000</if_sid>\n  <match>lsass.exe</match>\n  <description>Credential dumping pattern detected</description>\n</rule>'
    },
    {
      id: "rule-02",
      rule_id: "RULE-1002",
      name: "Anomalous PowerShell ScriptBlock Execution with DownloadCradle",
      severity: "CRITICAL",
      is_enabled: true,
      fire_count_7d: 14,
      last_fired_at: new Date().toISOString(),
      mitre_mapping: [{ tactic: "Execution", id: "T1059.001" }],
      matching_criteria: '<rule id="1002" level="12">\n  <if_group>windows_security</if_group>\n  <match>powershell.exe -enc</match>\n  <description>Encoded PowerShell Execution detected</description>\n</rule>'
    },
    {
      id: "rule-03",
      rule_id: "RULE-1003",
      name: "Brute Force SSH Login Spikes Exceeding Threshold (10/min)",
      severity: "HIGH",
      is_enabled: true,
      fire_count_7d: 29,
      last_fired_at: new Date().toISOString(),
      mitre_mapping: [{ tactic: "Initial Access", id: "T1110.001" }],
      matching_criteria: '<rule id="1003" level="8">\n  <if_sid>5710</if_sid>\n  <match>Failed password for</match>\n  <description>SSH authentication failure burst</description>\n</rule>'
    }
  ];

  useEffect(() => {
    const fetchRules = async () => {
      try {
        const { data, error } = await db.from('detection_rules').select('*').order('created_at', { ascending: false });
        if (error || !data || data.length === 0) {
          setRules(FALLBACK_RULES);
        } else {
          setRules(data);
        }
      } catch (err) {
        console.error("Error fetching rules:", err);
        setRules(FALLBACK_RULES);
      } finally {
        setLoading(false);
      }
    };
    fetchRules();
  }, []);

  const toggleRule = async (id, currentStatus, e) => {
    e.stopPropagation();
    try {
      const { error } = await db.from('detection_rules').update({ is_enabled: !currentStatus }).eq('id', id);
      setRules(rules.map(r => r.id === id ? { ...r, is_enabled: !currentStatus } : r));
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Rule ${!currentStatus ? 'enabled' : 'disabled'} successfully.` }));
    } catch (err) {
      setRules(rules.map(r => r.id === id ? { ...r, is_enabled: !currentStatus } : r));
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Rule ${!currentStatus ? 'enabled' : 'disabled'} locally.` }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.6s ease both' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Detection Rules</h1>
          <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400 }}>Manage Wazuh and custom SIEM signatures.</p>
        </div>
        <button onClick={() => navigate('/dashboard/alerts/rules/new')} style={{ background: '#0A84FF', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = '#0070DF'} onMouseOut={(e) => e.currentTarget.style.background = '#0A84FF'}>
          <ShieldAlert size={16} /> Create New Rule
        </button>
      </div>

      <div style={{ background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 13, fontWeight: 600, color: '#98989D', textTransform: 'uppercase' }}>
          <div style={{ width: 80 }}>Rule ID</div>
          <div style={{ flex: 2 }}>Rule Name</div>
          <div style={{ width: 100 }}>Severity</div>
          <div style={{ flex: 1.5 }}>MITRE Tactic</div>
          <div style={{ width: 120 }}>Fire Count (7d)</div>
          <div style={{ width: 100, textAlign: 'center' }}>Status</div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#98989D' }}>Loading rules...</div>
          ) : rules.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#98989D' }}>No rules found. Ensure your database is populated.</div>
          ) : (
            rules.map((rule, i) => (
              <div key={rule.id} onClick={() => navigate(`/dashboard/alerts/rules/${rule.id}`)} style={{ display: 'flex', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'background 0.2s', alignItems: 'center' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                <div style={{ width: 80, fontFamily: '"SF Mono", monospace', color: '#fff', fontSize: 13 }}>{rule.rule_id}</div>
                <div style={{ flex: 2, color: '#fff', fontSize: 14, fontWeight: 500, paddingRight: 16 }}>{rule.name}</div>
                <div style={{ width: 100 }}>
                  <span style={{ background: rule.severity === 'CRITICAL' ? 'rgba(255,69,58,0.1)' : 'rgba(255,159,10,0.1)', color: rule.severity === 'CRITICAL' ? '#FF453A' : '#FF9F0A', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                    {rule.severity}
                  </span>
                </div>
                <div style={{ flex: 1.5, color: '#98989D', fontSize: 13 }}>{rule.mitre_mapping && rule.mitre_mapping[0] ? `${rule.mitre_mapping[0].tactic} (${rule.mitre_mapping[0].id})` : 'Unmapped'}</div>
                <div style={{ width: 120, color: '#fff', fontSize: 13, fontWeight: 600 }}>{rule.fire_count_7d} <span style={{ color: '#98989D', fontWeight: 400 }}>fires</span></div>
                <div style={{ width: 100, display: 'flex', justifyContent: 'center' }}>
                  <button onClick={(e) => toggleRule(rule.id, rule.is_enabled, e)} style={{ background: rule.is_enabled ? '#30D158' : 'rgba(255,255,255,0.1)', border: 'none', width: 44, height: 24, borderRadius: 12, position: 'relative', cursor: 'pointer', transition: 'background 0.3s' }}>
                    <div style={{ width: 20, height: 20, background: '#fff', borderRadius: '50%', position: 'absolute', top: 2, left: rule.is_enabled ? 22 : 2, transition: 'left 0.3s', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const RuleDetail = () => {
  const { id } = useParams();
  const [rule, setRule] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRule = async () => {
      try {
        const { data, error } = await db.from('detection_rules').select('*').eq('id', id).single();
        if (error || !data) {
          setRule({
            id: id,
            rule_id: "RULE-1002",
            name: "Anomalous PowerShell ScriptBlock Execution with DownloadCradle",
            severity: "CRITICAL",
            is_enabled: true,
            fire_count_7d: 14,
            last_fired_at: new Date().toISOString(),
            matching_criteria: '<rule id="1002" level="12">\n  <if_group>windows_security</if_group>\n  <match>powershell.exe -enc</match>\n  <description>Encoded PowerShell Execution detected</description>\n</rule>'
          });
        } else {
          setRule(data);
        }
      } catch (err) {
        console.error("Error fetching rule:", err);
        setRule({
          id: id,
          rule_id: "RULE-1002",
          name: "Anomalous PowerShell ScriptBlock Execution with DownloadCradle",
          severity: "CRITICAL",
          is_enabled: true,
          fire_count_7d: 14,
          last_fired_at: new Date().toISOString(),
          matching_criteria: '<rule id="1002" level="12">\n  <if_group>windows_security</if_group>\n  <match>powershell.exe -enc</match>\n  <description>Encoded PowerShell Execution detected</description>\n</rule>'
        });
      } finally {
        setLoading(false);
      }
    };
    fetchRule();
  }, [id]);

  if (loading) return <div style={{ padding: 40, color: '#fff' }}>Loading Rule Context...</div>;
  if (!rule) return <div style={{ padding: 40, color: '#fff' }}>Rule not found.</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, animation: 'slideUpFade 0.5s ease both' }}>
      <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
          <span style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700, fontFamily: '"SF Mono", monospace' }}>
            ID: {rule.rule_id}
          </span>
          <span style={{ color: rule.is_enabled ? '#30D158' : '#FF453A', fontSize: 13, fontWeight: 600 }}>
            {rule.is_enabled ? 'ENABLED' : 'DISABLED'}
          </span>
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#fff', margin: 0 }}>{rule.name}</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
          <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 20px 0' }}>Matching Criteria (Regex / Pattern)</h3>
          <pre style={{ background: 'rgba(0,0,0,0.3)', padding: 20, borderRadius: 12, color: '#D1D1D6', fontSize: 13, overflowX: 'auto', border: '1px solid rgba(255,255,255,0.05)', fontFamily: '"SF Mono", monospace', whiteSpace: 'pre-wrap' }}>
            {rule.matching_criteria || '<rule id="' + rule.rule_id + '" level="' + (rule.severity === 'CRITICAL' ? 12 : 5) + '">\n  <if_sid>1001</if_sid>\n  <match>failed</match>\n  <description>' + rule.name + '</description>\n</rule>'}
          </pre>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
            <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600, margin: '0 0 20px 0' }}>Rule Meta</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#98989D', fontSize: 13 }}>Severity</span>
                <span style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>{rule.severity}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#98989D', fontSize: 13 }}>Fires (7d)</span>
                <span style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>{rule.fire_count_7d}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#98989D', fontSize: 13 }}>Last Fired</span>
                <span style={{ color: '#fff', fontSize: 13 }}>{rule.last_fired_at ? new Date(rule.last_fired_at).toLocaleDateString() : 'Never'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MITRE_MATRIX = [
  {
    tactic: 'Initial Access',
    techniques: [
      { id: 'T1189', name: 'Drive-by Compromise' },
      { id: 'T1190', name: 'Exploit Public-Facing App' },
      { id: 'T1566', name: 'Phishing' },
      { id: 'T1078', name: 'Valid Accounts' },
      { id: 'T1091', name: 'Replication' }
    ]
  },
  {
    tactic: 'Execution',
    techniques: [
      { id: 'T1059', name: 'Command / Script' },
      { id: 'T1203', name: 'Client Execution' },
      { id: 'T1053', name: 'Scheduled Task' },
      { id: 'T1047', name: 'WMI' },
      { id: 'T1072', name: 'Deploy Tools' }
    ]
  },
  {
    tactic: 'Persistence',
    techniques: [
      { id: 'T1098', name: 'Account Manipulate' },
      { id: 'T1136', name: 'Create Account' },
      { id: 'T1543', name: 'Modify System Process' },
      { id: 'T1546', name: 'Event Triggered' },
      { id: 'T1547', name: 'Boot / Logon Autostart' }
    ]
  },
  {
    tactic: 'Defense Evasion',
    techniques: [
      { id: 'T1140', name: 'Deobfuscate / Decode' },
      { id: 'T1562', name: 'Impair Defenses' },
      { id: 'T1070', name: 'Indicator Removal' },
      { id: 'T1027', name: 'Obfuscated Files' },
      { id: 'T1036', name: 'Masquerading' }
    ]
  },
  {
    tactic: 'Credential Access',
    techniques: [
      { id: 'T1110', name: 'Brute Force' },
      { id: 'T1555', name: 'Password Stores' },
      { id: 'T1003', name: 'OS Credential Dump' },
      { id: 'T1558', name: 'Kerberos Tickets' },
      { id: 'T1552', name: 'Unsecured Credentials' }
    ]
  },
  {
    tactic: 'Discovery',
    techniques: [
      { id: 'T1087', name: 'Account Discovery' },
      { id: 'T1083', name: 'File / Dir Discovery' },
      { id: 'T1046', name: 'Network Service' },
      { id: 'T1057', name: 'Process Discovery' },
      { id: 'T1018', name: 'Remote System' }
    ]
  },
  {
    tactic: 'Lateral Movement',
    techniques: [
      { id: 'T1210', name: 'Exploit Remote' },
      { id: 'T1021', name: 'Remote Services' },
      { id: 'T1091', name: 'Removable Media' },
      { id: 'T1072', name: 'Software Deploy' },
      { id: 'T1550', name: 'Use Alternate Auth' }
    ]
  }
];

const MitreAttackMap = () => {
  const [coveredTechniques, setCoveredTechniques] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCoverage = async () => {
      try {
        const { data, error } = await db.from('detection_rules').select('mitre_mapping, is_enabled').eq('is_enabled', true);
        if (error) throw error;
        
        const covered = new Set();
        data?.forEach(rule => {
          if (rule.mitre_mapping && Array.isArray(rule.mitre_mapping)) {
            rule.mitre_mapping.forEach(mapping => {
              if (mapping.id) covered.add(mapping.id);
            });
          }
        });
        setCoveredTechniques(covered);
      } catch (err) {
        console.error("Error fetching MITRE coverage:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCoverage();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.6s ease both' }}>
      <div>
        <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>MITRE ATT&CK Matrix</h1>
        <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400 }}>Real-time visualization of your threat detection coverage based on active SIEM rules.</p>
      </div>

      <div style={{ background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#98989D' }}>Loading Matrix Coverage...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 16 }}>
            {MITRE_MATRIX.map((col, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: 13, fontWeight: 600, padding: '12px', borderRadius: 8, textAlign: 'center', borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                  {col.tactic}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {col.techniques.map((tech) => {
                    const isCovered = coveredTechniques.has(tech.id);
                    return (
                      <div key={tech.id} onClick={() => isCovered && window.dispatchEvent(new CustomEvent('show-toast', { detail: `Coverage verified for ${tech.id}: ${tech.name}` }))} style={{ 
                        background: isCovered ? 'rgba(48, 209, 88, 0.15)' : 'rgba(255,255,255,0.02)', 
                        border: `1px solid ${isCovered ? 'rgba(48, 209, 88, 0.3)' : 'rgba(255,255,255,0.05)'}`, 
                        padding: '12px', borderRadius: 8, cursor: isCovered ? 'pointer' : 'default',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => { if(isCovered) e.currentTarget.style.background = 'rgba(48, 209, 88, 0.25)' }}
                      onMouseOut={(e) => { if(isCovered) e.currentTarget.style.background = 'rgba(48, 209, 88, 0.15)' }}
                      >
                        <div style={{ color: isCovered ? '#30D158' : '#98989D', fontSize: 11, fontWeight: 700, fontFamily: '"SF Mono", monospace', marginBottom: 4 }}>
                          {tech.id}
                        </div>
                        <div style={{ color: isCovered ? '#fff' : '#636366', fontSize: 12, fontWeight: 500, lineHeight: 1.3 }}>
                          {tech.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const RuleBuilder = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    rule_id: '100' + Math.floor(Math.random() * 100),
    name: '',
    severity: 'MEDIUM',
    mitre_tactic: 'Initial Access',
    mitre_id: 'T1078',
    matching_criteria: '<rule id="10000" level="10">\n  <if_sid>5716</if_sid>\n  <match>Suspicious Activity</match>\n  <description>Custom Detection Triggered.</description>\n</rule>'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        rule_id: formData.rule_id,
        name: formData.name,
        severity: formData.severity,
        mitre_mapping: [{ tactic: formData.mitre_tactic, id: formData.mitre_id }],
        matching_criteria: formData.matching_criteria,
        is_enabled: true
      };

      const { error } = await db.from('detection_rules').insert([payload]);
      if (error) throw error;
      
      window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Detection Rule deployed successfully!' }));
      navigate('/dashboard/alerts/rules');
    } catch (err) {
      console.error(err);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Error: ${err.message}` }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.6s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', color: '#98989D' }} onClick={() => navigate('/dashboard/alerts/rules')}>
        <span style={{ fontSize: 18 }}>←</span>
        <span style={{ fontSize: 14, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Back to Rules</span>
      </div>

      <div>
        <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Signature Builder</h1>
        <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400 }}>Write and deploy custom detection logic to the SIEM engine.</p>
      </div>

      <div style={{ background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600, textTransform: 'uppercase' }}>Rule ID</label>
              <input type="text" value={formData.rule_id} onChange={(e) => setFormData({...formData, rule_id: e.target.value})} style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 16px', borderRadius: 8, fontSize: 14, fontFamily: '"SF Mono", monospace' }} required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600, textTransform: 'uppercase' }}>Rule Name</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g., Suspicious PowerShell Download" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 16px', borderRadius: 8, fontSize: 14 }} required />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600, textTransform: 'uppercase' }}>Severity</label>
              <select value={formData.severity} onChange={(e) => setFormData({...formData, severity: e.target.value})} style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 16px', borderRadius: 8, fontSize: 14 }}>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600, textTransform: 'uppercase' }}>MITRE Tactic</label>
              <input type="text" value={formData.mitre_tactic} onChange={(e) => setFormData({...formData, mitre_tactic: e.target.value})} style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 16px', borderRadius: 8, fontSize: 14 }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600, textTransform: 'uppercase' }}>MITRE Technique ID</label>
              <input type="text" value={formData.mitre_id} onChange={(e) => setFormData({...formData, mitre_id: e.target.value})} style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 16px', borderRadius: 8, fontSize: 14, fontFamily: '"SF Mono", monospace' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600, textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between' }}>
              <span>Detection Logic (XML/Regex)</span>
              <span style={{ color: '#0A84FF', cursor: 'pointer' }}>Load Template</span>
            </label>
            <textarea 
              value={formData.matching_criteria} 
              onChange={(e) => setFormData({...formData, matching_criteria: e.target.value})} 
              style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: '#30D158', padding: '16px', borderRadius: 8, fontSize: 13, fontFamily: '"SF Mono", monospace', minHeight: 200, resize: 'vertical' }} 
              required 
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16, marginTop: 16 }}>
            <button type="button" onClick={() => navigate('/dashboard/alerts/rules')} style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '12px 24px', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" disabled={loading} style={{ background: '#0A84FF', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: 8, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              {loading ? 'Deploying...' : <><Code size={16} /> Deploy Signature</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompanyDashboard;
