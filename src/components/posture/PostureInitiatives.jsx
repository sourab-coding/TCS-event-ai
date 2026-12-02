import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Target, Users, Calendar, ArrowRight } from 'lucide-react';

export default function PostureInitiatives({ orgName }) {
  const [initiatives, setInitiatives] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/initiatives?org_name=${encodeURIComponent(orgName)}`)
      .then(res => res.json())
      .then(data => {
        setInitiatives(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("API error, failed to fetch initiatives:", err);
        setInitiatives([]);
        setLoading(false);
      });
  }, [orgName]);

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Strategic Initiatives</h1>
          <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Track long-term security projects designed to structurally improve posture.</p>
        </div>
        <button style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
          Create Initiative
        </button>
      </div>

      <div style={{ display: 'grid', gap: 24 }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading initiatives...</div>
        ) : initiatives.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#a1a1aa', background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16 }}>
            <Target size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Active Initiatives</h3>
            <p style={{ margin: 0, fontSize: 14 }}>Create a strategic initiative to track your security projects.</p>
          </div>
        ) : (
          initiatives.map((init) => (
            <div key={init.id} style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '32px', display: 'flex', flexDirection: 'column', gap: 24 }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: 12, borderRadius: 12 }}>
                    <Target size={24} color="#60a5fa" />
                  </div>
                  <div>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: 20, fontWeight: 700, color: '#fff' }}>{init.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#71717a', fontSize: 13, fontWeight: 500 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Users size={14} /> {init.owner}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={14} /> Due: {new Date(init.due_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: init.status === 'COMPLETED' ? '#34d399' : '#60a5fa', background: init.status === 'COMPLETED' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(59, 130, 246, 0.1)', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                  {init.status.replace('_', ' ')}
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, fontWeight: 600 }}>
                  <span style={{ color: '#a1a1aa' }}>Completion Progress</span>
                  <span style={{ color: '#fff' }}>{init.progress}%</span>
                </div>
                <div style={{ width: '100%', height: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ width: `${init.progress}%`, height: '100%', background: init.progress === 100 ? '#34d399' : '#60a5fa', transition: 'width 1s ease' }} />
                </div>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
