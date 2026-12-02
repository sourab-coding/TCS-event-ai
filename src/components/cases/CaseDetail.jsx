import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Target, Clock, ShieldAlert, FileText, Zap, ChevronRight, User, Terminal, Server, Link as LinkIcon, Activity } from 'lucide-react';
import InvestigationTimeline from './InvestigationTimeline';
import CaseEvidence from './CaseEvidence';
import CaseResponseDrawer from './CaseResponseDrawer';

const CaseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    fetchCase();
  }, [id]);

  const fetchCase = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`http://localhost:8011/api/cases/${id}`);
      if (res.ok) {
        setCaseData(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const getSeverityColor = (sev) => {
    switch (sev) {
      case 'CRITICAL': return '#ef4444';
      case 'HIGH': return '#f97316';
      case 'MEDIUM': return '#eab308';
      case 'LOW': return '#3b82f6';
      default: return '#a1a1aa';
    }
  };

  if (loading) return <div style={{ color: '#a1a1aa' }}>Loading investigation...</div>;
  if (!caseData) return <div style={{ color: '#ef4444' }}>Case not found</div>;

  const handleAssignToMe = async () => {
    const assignee = 'SOC Analyst';
    try {
      const res = await apiFetch(`http://localhost:8011/api/cases/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner: assignee, status: 'In Progress' })
      });
      if (res.ok) {
        setCaseData(prev => ({ ...prev, owner: assignee, status: 'In Progress' }));
        window.dispatchEvent(new CustomEvent('show-toast', { detail: `Case assigned to ${assignee}!` }));
      }
    } catch (e) {
      console.error(e);
      setCaseData(prev => ({ ...prev, owner: assignee, status: 'In Progress' }));
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Case assigned to ${assignee}!` }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 60 }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={() => navigate('/dashboard/cases')} style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#a1a1aa' }}>{caseData.case_number}</span>
            <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 4, background: getSeverityColor(caseData.severity) + '20', color: getSeverityColor(caseData.severity), textTransform: 'uppercase', border: `1px solid ${getSeverityColor(caseData.severity)}40` }}>{caseData.severity}</span>
            <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 4, background: 'rgba(255,255,255,0.1)', color: '#e4e4e7', textTransform: 'uppercase' }}>{caseData.status}</span>
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, margin: 0, color: '#fff' }}>{caseData.title}</h2>
        </div>
        
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
          <button 
            onClick={handleAssignToMe}
            style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'}
            onMouseOut={e=>e.currentTarget.style.background='#121214'}
          >
            <User size={14} /> {caseData.owner ? `Owner: ${caseData.owner}` : 'Assign to me'}
          </button>
          <button 
            onClick={() => setDrawerOpen(true)}
            style={{ background: 'linear-gradient(135deg, #FF453A 0%, #FF9F0A 100%)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
          >
            <Zap size={14} /> SOAR Actions <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* KPI / Metadata Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 12, color: '#a1a1aa', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><Target size={14}/> Risk Score</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#ef4444' }}>{caseData.risk_score}</div>
        </div>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 12, color: '#a1a1aa', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={14}/> SLA Deadline</div>
          <div style={{ fontSize: 18, fontWeight: 600, color: '#eab308', marginTop: 4 }}>00:43:12</div>
        </div>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 12, color: '#a1a1aa', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><ShieldAlert size={14}/> MITRE</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#fff', marginTop: 6 }}>{caseData.mitre_technique || 'N/A'}</div>
        </div>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 12, color: '#a1a1aa', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><User size={14}/> Owner</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#fff', marginTop: 6 }}>{caseData.owner || 'Unassigned'}</div>
        </div>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 12, color: '#a1a1aa', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><Activity size={14}/> Created</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginTop: 6 }}>{new Date(caseData.created_at).toLocaleTimeString()}</div>
        </div>
      </div>

      {/* Main Workstation Area */}
      <div style={{ display: 'flex', gap: 24 }}>
        {/* Left Col - Tabs */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Tab Nav */}
          <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            {['Overview', 'Timeline', 'Evidence', 'Tasks'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                style={{
                  background: 'transparent', border: 'none',
                  padding: '12px 24px', fontSize: 14, fontWeight: 600,
                  color: activeTab === tab.toLowerCase() ? '#0A84FF' : '#a1a1aa',
                  borderBottom: activeTab === tab.toLowerCase() ? '2px solid #0A84FF' : '2px solid transparent',
                  cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div style={{ minHeight: 400 }}>
            {activeTab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div style={{ background: 'rgba(10, 132, 255, 0.05)', border: '1px solid rgba(10, 132, 255, 0.2)', borderRadius: 12, padding: 24 }}>
                  <h3 style={{ margin: '0 0 12px 0', fontSize: 16, color: '#0A84FF', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Zap size={18} /> AI Investigation Summary
                  </h3>
                  <p style={{ margin: 0, fontSize: 14, color: '#e4e4e7', lineHeight: 1.6 }}>
                    {caseData.description}
                  </p>
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(10,132,255,0.1)' }}>
                    <span style={{ fontSize: 12, color: '#a1a1aa' }}>Recommended Next Action:</span>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginTop: 4 }}>Isolate WS-047 and revoke active sessions for user U-184.</div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'timeline' && <InvestigationTimeline caseId={id} />}
            {activeTab === 'evidence' && <CaseEvidence caseId={id} />}
            {activeTab === 'tasks' && <div style={{ color: '#a1a1aa', padding: 40 }}>Tasks go here</div>}
          </div>
        </div>

        {/* Right Col - Related Context */}
        <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* Related Alerts */}
          <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20 }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: 14, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}><ShieldAlert size={16}/> Related Alerts</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: 12, borderRadius: 8, borderLeft: '2px solid #ef4444' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Suspicious PowerShell Execution</div>
                <div style={{ fontSize: 11, color: '#a1a1aa', marginTop: 4 }}>EDR Agent • 14 mins ago</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: 12, borderRadius: 8, borderLeft: '2px solid #f97316' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Impossible Travel Detected</div>
                <div style={{ fontSize: 11, color: '#a1a1aa', marginTop: 4 }}>Identity Provider • 18 mins ago</div>
              </div>
            </div>
          </div>

          {/* Affected Assets */}
          <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20 }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: 14, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}><Server size={16}/> Affected Assets</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 32, height: 32, background: 'rgba(10,132,255,0.1)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Terminal size={14} color="#0A84FF" /></div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>WS-047-PROD</div>
                  <div style={{ fontSize: 11, color: '#a1a1aa' }}>Windows 11 • Finance</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
      
      {/* SOAR Drawer */}
      <CaseResponseDrawer 
        isOpen={drawerOpen} 
        onClose={() => setDrawerOpen(false)} 
        caseId={id} 
      />
    </div>
  );
};

export default CaseDetail;
