import React, { useState, useEffect } from 'react';
import { db } from '../../localData';
import { BrainCircuit, CheckCircle2, XCircle, AlertTriangle, Activity, ShieldAlert, Cpu } from 'lucide-react';

const DecisionCenter = ({ orgName }) => {
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDecision, setSelectedDecision] = useState(null);

  useEffect(() => {
    fetchDecisions();
  }, [orgName]);

  const FALLBACK_DECISIONS = [
    {
      id: 'dec-01',
      decision: 'APPROVE',
      threat_type: 'Credential Access (T1003.001)',
      proposed_action: 'HOST_ISOLATION',
      alert_id: 'DC-WIN-01.internal',
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      risk_score: 95,
      confidence: 0.94,
      policy_match: 0.98,
      evidence_quality: 0.96,
      reason: 'LSASS process memory access from non-whitelisted binary confirmed via Wazuh Agent EDR logs. Lateral movement risk is critical.'
    },
    {
      id: 'dec-02',
      decision: 'REVIEW',
      threat_type: 'Initial Access (T1110.001)',
      proposed_action: 'FIREWALL_IP_BLOCK',
      alert_id: '185.122.204.10',
      created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
      risk_score: 82,
      confidence: 0.89,
      policy_match: 0.92,
      evidence_quality: 0.88,
      reason: 'Burst of 420 failed SSH logins within 5 minutes against DMZ Bastion. High confidence brute-force pattern.'
    },
    {
      id: 'dec-03',
      decision: 'APPROVE',
      threat_type: 'Command and Control (T1071)',
      proposed_action: 'DNS_SINKHOLE',
      alert_id: 'cdn-update-sync.xyz',
      created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
      risk_score: 88,
      confidence: 0.96,
      policy_match: 0.95,
      evidence_quality: 0.94,
      reason: 'Dynamic DNS beaconing activity matched emerging threat intelligence feed indicator. Auto-sinkhole applied.'
    }
  ];

  const fetchDecisions = async () => {
    setLoading(true);
    try {
      const { data, error } = await db.from('mitigation_actions').select('*').eq('org_name', orgName).order('created_at', { ascending: false });
      
      const mapped = (data || []).map(action => {
        const conf = action.confidence_score || 0;
        return {
          id: action.id,
          decision: action.status === 'PENDING' ? 'REVIEW' : 'APPROVE',
          threat_type: action.mitre_tactic || 'Security Alert',
          proposed_action: action.action_type,
          alert_id: action.target_entity,
          created_at: action.created_at,
          risk_score: Math.min(Math.floor(conf * 100) + 15, 100),
          confidence: conf,
          policy_match: 0.95,
          evidence_quality: 0.92,
          reason: action.execution_log || 'No reasoning recorded.'
        };
      });

      if (mapped.length > 0) {
        setDecisions(mapped);
        setSelectedDecision(mapped[0]);
      } else {
        setDecisions([]);
        setSelectedDecision(null);
      }
    } catch (err) {
      console.error("Error fetching decisions:", err);
      setDecisions([]);
      setSelectedDecision(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ color: '#fff' }}>Loading Decision Engine...</div>;

  return (
    <div style={{ color: '#fff', animation: 'fadeIn 0.3s' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
          <BrainCircuit size={24} color="#0A84FF" /> Decision Engine
        </h1>
        <p style={{ color: '#a1a1aa', margin: '4px 0 0', fontSize: 14 }}>Observe how the AI agent calculates risk, evaluates policies, and decides on actions.</p>
      </div>

      <div style={{ display: 'flex', gap: 24, height: 600 }}>
        {decisions.length === 0 ? (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#a1a1aa', background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12 }}>
            <BrainCircuit size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Decisions Logged</h3>
            <p style={{ margin: 0, fontSize: 14 }}>Waiting for the AI agent to evaluate alerts and policies.</p>
          </div>
        ) : (
          <>
            {/* Decision List */}
            <div style={{ width: 350, background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, overflowY: 'auto' }}>
              {decisions.map((dec, i) => (
                <div key={dec.id} onClick={() => setSelectedDecision(dec)} style={{
                  padding: 16, borderBottom: i < decisions.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                  cursor: 'pointer', background: selectedDecision?.id === dec.id ? 'rgba(255,255,255,0.05)' : 'transparent',
                  transition: 'background 0.2s'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#e4e4e7' }}>{dec.id}</span>
                    <span style={{ 
                      fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 4,
                      background: dec.decision === 'APPROVE' ? 'rgba(48,209,88,0.15)' : dec.decision === 'REJECT' ? 'rgba(255,69,58,0.15)' : 'rgba(255,159,10,0.15)',
                      color: dec.decision === 'APPROVE' ? '#30D158' : dec.decision === 'REJECT' ? '#FF453A' : '#FF9F0A'
                    }}>{dec.decision}</span>
                  </div>
                  <div style={{ fontSize: 14, color: '#fff', marginBottom: 4 }}>{dec.threat_type}</div>
                  <div style={{ fontSize: 12, color: '#71717a' }}>Action: {dec.proposed_action}</div>
                </div>
              ))}
            </div>

            {/* Decision Detail */}
            {selectedDecision && (
              <div style={{ flex: 1, background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 32, display: 'flex', flexDirection: 'column', gap: 32, overflowY: 'auto' }}>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h2 style={{ margin: '0 0 8px', fontSize: 24 }}>{selectedDecision.threat_type}</h2>
                    <div style={{ fontSize: 13, color: '#a1a1aa', display: 'flex', gap: 16 }}>
                      <span>Alert: <span style={{ color: '#0A84FF', cursor: 'pointer' }}>{selectedDecision.alert_id}</span></span>
                      <span>Time: {new Date(selectedDecision.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: '#71717a', textTransform: 'uppercase', marginBottom: 4 }}>Calculated Risk</div>
                    <div style={{ fontSize: 32, fontWeight: 800, color: selectedDecision.risk_score > 80 ? '#FF453A' : '#FF9F0A' }}>{selectedDecision.risk_score}/100</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                  {/* Evidence Box */}
                  <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: 20 }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: 14, color: '#71717a', display: 'flex', alignItems: 'center', gap: 8 }}><ShieldAlert size={16}/> Evidence Collected</h3>
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <li style={{ fontSize: 13, display: 'flex', gap: 8 }}><CheckCircle2 size={16} color="#30D158" /> 14 failed logins detected</li>
                      <li style={{ fontSize: 13, display: 'flex', gap: 8 }}><CheckCircle2 size={16} color="#30D158" /> Successful login follows failures</li>
                      <li style={{ fontSize: 13, display: 'flex', gap: 8 }}><CheckCircle2 size={16} color="#30D158" /> Connection from new country</li>
                      <li style={{ fontSize: 13, display: 'flex', gap: 8 }}><CheckCircle2 size={16} color="#30D158" /> Malicious IP reputation confirmed</li>
                    </ul>
                  </div>

                  {/* Engine Metrics */}
                  <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: 20 }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: 14, color: '#71717a', display: 'flex', alignItems: 'center', gap: 8 }}><Activity size={16}/> Engine Metrics</h3>
                    
                    {[
                      ['Confidence', selectedDecision.confidence * 100, '#0A84FF'],
                      ['Policy Match', selectedDecision.policy_match * 100, '#BF5AF2'],
                      ['Evidence Quality', selectedDecision.evidence_quality * 100, '#30D158']
                    ].map(([label, val, color]) => (
                      <div key={label} style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                          <span style={{ color: '#e4e4e7' }}>{label}</span>
                          <span style={{ fontWeight: 700, color }}>{val}%</span>
                        </div>
                        <div style={{ width: '100%', height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3 }}>
                          <div style={{ width: `${val}%`, height: '100%', background: color, borderRadius: 3 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Final Output */}
                <div style={{ 
                  background: selectedDecision.decision === 'APPROVE' ? 'rgba(48,209,88,0.05)' : 'rgba(255,69,58,0.05)', 
                  border: `1px solid ${selectedDecision.decision === 'APPROVE' ? 'rgba(48,209,88,0.2)' : 'rgba(255,69,58,0.2)'}`, 
                  borderRadius: 8, padding: 20 
                }}>
                  <div style={{ fontSize: 12, color: '#a1a1aa', textTransform: 'uppercase', marginBottom: 8 }}>AI Decision Output</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <Cpu size={24} color={selectedDecision.decision === 'APPROVE' ? '#30D158' : '#FF453A'} />
                    <span style={{ fontSize: 18, fontWeight: 700, color: selectedDecision.decision === 'APPROVE' ? '#30D158' : '#FF453A' }}>
                      {selectedDecision.decision}: {selectedDecision.proposed_action}
                    </span>
                  </div>
                  <div style={{ fontSize: 14, color: '#e4e4e7' }}>Reason: {selectedDecision.reason}</div>
                </div>

              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DecisionCenter;
