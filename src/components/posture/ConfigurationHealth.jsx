import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Settings, Shield, AlertTriangle } from 'lucide-react';

export default function ConfigurationHealth({ orgName }) {
  const [healthStream, setHealthStream] = useState([]);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/health_stream?org_name=${encodeURIComponent(orgName)}`)
      .then(res => res.json())
      .then(data => setHealthStream(data))
      .catch(err => {
        console.error("API Error, couldn't fetch config health stream", err);
      });
  }, [orgName]);

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Configuration Health</h1>
        <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Real-time event stream of configuration compliance checks across all environments.</p>
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
        
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr', padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#71717a', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          <div>Config Source</div>
          <div>Configuration Key</div>
          <div>Status</div>
          <div style={{ textAlign: 'right' }}>Time</div>
        </div>

        {/* Rows */}
        {healthStream.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Connecting to health stream...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {healthStream.map((event, idx) => (
              <div key={event.id} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr', padding: '16px 24px', borderBottom: idx === healthStream.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)', alignItems: 'center', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Settings size={16} color="#a1a1aa" />
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{event.source}</div>
                </div>

                <div style={{ color: '#a1a1aa', fontSize: 13, fontFamily: '"JetBrains Mono", monospace' }}>
                  {event.config_key}
                </div>
                
                <div>
                  {event.status === 'COMPLIANT' ? (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#34d399', background: 'rgba(52, 211, 153, 0.1)', padding: '4px 10px', borderRadius: 12, fontSize: 12, fontWeight: 700 }}>
                      <Shield size={14} /> COMPLIANT
                    </div>
                  ) : (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '4px 10px', borderRadius: 12, fontSize: 12, fontWeight: 700 }}>
                      <AlertTriangle size={14} /> VIOLATION
                    </div>
                  )}
                </div>

                <div style={{ color: '#71717a', fontSize: 13, textAlign: 'right' }}>
                  {new Date(event.timestamp).toLocaleTimeString()}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
