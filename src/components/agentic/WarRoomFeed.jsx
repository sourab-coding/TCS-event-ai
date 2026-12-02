import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../localData';
import { useNavigate } from 'react-router-dom';
import { Activity, ShieldCheck, ShieldAlert, Cpu, Terminal, Clock, CheckCircle2, XCircle, Play } from 'lucide-react';
import gsap from 'gsap';

const WarRoomFeed = ({ orgName }) => {
  const navigate = useNavigate();
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const feedRef = useRef(null);

  useEffect(() => {
    fetchActions();

    const timer = setInterval(fetchActions, 3000);
    return () => clearInterval(timer);
  }, [orgName]);

  useEffect(() => {
    if (!loading && feedRef.current) {
      gsap.fromTo(feedRef.current.children,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }, [loading]);

  const fetchActions = async () => {
    try {
      const { data, error } = await db
        .from('mitigation_actions')
        .select('*')
        .eq('org_name', orgName)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      setActions(data || []);
    } catch (err) {
      console.error('Error fetching war room feed:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    switch(status) {
      case 'PENDING': return { color: '#FF9F0A', icon: Clock, bg: 'rgba(255, 159, 10, 0.1)' };
      case 'APPROVED': return { color: '#0A84FF', icon: Play, bg: 'rgba(10, 132, 255, 0.1)' };
      case 'EXECUTED': return { color: '#30D158', icon: CheckCircle2, bg: 'rgba(48, 209, 88, 0.1)' };
      case 'REJECTED': return { color: '#FF453A', icon: XCircle, bg: 'rgba(255, 69, 58, 0.1)' };
      case 'FAILED': return { color: '#FF453A', icon: ShieldAlert, bg: 'rgba(255, 69, 58, 0.1)' };
      default: return { color: '#98989D', icon: Activity, bg: 'rgba(152, 152, 157, 0.1)' };
    }
  };

  const formatTime = (ts) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.6s ease both' }}>
      <div>
        <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Agentic Mitigation</h1>
        <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400 }}>Autonomous SOC threat analysis and playbook execution.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 8px 0', color: '#fff', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Activity size={20} color="#FF3B30" className="animate-pulse" /> Live Mitigation Feed
          </h2>
          <p style={{ color: '#98989D', margin: 0, fontSize: 14 }}>Real-time stream of all AI reasoning and autonomous playbook executions.</p>
        </div>
      </div>

      <div style={{
        background: '#000', border: '1px solid rgba(255, 255, 255, 0.06)',
        borderRadius: 16, overflow: 'hidden'
      }}>
        {/* Terminal Header */}
        <div style={{
          background: '#09090b', padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', gap: 8
        }}>
          <Terminal size={14} color="#98989D" />
          <span style={{ color: '#98989D', fontSize: 12, fontFamily: '"SF Mono", monospace', fontWeight: 600 }}>sys.agent.stream</span>
        </div>

        {/* Feed List */}
        <div ref={feedRef} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 400 }}>
          {loading ? (
            <div style={{ color: '#98989D', fontFamily: '"SF Mono", monospace', fontSize: 13 }}>Initializing agent pipeline...</div>
          ) : actions.length === 0 ? (
            <div style={{ color: '#98989D', fontFamily: '"SF Mono", monospace', fontSize: 13 }}>&gt; No recent mitigation activity. Agent is standing by.</div>
          ) : (
            actions.map((action) => {
              const conf = getStatusConfig(action.status);
              const Icon = conf.icon;
              return (
                <div key={action.id} style={{
                  display: 'flex', gap: 16, padding: '12px 16px', borderRadius: 8,
                  background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.03)',
                  alignItems: 'flex-start'
                }}>
                  <div style={{ width: 100, color: '#98989D', fontSize: 12, fontFamily: '"SF Mono", monospace', paddingTop: 2 }}>
                    [{formatTime(action.created_at)}]
                  </div>
                  
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ color: '#0A84FF', fontSize: 13, fontWeight: 700, fontFamily: '"SF Mono", monospace' }}>
                        {action.proposed_by}
                      </div>
                      <div style={{ color: '#98989D', fontSize: 13 }}>initiated playbook</div>
                      <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: 4 }}>
                        {action.action_type}
                      </div>
                      <div style={{ color: '#98989D', fontSize: 13 }}>on target</div>
                      <code 
                        style={{ color: '#0A84FF', fontSize: 13, fontFamily: '"SF Mono", monospace' }}
                      >
                        {action.target_entity}
                      </code>
                    </div>
                    {action.execution_log && (
                      <div style={{ color: '#98989D', fontSize: 12, fontFamily: '"SF Mono", monospace', marginTop: 4 }}>
                        &gt; {action.execution_log}
                      </div>
                    )}
                    {action.incident_id && (
                      <div style={{ marginTop: 4 }}>
                        <span 
                          onClick={() => navigate(`/dashboard/alerts/detail/${action.incident_id}`)}
                          style={{ color: '#0A84FF', fontSize: 12, cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          View Original Alert →
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: conf.bg, padding: '4px 10px', borderRadius: 12, border: `1px solid ${conf.color}30` }}>
                    <Icon size={12} color={conf.color} />
                    <span style={{ color: conf.color, fontSize: 11, fontWeight: 700, fontFamily: '"SF Mono", monospace' }}>
                      {action.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default WarRoomFeed;
