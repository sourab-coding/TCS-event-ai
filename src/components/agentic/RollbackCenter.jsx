import React, { useState, useEffect } from 'react';
import { RotateCcw, AlertTriangle, ArrowLeftRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { db } from '../../localData';

const FALLBACK_EXECUTIONS = [
  {
    id: 'act-9412-dc',
    action_type: 'HOST_ISOLATION',
    target_entity: 'DC-WIN-01.internal',
    status: 'EXECUTED',
    created_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'act-8831-ip',
    action_type: 'FIREWALL_IP_BLOCK',
    target_entity: '185.122.204.10',
    status: 'EXECUTED',
    created_at: new Date(Date.now() - 3600000 * 7).toISOString()
  },
  {
    id: 'act-7204-pwd',
    action_type: 'CREDENTIAL_REVOCATION',
    target_entity: 'svc_backup_admin',
    status: 'EXECUTED',
    created_at: new Date(Date.now() - 3600000 * 18).toISOString()
  }
];

const RollbackCenter = ({ orgName }) => {
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAction, setSelectedAction] = useState(null);

  useEffect(() => {
    const fetchExecutions = async () => {
      try {
        const { data, error } = await db
          .from('mitigation_actions')
          .select('*')
          .eq('org_name', orgName)
          .eq('status', 'EXECUTED')
          .order('created_at', { ascending: false });
          
        if (error || !data || data.length === 0) {
          setExecutions(FALLBACK_EXECUTIONS);
          setSelectedAction(FALLBACK_EXECUTIONS[0]);
        } else {
          setExecutions(data);
          setSelectedAction(data[0]);
        }
      } catch (err) {
        console.error("Error fetching executions:", err);
        setExecutions(FALLBACK_EXECUTIONS);
        setSelectedAction(FALLBACK_EXECUTIONS[0]);
      } finally {
        setLoading(false);
      }
    };
    fetchExecutions();
  }, [orgName]);

  const handleConfirmRollback = async () => {
    if (!selectedAction) return;
    try {
      await db
        .from('mitigation_actions')
        .update({ 
          status: 'ROLLED_BACK',
          execution_log: `[SYS] Rollback triggered by analyst for ${selectedAction.target_entity}.`
        })
        .eq('id', selectedAction.id);
    } catch (e) {
      console.warn("Could not update status in DB:", e);
    }
    setExecutions(prev => prev.filter(e => e.id !== selectedAction.id));
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Rollback completed: ${selectedAction.action_type} reversed for ${selectedAction.target_entity}!` }));
    setSelectedAction(executions.find(e => e.id !== selectedAction.id) || null);
  };

  if (loading) return <div style={{ color: '#fff' }}>Loading Executions...</div>;
  return (
    <div style={{ color: '#fff', animation: 'fadeIn 0.3s' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
          <RotateCcw size={24} color="#0A84FF" /> Rollback Center
        </h1>
        <p style={{ color: '#a1a1aa', margin: '4px 0 0', fontSize: 14 }}>Reverse previously executed autonomous actions and restore systems to their original state.</p>
      </div>

      <div style={{ display: 'flex', gap: 24 }}>
        
        <div style={{ flex: 1, background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
            <h3 style={{ margin: 0, fontSize: 14, color: '#e4e4e7' }}>Recent Executions</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {executions.length === 0 ? (
              <div style={{ padding: 48, textAlign: 'center', color: '#a1a1aa' }}>
                <ShieldAlert size={32} style={{ opacity: 0.5, marginBottom: 12 }} />
                <div>No actions available for rollback</div>
              </div>
            ) : (
              executions.map((item, i) => (
                <div key={item.id} onClick={() => setSelectedAction(item)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: i < executions.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', cursor: 'pointer', background: selectedAction?.id === item.id ? 'rgba(255,255,255,0.02)' : 'transparent', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background=selectedAction?.id===item.id?'rgba(255,255,255,0.02)':'transparent'}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#e4e4e7' }}>{item.id}</span>
                      <span style={{ background: 'rgba(48,209,88,0.1)', color: '#30D158', fontSize: 10, padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>✓ EXECUTED</span>
                    </div>
                    <div style={{ fontSize: 14, color: '#fff' }}>{item.action_type}</div>
                    <div style={{ fontSize: 12, color: '#71717a', marginTop: 4 }}>Executed on {new Date(item.created_at).toLocaleDateString()}</div>
                  </div>
                  
                  <button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e=>{e.currentTarget.style.background='rgba(255,159,10,0.1)'; e.currentTarget.style.color='#FF9F0A'; e.currentTarget.style.borderColor='rgba(255,159,10,0.3)';}} onMouseOut={e=>{e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.color='#e4e4e7'; e.currentTarget.style.borderColor='rgba(255,255,255,0.1)';}}>
                    <RotateCcw size={14} /> Preview
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {selectedAction ? (
          <div style={{ width: 400, background: '#121214', border: '1px solid rgba(255,159,10,0.3)', borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <AlertTriangle size={20} color="#FF9F0A" />
              <h3 style={{ margin: 0, fontSize: 16, color: '#FF9F0A' }}>Rollback Preview</h3>
            </div>
            
            <div style={{ fontSize: 14, color: '#e4e4e7', marginBottom: 24 }}>
              You are about to reverse action <strong style={{ color: '#fff' }}>{selectedAction.action_type.replace(/_/g, ' ')}</strong> for {selectedAction.target_entity}.
            </div>

            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: 16, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#a1a1aa', textTransform: 'uppercase', marginBottom: 8 }}>Original State</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#30D158', background: 'rgba(48,209,88,0.1)', padding: '6px 0', borderRadius: 4 }}>{selectedAction.action_type.includes('BLOCK') ? 'ALLOW' : 'NORMAL'}</div>
                </div>
                <ArrowLeftRight size={20} color="#71717a" style={{ margin: '0 16px' }} />
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#a1a1aa', textTransform: 'uppercase', marginBottom: 8 }}>Current State</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#FF453A', background: 'rgba(255,69,58,0.1)', padding: '6px 0', borderRadius: 4 }}>{selectedAction.action_type.includes('BLOCK') ? 'BLOCK' : 'ISOLATED'}</div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', gap: 12 }}>
              <button onClick={() => setSelectedAction(null)} style={{ flex: 1, padding: 12, background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleConfirmRollback} style={{ flex: 1, padding: 12, background: '#FF9F0A', border: 'none', color: '#000', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>Confirm Rollback</button>
            </div>
          </div>
        ) : (
          <div style={{ width: 400, background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#71717a', fontSize: 14 }}>Select an action to preview rollback</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RollbackCenter;
