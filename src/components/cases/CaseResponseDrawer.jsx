import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Zap, X, ShieldAlert, AlertTriangle, Terminal, Lock, Activity, CheckCircle, User } from 'lucide-react';

const CaseResponseDrawer = ({ isOpen, onClose, caseId }) => {
  const [executing, setExecuting] = useState(null);
  const [completed, setCompleted] = useState([]);
  const [playbooks, setPlaybooks] = useState([
    {
      id: 'pb-01',
      name: 'Isolate Compromised Host',
      description: 'Interact with EDR to isolate WS-047-PROD from the network immediately.',
      risk: 'High'
    },
    {
      id: 'pb-02',
      name: 'Revoke User Sessions',
      description: 'Force logout all active sessions for Admin (U-184) via Identity Provider.',
      risk: 'Medium'
    },
    {
      id: 'pb-03',
      name: 'Block Malicious IP',
      description: 'Add 143.198.x.x to the Global Firewall Blocklist.',
      risk: 'Low'
    }
  ]);

  useEffect(() => {
    apiFetch('http://localhost:8011/api/cases/playbooks/all')
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          setPlaybooks(data);
        }
      })
      .catch(() => {});
  }, []);

  const getPlaybookIcon = (name, risk) => {
    if (name.toLowerCase().includes('isolate') || name.toLowerCase().includes('host')) return <Lock size={20} color="#0A84FF" />;
    if (name.toLowerCase().includes('user') || name.toLowerCase().includes('session')) return <User size={20} color="#f97316" />;
    return <ShieldAlert size={20} color="#ef4444" />;
  };

  const handleExecute = async (playbook) => {
    setExecuting(playbook.id);
    
    try {
      const res = await apiFetch(`http://localhost:8011/api/cases/${caseId}/playbooks/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playbook_name: playbook.name,
          playbook_description: playbook.description,
          executed_by: 'SOC Analyst'
        })
      });
      
      if (res.ok) {
        // Simulate a slight delay for realism before showing success
        setTimeout(() => {
          setExecuting(null);
          setCompleted([...completed, playbook.id]);
          // Dispatch event to refresh timeline in CaseDetail
          window.dispatchEvent(new CustomEvent('refresh-timeline'));
        }, 1200);
      }
    } catch (e) {
      console.error(e);
      setExecuting(null);
    }
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 90,
          opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? 'all' : 'none', transition: 'opacity 0.3s ease', backdropFilter: 'blur(2px)'
        }}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width: 440, background: '#1c1c1e', zIndex: 100,
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)', transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          borderLeft: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column',
          boxShadow: '-10px 0 30px rgba(0,0,0,0.5)'
        }}
      >
        <div style={{ padding: '24px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(to right, rgba(28,28,30,1), rgba(28,28,30,0.95))' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Zap size={20} color="#FF9F0A" /> SOAR Command Center
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#a1a1aa' }}>Execute automated mitigation playbooks.</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 24, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {playbooks.map(pb => (
            <div key={pb.id} style={{ 
              background: '#121214', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: 20,
              transition: 'all 0.2s', opacity: executing === pb.id ? 0.7 : 1
            }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                  {pb.icon || getPlaybookIcon(pb.name, pb.risk)}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 4px', fontSize: 15, color: '#fff' }}>{pb.name}</h3>
                  <p style={{ margin: 0, fontSize: 13, color: '#a1a1aa', lineHeight: 1.5 }}>{pb.description}</p>
                </div>
              </div>
              
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px dashed rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 11, color: '#71717a', textTransform: 'uppercase', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  Business Risk: <span style={{ color: pb.risk === 'High' ? '#ef4444' : pb.risk === 'Medium' ? '#f97316' : '#30D158' }}>{pb.risk}</span>
                </div>
                
                {completed.includes(pb.id) ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#30D158', fontSize: 13, fontWeight: 600 }}>
                    <CheckCircle size={16} /> Executed
                  </div>
                ) : (
                  <button 
                    onClick={() => handleExecute(pb)}
                    disabled={executing !== null}
                    style={{ 
                      background: executing === pb.id ? 'transparent' : 'rgba(10, 132, 255, 0.1)', 
                      border: `1px solid ${executing === pb.id ? '#0A84FF' : 'rgba(10, 132, 255, 0.2)'}`, 
                      color: '#0A84FF', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, 
                      display: 'flex', alignItems: 'center', gap: 8, cursor: executing ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {executing === pb.id ? (
                      <><Activity size={14} className="animate-spin" /> Firing...</>
                    ) : (
                      <><Terminal size={14} /> Run Playbook</>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <div style={{ padding: 20, borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
           <div style={{ fontSize: 11, color: '#71717a', textAlign: 'center' }}>
             All SOAR executions are permanently logged in the Case Timeline audit trail.
           </div>
        </div>
      </div>
      
      {/* Add a simple CSS spin animation class if not present globally */}
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
      `}</style>
    </>
  );
};

export default CaseResponseDrawer;
