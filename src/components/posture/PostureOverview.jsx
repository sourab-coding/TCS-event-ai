import React from 'react';
import { Activity, Shield, Server, Users, Cloud, Lock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PostureOverview({ orgName, scoreData }) {
  const navigate = useNavigate();

  if (!scoreData) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#71717a' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <Activity size={32} className="animate-pulse" />
          <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Calculating Organization Posture...</div>
        </div>
      </div>
    );
  }

  const { overall_score, metrics, breakdown } = scoreData;

  const handleGenerateReport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(scoreData, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "security_posture_report.json");
    dlAnchorElem.click();
  };

  const handleAnalyzeContributors = () => {
    navigate('/dashboard/posture/analytics');
  };

  const getScoreColor = (score) => {
    if (score >= 85) return '#34d399'; // Green
    if (score >= 70) return '#fbbf24'; // Yellow
    return '#ef4444'; // Red
  };

  const getScoreLabel = (score) => {
    if (score >= 85) return 'GOOD';
    if (score >= 70) return 'FAIR';
    return 'CRITICAL';
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      {/* Top Header */}
      <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Posture Overview</h1>
          <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Executive summary of your organization's security health.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={handleGenerateReport} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.1)'} onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'}>Generate Report</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 24 }}>
        
        {/* Main Score Card */}
        <div style={{ gridColumn: 'span 4', background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 32, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, background: getScoreColor(overall_score), opacity: 0.05, filter: 'blur(50px)', borderRadius: '50%' }} />
          
          <div style={{ color: '#a1a1aa', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 24 }}>Overall Security Posture</div>
          
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16 }}>
            <div style={{ fontSize: 72, fontWeight: 800, color: '#fff', letterSpacing: '-2px', lineHeight: 1 }}>{overall_score}</div>
            <div style={{ color: '#71717a', fontSize: 20, fontWeight: 500 }}>/ 100</div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
            <div style={{ padding: '4px 12px', background: `${getScoreColor(overall_score)}20`, color: getScoreColor(overall_score), borderRadius: 20, fontSize: 12, fontWeight: 700, letterSpacing: '0.5px' }}>
              STATUS: {getScoreLabel(overall_score)}
            </div>
            <div style={{ color: '#34d399', fontSize: 14, fontWeight: 500 }}>↑ +6.4% (30d)</div>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <button onClick={handleAnalyzeContributors} style={{ width: '100%', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '12px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(59, 130, 246, 0.2)'} onMouseOut={e=>e.currentTarget.style.background='rgba(59, 130, 246, 0.1)'}>
              Analyze Score Contributors
            </button>
          </div>
        </div>

        {/* Executive Summary Stats */}
        <div style={{ gridColumn: 'span 4', background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 32, display: 'flex', flexDirection: 'column' }}>
          <div style={{ color: '#a1a1aa', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 24 }}>Executive Summary</div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
            {[
              { label: 'Critical Findings', val: metrics?.critical_findings || 0, color: '#ef4444' },
              { label: 'High Findings', val: metrics?.high_findings || 0, color: '#f97316' },
              { label: 'Medium Findings', val: metrics?.medium_findings || 0, color: '#fbbf24' },
              { label: 'Assets Assessed', val: (metrics?.assets_assessed || 0).toLocaleString(), color: '#fff' },
              { label: 'Failed Controls', val: metrics?.failed_controls || 0, color: '#a1a1aa' },
            ].map(stat => (
              <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: 12 }}>
                <span style={{ color: '#a1a1aa', fontSize: 14 }}>{stat.label}</span>
                <span style={{ color: stat.color, fontSize: 15, fontWeight: 600 }}>{stat.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Domain Breakdown */}
        <div style={{ gridColumn: 'span 4', background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 32, display: 'flex', flexDirection: 'column' }}>
          <div style={{ color: '#a1a1aa', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 24 }}>Domain Breakdown</div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
            {[
              { label: 'Endpoint Security', score: breakdown?.['Endpoint Security'] || 0, icon: <Server size={14} /> },
              { label: 'Authentication controls', score: breakdown?.['Identity Security'] || 0, icon: <Users size={14} /> },
              { label: 'Cloud Security', score: breakdown?.['Cloud Security'] || 0, icon: <Cloud size={14} /> },
              { label: 'Network Security', score: breakdown?.['Network Security'] || 0, icon: <Activity size={14} /> },
              { label: 'Security Controls', score: 87, icon: <ShieldCheck size={14} /> },
            ].map(domain => (
              <div key={domain.label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#e4e4e7', fontSize: 14 }}>
                    <div style={{ color: '#71717a' }}>{domain.icon}</div>
                    {domain.label}
                  </div>
                  <div style={{ color: getScoreColor(domain.score), fontSize: 15, fontWeight: 700 }}>{domain.score}</div>
                </div>
                <div style={{ width: '100%', height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${domain.score}%`, height: '100%', background: getScoreColor(domain.score), borderRadius: 2 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <style>{`
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
