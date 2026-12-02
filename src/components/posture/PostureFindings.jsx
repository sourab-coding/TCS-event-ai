import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ShieldAlert, CheckCircle, Clock } from 'lucide-react';

export default function PostureFindings({ orgName }) {
  const navigate = useNavigate();
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFindings = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`http://localhost:8011/api/security-posture/findings?org_name=${encodeURIComponent(orgName)}`);
        if (res.ok) {
          const data = await res.json();
          setFindings(data || []);
        }
      } catch (err) {
        console.error("Error fetching posture findings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFindings();
  }, [orgName]);

  const getSeverityStyle = (sev) => {
    switch (sev) {
      case 'CRITICAL': return { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' };
      case 'HIGH': return { bg: 'rgba(249, 115, 22, 0.1)', color: '#f97316' };
      case 'MEDIUM': return { bg: 'rgba(251, 191, 36, 0.1)', color: '#fbbf24' };
      default: return { bg: 'rgba(161, 161, 170, 0.1)', color: '#a1a1aa' };
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'OPEN': return '#ef4444';
      case 'IN_PROGRESS': return '#3b82f6';
      case 'MITIGATED': return '#10b981';
      default: return '#71717a';
    }
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Posture Findings</h1>
          <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Review and remediate security control gaps and misconfigurations.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Export CSV</button>
        </div>
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
        
        {/* Table Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1.5fr 1fr 1fr 1fr 1fr', gap: 16, padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#71717a', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          <div>Finding ID</div>
          <div>Severity</div>
          <div>Asset ID</div>
          <div>Risk Score</div>
          <div>Status</div>
          <div>Detected</div>
          <div>Actions</div>
        </div>

        {/* Table Body */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading findings...</div>
        ) : findings.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>No findings found in the database.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {findings.map((finding, idx) => {
              const sevStyle = getSeverityStyle(finding.severity);
              return (
                <div key={finding.id} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1.5fr 1fr 1fr 1fr 1fr', gap: 16, padding: '16px 24px', borderBottom: idx === findings.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)', alignItems: 'center', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                  
                  <div style={{ color: '#e4e4e7', fontSize: 14, fontWeight: 500, fontFamily: '"JetBrains Mono", monospace' }}>
                    {finding.finding_key}
                  </div>
                  
                  <div>
                    <span style={{ display: 'inline-flex', padding: '4px 8px', background: sevStyle.bg, color: sevStyle.color, borderRadius: 4, fontSize: 12, fontWeight: 700 }}>
                      {finding.severity}
                    </span>
                  </div>
                  
                  <div style={{ color: '#a1a1aa', fontSize: 13, fontFamily: '"JetBrains Mono", monospace' }}>
                    {finding.asset_id ? finding.asset_id.split('-')[0] + '...' : '—'}
                  </div>
                  
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>
                    {finding.risk_score}
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: getStatusColor(finding.status), fontSize: 13, fontWeight: 600 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: getStatusColor(finding.status) }} />
                    {finding.status}
                  </div>
                  
                  <div style={{ color: '#71717a', fontSize: 13 }}>
                    {new Date(finding.first_detected).toLocaleDateString()}
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
                    <button 
                      onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/alerts`); }}
                      style={{ background: '#0A84FF', border: 'none', color: '#fff', padding: '4px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', transition: 'background 0.2s' }}
                    >
                      Investigate Threat
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
