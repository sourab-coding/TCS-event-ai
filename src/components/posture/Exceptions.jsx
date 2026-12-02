import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Lock, FileText, CheckCircle, Clock } from 'lucide-react';

export default function Exceptions({ orgName }) {
  const [exceptions, setExceptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/exceptions?org_name=${encodeURIComponent(orgName)}`)
      .then(res => res.json())
      .then(data => {
        setExceptions(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("API error, failed to fetch exceptions:", err);
        setExceptions([]);
        setLoading(false);
      });
  }, [orgName]);

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Risk Acceptance Exceptions</h1>
        <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Manage approved policy bypasses and their expiration timelines.</p>
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
        
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr 1fr 1fr 1fr', padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#71717a', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          <div>Bypassed Control</div>
          <div>Business Justification</div>
          <div>Accepted By</div>
          <div>Expiration</div>
          <div style={{ textAlign: 'right' }}>Status</div>
        </div>

        {/* Rows */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading exceptions...</div>
        ) : exceptions.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>No active exceptions found.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {exceptions.map((exc, idx) => (
              <div key={exc.id} style={{ display: 'grid', gridTemplateColumns: '2fr 3fr 1fr 1fr 1fr', padding: '20px 24px', borderBottom: idx === exceptions.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)', alignItems: 'center', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Lock size={16} color="#a1a1aa" />
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{exc.control}</div>
                </div>

                <div style={{ color: '#a1a1aa', fontSize: 14 }}>
                  {exc.reason}
                </div>

                <div style={{ color: '#e4e4e7', fontSize: 13, fontWeight: 500 }}>
                  {exc.risk_accepted_by}
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fbbf24', fontSize: 13, fontWeight: 600 }}>
                  <Clock size={14} /> 
                  {exc.expires_at === 'PERMANENT' ? 'Permanent' : new Date(exc.expires_at).toLocaleDateString()}
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#34d399', background: 'rgba(52, 211, 153, 0.1)', padding: '4px 10px', borderRadius: 12, fontSize: 12, fontWeight: 700 }}>
                    <CheckCircle size={14} /> {exc.status}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
