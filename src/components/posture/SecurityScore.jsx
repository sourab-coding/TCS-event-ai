import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, TrendingDown, Shield, Server, Cloud, Activity } from 'lucide-react';

export default function SecurityScore({ orgName }) {
  const [scoreData, setScoreData] = useState(null);
  
  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/score_detail?org_name=${encodeURIComponent(orgName)}`)
      .then(res => res.json())
      .then(data => setScoreData(data))
      .catch(err => {
        console.error("API Error, couldn't fetch score detail", err);
      });
  }, [orgName]);

  if (!scoreData) {
    return <div style={{ padding: 40, color: '#71717a', textAlign: 'center' }}>Calculating precise score factors...</div>;
  }

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Score Deep Dive</h1>
        <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Transparent breakdown of how your 78/100 score is calculated.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
        
        {/* Main Score Card */}
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 72, fontWeight: 800, color: '#fff', letterSpacing: '-2px', lineHeight: 1 }}>{scoreData.overall}</div>
          <div style={{ color: '#71717a', fontSize: 18, fontWeight: 600, marginTop: 8 }}>/ 100 Points</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 24, background: 'rgba(52, 211, 153, 0.1)', color: '#34d399', padding: '8px 16px', borderRadius: 20, fontSize: 14, fontWeight: 700 }}>
            <TrendingUp size={16} /> +4.2% This Month
          </div>
        </div>

        {/* Breakdown Matrix */}
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '32px' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', margin: '0 0 24px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Domain Contributions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {scoreData.factors.map((factor, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '16px 20px', borderRadius: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#e4e4e7', fontWeight: 600 }}>
                  <Activity size={16} color="#71717a" /> {factor.domain}
                </div>
                <div style={{ color: '#a1a1aa', fontSize: 14 }}>Weight: <span style={{color: '#fff', fontWeight: 600}}>{factor.weight}</span></div>
                <div style={{ color: '#a1a1aa', fontSize: 14 }}>Score: <span style={{color: '#fff', fontWeight: 600}}>{factor.score}</span></div>
                <div style={{ color: '#34d399', fontSize: 15, fontWeight: 700, textAlign: 'right' }}>{factor.impact}</div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '32px', marginTop: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', margin: '0 0 24px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Active Penalties</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {scoreData.penalties.map((pen, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 20px', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 12, background: pen.active ? 'rgba(239, 68, 68, 0.05)' : 'rgba(255,255,255,0.02)', opacity: pen.active ? 1 : 0.5 }}>
              <div style={{ color: '#fff', fontWeight: 600 }}>{pen.issue}</div>
              <div style={{ color: '#ef4444', fontWeight: 700 }}>{pen.impact}</div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
