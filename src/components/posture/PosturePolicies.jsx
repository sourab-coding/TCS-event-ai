import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { FileText, Sliders, Shield, AlertTriangle } from 'lucide-react';

export default function PosturePolicies({ orgName }) {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/policies?org_name=${encodeURIComponent(orgName)}`)
      .then(res => res.json())
      .then(data => {
        setPolicies(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("API error, failed to fetch policies:", err);
        setPolicies([]);
        setLoading(false);
      });
  }, [orgName]);

  const toggleEnforcement = (id) => {
    setPolicies(prev => prev.map(pol => 
      pol.id === id ? { ...pol, enforcement: pol.enforcement === 'ACTIVE' ? 'MONITOR_ONLY' : 'ACTIVE' } : pol
    ));
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Posture Rule Engine</h1>
          <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Configure score penalties and weights for your custom security framework.</p>
        </div>
        <button style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sliders size={18} /> New Rule
        </button>
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
        
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr', padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#71717a', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          <div>Rule Name</div>
          <div>Trigger Condition</div>
          <div>Score Penalty</div>
          <div style={{ textAlign: 'right' }}>Enforcement</div>
        </div>

        {/* Rows */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading rule engine...</div>
        ) : policies.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>No policies configured.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {policies.map((pol, idx) => (
              <div key={pol.id} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr', padding: '20px 24px', borderBottom: idx === policies.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)', alignItems: 'center', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <FileText size={16} color="#a1a1aa" />
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{pol.name}</div>
                </div>

                <div style={{ color: '#a1a1aa', fontSize: 13, fontFamily: '"JetBrains Mono", monospace' }}>
                  {pol.condition}
                </div>
                
                <div style={{ color: '#ef4444', fontSize: 14, fontWeight: 700 }}>
                  {pol.penalty}
                </div>

                <div style={{ textAlign: 'right' }}>
                  <button onClick={() => toggleEnforcement(pol.id)} style={{ background: pol.enforcement === 'ACTIVE' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(255,255,255,0.05)', border: 'none', color: pol.enforcement === 'ACTIVE' ? '#34d399' : '#a1a1aa', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {pol.enforcement === 'ACTIVE' ? <Shield size={14} /> : <AlertTriangle size={14} />}
                    {pol.enforcement}
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
