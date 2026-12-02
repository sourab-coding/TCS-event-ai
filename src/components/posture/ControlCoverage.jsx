import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';

export default function ControlCoverage({ orgName }) {
  const [controls, setControls] = useState([]);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/coverage?org_name=${encodeURIComponent(orgName)}`)
      .then(res => {
        if (!res.ok) throw new Error('Could not load control coverage');
        return res.json();
      })
      .then(data => setControls(data))
      .catch(err => {
        console.error("API Error, couldn't fetch coverage heatmap", err);
      });
  }, [orgName]);


  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Control Coverage</h1>
        <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Evaluation results for each security control.</p>
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
        
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#71717a', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          <div>Control</div>
          <div style={{ textAlign: 'center' }}>Healthy</div>
          <div style={{ textAlign: 'center' }}>Warning</div>
          <div style={{ textAlign: 'center' }}>Failed</div>
        </div>

        {/* Rows */}
        {controls.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>No control evaluations are available.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {controls.map((control, idx) => (
              <div key={control.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', padding: '16px 24px', borderBottom: idx === controls.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)', alignItems: 'center', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ShieldCheck size={16} color="#a1a1aa" />
                  <div>
                    <div style={{ color: '#0A84FF', fontSize: 14, fontWeight: 600 }}>{control.name}</div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  {control.healthy}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  {control.warning}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  {control.failed}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
