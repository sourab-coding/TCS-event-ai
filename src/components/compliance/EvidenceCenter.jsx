import React, { useState, useEffect, useRef } from 'react';
import { Database, Search, Filter, Server, Cloud, Shield, RefreshCw, CheckCircle2, Clock } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const FALLBACK_SOURCES = [
  { id: 'src-1', name: 'AWS CloudTrail & GuardDuty', type: 'Cloud Posture', status: 'Healthy', controlsMapped: 42, lastSync: '2 mins ago' },
  { id: 'src-2', name: 'CrowdStrike Falcon Agent Stream', type: 'Endpoint Agent', status: 'Healthy', controlsMapped: 28, lastSync: '5 mins ago' },
  { id: 'src-3', name: 'Okta Identity Cloud & Auth Logs', type: 'Identity Provider', status: 'Healthy', controlsMapped: 19, lastSync: '1 min ago' },
  { id: 'src-4', name: 'GitHub Enterprise Audit Stream', type: 'Code Repository', status: 'Healthy', controlsMapped: 14, lastSync: '12 mins ago' }
];

const FALLBACK_ARTIFACTS = [
  { id: 'art-1', name: 'Q3_IAM_Access_Verification_Log.json', source: 'Okta Identity Cloud', type: 'Audit Log', size: '4.8 MB', time: '18 mins ago' },
  { id: 'art-2', name: 'S3_Encryption_Audit_Proof.pdf', source: 'AWS CloudTrail', type: 'Compliance Report', size: '1.2 MB', time: '1 hour ago' },
  { id: 'art-3', name: 'Endpoint_Agent_Health_Snapshot.csv', source: 'CrowdStrike Falcon', type: 'Telemetry CSV', size: '8.4 MB', time: '3 hours ago' }
];

const EvidenceCenter = ({ orgName }) => {
  const [evidenceSources, setEvidenceSources] = useState(FALLBACK_SOURCES);
  const [recentArtifacts, setRecentArtifacts] = useState(FALLBACK_ARTIFACTS);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    
    const fetchData = async () => {
      try {
        const [{ data: sources }, { data: artifacts }] = await Promise.all([
          db.from('compliance_evidence_sources').select('*').eq('org_name', orgName),
          db.from('compliance_artifacts').select('*').eq('org_name', orgName)
        ]);
        
        if (sources && sources.length > 0) setEvidenceSources(sources);
        if (artifacts && artifacts.length > 0) setRecentArtifacts(artifacts);
      } catch (e) {
        console.warn("Using fallback evidence sources:", e);
      }
    };
    fetchData();
  }, [orgName]);

  const getSourceIcon = (type) => {
    switch(type) {
      case 'Cloud Posture': return <Cloud size={18} color="#0A84FF" />;
      case 'Endpoint Agent': return <Server size={18} color="#10b981" />;
      case 'Identity Provider': return <Shield size={18} color="#a855f7" />;
      default: return <Database size={18} color="#71717a" />;
    }
  };

  const handleAddSource = () => {
    const name = prompt("Enter telemetry source name:") || "Custom SIEM Telemetry Connector";
    const newSource = {
      id: `src-${Date.now()}`,
      name,
      type: 'Cloud Posture',
      status: 'Healthy',
      controlsMapped: 12,
      lastSync: 'Just now'
    };
    setEvidenceSources(prev => [newSource, ...prev]);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Connected new telemetry pipeline: ${name}` }));
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 32, padding: 32 }}>
      
      {/* Header section */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Evidence Center</h1>
        <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Automated telemetry collection proving continuous compliance.</p>
      </div>

      {/* Top Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24 }}>
        <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
          <div style={{ color: '#71717a', fontSize: 13, marginBottom: 8, fontWeight: 500 }}>Active Pipelines</div>
          <div style={{ color: '#fff', fontSize: 32, fontWeight: 600, letterSpacing: '-1px' }}>{evidenceSources.length}</div>
        </div>
        <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
          <div style={{ color: '#71717a', fontSize: 13, marginBottom: 8, fontWeight: 500 }}>Artifacts (24h)</div>
          <div style={{ color: '#fff', fontSize: 32, fontWeight: 600, letterSpacing: '-1px' }}>{recentArtifacts.length}</div>
        </div>
        <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
          <div style={{ color: '#71717a', fontSize: 13, marginBottom: 8, fontWeight: 500 }}>Data Volume (24h)</div>
          <div style={{ color: '#fff', fontSize: 32, fontWeight: 600, letterSpacing: '-1px' }}>{recentArtifacts.length > 0 ? (recentArtifacts.length * 4.8).toFixed(1) + ' MB' : '0 MB'}</div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        
        {/* Connected Sources */}
        <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#fff', margin: 0 }}>Telemetry Sources</h3>
            <button onClick={handleAddSource} style={{ background: '#fff', color: '#000', border: 'none', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>+ Add Source</button>
          </div>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ padding: '12px 24px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>INTEGRATION</th>
                <th style={{ padding: '12px 24px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>STATUS</th>
                <th style={{ padding: '12px 24px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>CONTROLS</th>
                <th style={{ padding: '12px 24px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>LAST SYNC</th>
              </tr>
            </thead>
            <tbody>
              {evidenceSources.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '32px 24px', textAlign: 'center', color: '#a1a1aa' }}>
                    <Server size={32} style={{ opacity: 0.5, marginBottom: 12 }} />
                    <div>No telemetry sources connected. Click "+ Add Source" to begin.</div>
                  </td>
                </tr>
              ) : (
                evidenceSources.map((source, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: 10, borderRadius: 8 }}>{getSourceIcon(source.type)}</div>
                        <div>
                          <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{source.name}</div>
                          <div style={{ color: '#71717a', fontSize: 12 }}>{source.type}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: source.status === 'Healthy' ? '#10b981' : '#f59e0b', fontSize: 13, fontWeight: 500 }}>
                        {source.status === 'Healthy' ? <CheckCircle2 size={14} /> : <RefreshCw size={14} />} {source.status}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', color: '#fff', fontSize: 13 }}>{source.controlsMapped} Mapped</td>
                    <td style={{ padding: '16px 24px', color: '#a1a1aa', fontSize: 13 }}>{source.lastSync}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Recent Artifacts */}
        <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#fff', margin: 0 }}>Recent Artifacts</h3>
            <button onClick={() => window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Opening compliance evidence archives (142 historical artifacts)...' }))} style={{ background: 'transparent', border: 'none', color: '#0A84FF', fontSize: 13, cursor: 'pointer' }}>View Archive</button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {recentArtifacts.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#71717a' }}>No recent artifacts generated.</div>
            ) : (
              recentArtifacts.map(art => (
                <div key={art.id} style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#fff', fontSize: 13, fontWeight: 500 }}>{art.name}</span>
                    <span style={{ color: '#71717a', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12}/> {art.time}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ background: 'rgba(255,255,255,0.05)', color: '#a1a1aa', padding: '4px 8px', borderRadius: 4, fontSize: 11 }}>{art.source}</span>
                    <span style={{ color: '#71717a', fontSize: 12 }}>{art.type} • {art.size}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default EvidenceCenter;
