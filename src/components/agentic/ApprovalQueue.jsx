import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../localData';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Check, X, ShieldQuestion, Activity, Cpu } from 'lucide-react';
import gsap from 'gsap';

const ApprovalQueue = ({ orgName }) => {
  const navigate = useNavigate();
  const [pendingActions, setPendingActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const listRef = useRef(null);

  useEffect(() => {
    fetchPending();

    const timer = setInterval(fetchPending, 3000);
    return () => clearInterval(timer);
  }, [orgName]);

  useEffect(() => {
    if (!loading && listRef.current) {
      gsap.fromTo(listRef.current.children,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out' }
      );
    }
  }, [loading]);

  const fetchPending = async () => {
    try {
      const { data, error } = await db
        .from('mitigation_actions')
        .select('*')
        .eq('org_name', orgName)
        .eq('status', 'PENDING')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setPendingActions(data || []);
    } catch (err) {
      console.error('Error fetching approval queue:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (id, decision) => {
    try {
      const { error } = await db
        .from('mitigation_actions')
        .update({ status: decision })
        .eq('id', id);
        
      if (error) throw error;
      
      // The real-time subscription will automatically remove it from the list.
    } catch (err) {
      console.error(`Error marking action as ${decision}:`, err);
    }
  };

  const handleSimulatePendingAction = async () => {
    const simAction = {
      id: `act-${Date.now()}`,
      org_name: orgName,
      action_type: 'HOST_ISOLATION_AND_CREDENTIAL_REVOCATION',
      target_entity: 'DC-WIN-01.internal',
      status: 'PENDING',
      details: 'Automated correlation: abnormal Mimikatz LSASS dumping on Domain Controller.',
      confidence_score: 0.95,
      created_at: new Date().toISOString()
    };
    try {
      await db.from('mitigation_actions').insert(simAction);
    } catch (e) {
      console.warn("Could not insert action in SQLite:", e);
    }
    setPendingActions([simAction, ...pendingActions]);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'New pending mitigation action queued for approval!' }));
  };

  if (loading) return <div style={{ color: '#98989D' }}>Loading Approval Queue...</div>;

  if (pendingActions.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '100px 0' }}>
        <div style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(48, 209, 88, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
          <Check size={40} color="#30D158" />
        </div>
        <h2 style={{ color: '#fff', fontSize: 24, fontWeight: 700, margin: '0 0 8px 0' }}>All Clear!</h2>
        <p style={{ color: '#98989D', fontSize: 15, marginBottom: 24 }}>There are no pending actions requiring human approval.</p>
        <button
          onClick={handleSimulatePendingAction}
          style={{
            background: 'rgba(10, 132, 255, 0.15)', color: '#0A84FF', border: '1px solid rgba(10, 132, 255, 0.3)',
            padding: '10px 20px', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.2s'
          }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(10, 132, 255, 0.25)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(10, 132, 255, 0.15)'}
        >
          <Cpu size={16} /> Simulate Action for Approval
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.6s ease both' }}>
      <div>
        <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Agentic Mitigation</h1>
        <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400 }}>Autonomous SOC threat analysis and playbook execution.</p>
      </div>

      <div style={{ marginTop: 8 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 8px 0', color: '#fff' }}>Human-in-the-Loop Queue</h2>
        <p style={{ color: '#98989D', margin: 0, fontSize: 14 }}>The AI has halted these destructive actions pending your explicit approval. Review carefully.</p>
      </div>

      <div ref={listRef} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {pendingActions.map((action) => (
          <div key={action.id} style={{ 
            background: 'rgba(28, 28, 30, 0.4)', border: '1px solid rgba(255, 159, 10, 0.3)',
            borderRadius: 16, overflow: 'hidden'
          }}>
            <div style={{ 
              background: 'rgba(255, 159, 10, 0.1)', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <ShieldAlert size={20} color="#FF9F0A" />
                <h3 style={{ margin: 0, color: '#fff', fontSize: 16, fontWeight: 600 }}>Proposed Action: {action.action_type}</h3>
              </div>
              <div style={{ background: '#09090b', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, color: '#FF9F0A', fontFamily: '"SF Mono", monospace' }}>
                CONFIDENCE: {(action.confidence_score * 100).toFixed(0)}%
              </div>
            </div>
            
            <div style={{ padding: 24, display: 'flex', gap: 32 }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <div style={{ color: '#98989D', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>Target Entity</div>
                  <code 
                    style={{ fontSize: 16, color: '#0A84FF', fontFamily: '"SF Mono", monospace' }}
                  >
                    {action.target_entity}
                  </code>
                </div>
                <div>
                  <div style={{ color: '#98989D', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>AI Reasoning (Playbook Engine)</div>
                  <div style={{ color: '#fff', fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                    {action.execution_log || 'Action proposed by Manual SOC Operator. Awaiting agentic context...'}
                  </div>
                </div>
                {action.incident_id && (
                  <div>
                    <button 
                      onClick={() => navigate(`/dashboard/alerts/detail/${action.incident_id}`)}
                      style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#0A84FF', padding: '6px 12px', borderRadius: 6, fontSize: 13, cursor: 'pointer', transition: 'all 0.2s' }}
                      onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'}
                      onMouseOut={e=>e.currentTarget.style.background='transparent'}
                    >
                      View Original Alert
                    </button>
                  </div>
                )}
              </div>
              
              <div style={{ width: 280, background: '#09090b', borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)', padding: 20 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button 
                    onClick={() => handleDecision(action.id, 'APPROVED')}
                    style={{
                      background: 'rgba(48, 209, 88, 0.1)', color: '#30D158', border: '1px solid rgba(48, 209, 88, 0.3)',
                      padding: '12px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(48, 209, 88, 0.2)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'rgba(48, 209, 88, 0.1)'}
                  >
                    <Check size={16} /> Approve & Execute
                  </button>
                  <button 
                    onClick={() => handleDecision(action.id, 'REJECTED')}
                    style={{
                      background: 'rgba(255, 69, 58, 0.1)', color: '#FF453A', border: '1px solid rgba(255, 69, 58, 0.3)',
                      padding: '12px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 69, 58, 0.2)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 69, 58, 0.1)'}
                  >
                    <X size={16} /> Reject Action
                  </button>
                  <div style={{ color: '#98989D', fontSize: 11, textAlign: 'center', marginTop: 8 }}>
                    Action proposed by {action.proposed_by}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApprovalQueue;
