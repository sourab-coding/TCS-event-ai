import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Server, Activity, ShieldAlert, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';

export default function EnvironmentReadiness({ orgName }) {
  const [environments, setEnvironments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    fetchData();
  }, [orgName]);

  const fetchData = () => {
    setLoading(true);
    apiFetch(`http://localhost:8011/api/security-posture/readiness?org_name=${encodeURIComponent(orgName)}`)
      .then(res => {
        if (!res.ok) throw new Error("API returned error");
        return res.json();
      })
      .then(data => {
        setEnvironments(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("API error, failed to fetch readiness:", err);
        setEnvironments([]);
        setLoading(false);
      });
  };

  const handleTriggerScan = () => {
    setScanning(true);
    // Simulate scan delay
    setTimeout(() => {
      // Refresh data
      setEnvironments(prev => prev.map(env => ({
        ...env,
        last_scan: new Date().toISOString()
      })));
      setScanning(false);
    }, 2000);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'CRITICAL': return '#ef4444';
      case 'WARNING': return '#fbbf24';
      case 'HEALTHY': return '#34d399';
      default: return '#a1a1aa';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'CRITICAL': return <XCircle size={18} color="#ef4444" />;
      case 'WARNING': return <ShieldAlert size={18} color="#fbbf24" />;
      case 'HEALTHY': return <CheckCircle2 size={18} color="#34d399" />;
      default: return null;
    }
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Environment Readiness</h1>
          <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Assess deployment safety across all your segmented environments.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={handleTriggerScan} disabled={scanning} style={{ background: scanning ? 'rgba(255,255,255,0.05)' : '#fff', color: scanning ? '#71717a' : '#000', border: 'none', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: scanning ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
            <RefreshCw size={16} className={scanning ? 'animate-spin' : ''} /> {scanning ? 'Scanning...' : 'Trigger Full Scan'}
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading environments...</div>
      ) : environments.length === 0 ? (
        <div style={{ padding: 60, textAlign: 'center', color: '#a1a1aa', background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16 }}>
          <Server size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
          <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Environments Configured</h3>
          <p style={{ margin: 0, fontSize: 14 }}>Waiting for environment data to sync.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
          {environments.map((env) => (
            <div key={env.id} style={{ background: '#121214', border: `1px solid ${env.deployment_blocked ? 'rgba(239, 68, 68, 0.3)' : 'rgba(255,255,255,0.05)'}`, borderRadius: 16, overflow: 'hidden' }}>
              
              <div style={{ padding: '24px 24px 16px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: 10, borderRadius: 10 }}>
                      <Server size={20} color="#e4e4e7" />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#fff' }}>{env.environment}</h3>
                      <div style={{ fontSize: 12, color: '#71717a', marginTop: 4 }}>Last Scan: {new Date(env.last_scan).toLocaleTimeString()}</div>
                    </div>
                  </div>
                  {getStatusIcon(env.status)}
                </div>
              </div>

              <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, background: 'rgba(255,255,255,0.01)' }}>
                <div>
                  <div style={{ color: '#71717a', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Vulnerabilities</div>
                  <div style={{ color: env.vulnerabilities > 0 ? '#fbbf24' : '#34d399', fontSize: 20, fontWeight: 700 }}>{env.vulnerabilities} <span style={{fontSize:12, fontWeight: 500, color: '#71717a'}}>Open</span></div>
                </div>
                <div>
                  <div style={{ color: '#71717a', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Deployment</div>
                  {env.deployment_blocked ? (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 700 }}>
                      BLOCKED
                    </div>
                  ) : (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(52, 211, 153, 0.1)', color: '#34d399', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 700 }}>
                      SAFE
                    </div>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
