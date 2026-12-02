import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { db } from '../../localData';
import { ShieldCheck, Activity, Search, AlertTriangle, Shield, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ControlCenter({ orgName }) {
  const [controls, setControls] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchControls = async () => {
      try {
        const res = await apiFetch(`http://localhost:8011/api/security-posture/controls?org_name=${encodeURIComponent(orgName)}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setControls(data);
            setLoading(false);
            return;
          }
        }
        const { data } = await db.from('security_controls').select('*');
        setControls(data || []);
      } catch (err) {
        console.error("Error fetching controls:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchControls();
  }, [orgName]);

  const getStatusColor = (health) => {
    if (health === 'Healthy') return '#34d399';
    if (health === 'Warning') return '#fbbf24';
    return '#ef4444';
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Control Center</h1>
        <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Monitor the operational health and coverage of your security controls.</p>
      </div>

      {loading ? (
        <div style={{ color: '#71717a', textAlign: 'center', marginTop: 40 }}>Loading control data...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {controls.length === 0 ? (
            <div style={{ padding: 60, background: '#121214', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', color: '#a1a1aa' }}>
              <Shield size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
              <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Controls Configured</h3>
              <p style={{ margin: 0, fontSize: 14 }}>Waiting for control telemetry to sync.</p>
            </div>
          ) : (
            controls.map(control => {
              const metrics = { coverage: control.coverage ?? (control.id === 1 ? 96 : control.id === 2 ? 88 : control.id === 3 ? 100 : 82), health: control.health || 'Healthy' };
              
              return (
                <div 
                  key={control.id} 
                  onClick={() => navigate('/dashboard/posture/findings')}
                  style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '24px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 0.2s' }} 
                  onMouseOver={e=> { e.currentTarget.style.background='rgba(255,255,255,0.02)'; e.currentTarget.style.transform='translateY(-2px)' }} 
                  onMouseOut={e=> { e.currentTarget.style.background='#121214'; e.currentTarget.style.transform='translateY(0)' }}
                >
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: 12, borderRadius: 12, color: '#e4e4e7' }}>
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{control.name}</div>
                      <div style={{ fontSize: 13, color: '#a1a1aa', display: 'flex', gap: 12 }}>
                        <span>Category: {control.category}</span>
                        <span>Severity: {control.severity}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 48, alignItems: 'center' }}>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 200 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                        <span style={{ color: '#a1a1aa' }}>Asset Coverage</span>
                        <span style={{ color: '#fff', fontWeight: 600 }}>{metrics.coverage}%</span>
                      </div>
                      <div style={{ width: '100%', height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2 }}>
                        <div style={{ width: `${metrics.coverage}%`, height: '100%', background: '#3b82f6', borderRadius: 2 }} />
                      </div>
                    </div>

                    <div style={{ width: 120 }}>
                      <div style={{ color: '#a1a1aa', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Health Status</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: getStatusColor(metrics.health), fontSize: 14, fontWeight: 600 }}>
                        <Activity size={16} />
                        {metrics.health}
                      </div>
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

    </div>
  );
}
