import React, { useState } from 'react';
import { Network, Server, ShieldAlert, Cpu, ArrowRight, CheckCircle2, AlertTriangle, ShieldCheck, Zap, Layers, Users, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../localData';

const TARGET_SCENARIOS = [
  {
    id: 'scen-1',
    target: 'dc-win-01.internal',
    action_type: 'HOST_ISOLATION',
    title: 'Isolate Domain Controller (dc-win-01)',
    description: 'Sever network connectivity to contain active credential dumping and DCSync attack.',
    risk_level: 'HIGH',
    blast_radius_score: 84,
    affected_users: 1250,
    sla_risk: 'Medium (AD Auth Failover)',
    recovery_time: '3 mins (Automated EDR unquarantine)',
    rollback_safe: 99,
    upstream: ['Corporate VPN Gateway', 'Office Wi-Fi 802.1X', 'SSO Identity Provider'],
    downstream: ['Azure AD Connect Sync', 'Kerberos Ticket Granting', 'File Share SMB']
  },
  {
    id: 'scen-2',
    target: '185.122.204.10',
    action_type: 'FIREWALL_IP_BLOCK',
    title: 'Perimeter Block External C2 IP (185.122.204.10)',
    description: 'Inject drop rule at Palo Alto edge perimeter firewall to terminate outbound beaconing.',
    risk_level: 'LOW',
    blast_radius_score: 12,
    affected_users: 0,
    sla_risk: 'Zero (No Internal Services Rely on IP)',
    recovery_time: 'Instantaneous (BGP route pull)',
    rollback_safe: 100,
    upstream: ['Edge Perimeter Firewall', 'Cloudflare CDN'],
    downstream: ['Zero internal dependencies']
  },
  {
    id: 'scen-3',
    target: 'svc_backup_admin',
    action_type: 'REVOKE_CREDENTIALS',
    title: 'Revoke Service Account Tokens (svc_backup_admin)',
    description: 'Kill all active Kerberos sessions and reset credentials for compromised backup service.',
    risk_level: 'MEDIUM',
    blast_radius_score: 48,
    affected_users: 4,
    sla_risk: 'Low (Postpones Nightly Snapshot by 2h)',
    recovery_time: '10 mins (Secrets rotation script)',
    rollback_safe: 95,
    upstream: ['Nightly Backup Orchestrator', 'Veeam Agent'],
    downstream: ['AWS S3 Archive Bucket', 'Secondary Cold Storage']
  },
  {
    id: 'scen-4',
    target: 'k8s-ingress-gateway.prod',
    action_type: 'RATE_LIMIT_INGRESS',
    title: 'Apply WAF Shield to Ingress Gateway',
    description: 'Enforce aggressive CAPTCHA and rate limiting on /api/v1/auth to block password spraying.',
    risk_level: 'LOW',
    blast_radius_score: 22,
    affected_users: 15,
    sla_risk: 'Minimal (Only impacts unauthenticated bursts)',
    recovery_time: 'Immediate (Envoy filter reload)',
    rollback_safe: 99,
    upstream: ['Public DNS', 'AWS Route53'],
    downstream: ['Auth Gateway Microservice', 'User Profile API']
  }
];

const ImpactAnalysis = ({ orgName = 'FyreWall Demo' }) => {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(TARGET_SCENARIOS[0].id);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationComplete, setSimulationComplete] = useState(false);

  const scenario = TARGET_SCENARIOS.find(s => s.id === selectedId) || TARGET_SCENARIOS[0];

  const handleRunSimulation = () => {
    setIsSimulating(true);
    setSimulationComplete(false);
    setTimeout(() => {
      setIsSimulating(false);
      setSimulationComplete(true);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Blast radius analysis verified for ${scenario.target}!` }));
    }, 1200);
  };

  const handleQueueAction = async () => {
    try {
      await db.from('mitigation_actions').insert([{
        org_name: orgName,
        action_type: scenario.action_type,
        target_entity: scenario.target,
        status: 'PENDING',
        proposed_by: 'Agentic Impact Simulator',
        confidence_score: scenario.blast_radius_score > 70 ? 88 : 96,
        execution_log: `[IMPACT-ANALYZED] Target: ${scenario.target}. Blast Radius Score: ${scenario.blast_radius_score}/100. Affected users: ${scenario.affected_users}. Rollback Safe: ${scenario.rollback_safe}%.`
      }]);
    } catch (e) {
      console.warn("Could not insert mitigation action:", e);
    }
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Action queued for human approval in War Room!' }));
    navigate('/dashboard/ai-mitigation/approval');
  };

  return (
    <div style={{ color: '#fff', animation: 'fadeIn 0.3s' }}>
      {/* Header */}
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Network size={24} color="#0A84FF" /> Blast Radius & Impact Analysis
          </h1>
          <p style={{ color: '#a1a1aa', margin: '4px 0 0', fontSize: 14 }}>
            Pre-flight dependency analysis visualizing business downtime risk and upstream/downstream blast radius before executing mitigations.
          </p>
        </div>
      </div>

      {/* Scenario Selector Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
        {TARGET_SCENARIOS.map(s => {
          const isSelected = s.id === selectedId;
          return (
            <button
              key={s.id}
              onClick={() => { setSelectedId(s.id); setSimulationComplete(false); }}
              style={{
                background: isSelected ? 'rgba(10, 132, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                color: isSelected ? '#0A84FF' : '#a1a1aa',
                border: `1px solid ${isSelected ? 'rgba(10, 132, 255, 0.3)' : 'rgba(255, 255, 255, 0.06)'}`,
                padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap'
              }}
            >
              {s.title}
            </button>
          );
        })}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: 24 }}>
        
        {/* Left Column: Metrics & Architecture Dependency Map */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          {/* Card: Scenario Header */}
          <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <span style={{ 
                  background: scenario.risk_level === 'HIGH' ? 'rgba(255,69,58,0.1)' : (scenario.risk_level === 'MEDIUM' ? 'rgba(255,159,10,0.1)' : 'rgba(48,209,88,0.1)'),
                  color: scenario.risk_level === 'HIGH' ? '#FF453A' : (scenario.risk_level === 'MEDIUM' ? '#FF9F0A' : '#30D158'),
                  padding: '4px 10px', borderRadius: 4, fontSize: 11, fontWeight: 700
                }}>
                  {scenario.risk_level} BLAST RISK
                </span>
                <h2 style={{ fontSize: 20, fontWeight: 700, margin: '8px 0 4px 0', color: '#fff' }}>
                  {scenario.title}
                </h2>
                <div style={{ color: '#71717a', fontSize: 12, fontFamily: '"SF Mono", monospace' }}>
                  Target Entity: {scenario.target}
                </div>
              </div>
            </div>
            <p style={{ margin: '8px 0 0 0', color: '#a1a1aa', fontSize: 13, lineHeight: 1.5 }}>
              {scenario.description}
            </p>
          </div>

          {/* Metric KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: 16 }}>
              <div style={{ color: '#71717a', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Blast Score</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: scenario.blast_radius_score > 70 ? '#FF453A' : (scenario.blast_radius_score > 40 ? '#FF9F0A' : '#30D158') }}>
                {scenario.blast_radius_score}<span style={{ fontSize: 14, color: '#71717a' }}>/100</span>
              </div>
            </div>
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: 16 }}>
              <div style={{ color: '#71717a', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Affected Users</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#fff' }}>
                {scenario.affected_users.toLocaleString()}
              </div>
            </div>
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: 16 }}>
              <div style={{ color: '#71717a', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Rollback Safety</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#30D158' }}>
                {scenario.rollback_safe}%
              </div>
            </div>
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: 16 }}>
              <div style={{ color: '#71717a', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>RTO Window</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#0A84FF', marginTop: 3 }}>
                &lt; 5m
              </div>
            </div>
          </div>

          {/* Dependency Blast Tree */}
          <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 24 }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: 14, fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Architecture Dependency Cascade
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1.2fr auto 1fr', alignItems: 'center', gap: 12 }}>
              {/* Upstream Callers */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: 14 }}>
                <div style={{ fontSize: 11, color: '#71717a', textTransform: 'uppercase', fontWeight: 700, marginBottom: 8 }}>Upstream Ingress</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {scenario.upstream.map(u => (
                    <div key={u} style={{ fontSize: 12, color: '#e4e4e7', background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: 4 }}>
                      • {u}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ color: '#71717a' }}>→</div>

              {/* Target Entity */}
              <div style={{ background: 'rgba(10, 132, 255, 0.08)', border: '1px solid rgba(10, 132, 255, 0.3)', borderRadius: 8, padding: 16, textAlign: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(10, 132, 255, 0.2)', color: '#0A84FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px auto' }}>
                  <Server size={18} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{scenario.target}</div>
                <div style={{ fontSize: 11, color: '#0A84FF', marginTop: 2 }}>{scenario.action_type}</div>
              </div>

              <div style={{ color: '#71717a' }}>→</div>

              {/* Downstream Consumers */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: 14 }}>
                <div style={{ fontSize: 11, color: '#71717a', textTransform: 'uppercase', fontWeight: 700, marginBottom: 8 }}>Downstream Services</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {scenario.downstream.map(d => (
                    <div key={d} style={{ fontSize: 12, color: '#e4e4e7', background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: 4 }}>
                      • {d}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Pre-Flight Safety Verification & Action Execution */}
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: 15, fontWeight: 700, color: '#fff' }}>
            Pre-Flight Safety Verification
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 12, background: 'rgba(255,255,255,0.02)', borderRadius: 8 }}>
              <CheckCircle2 size={18} color="#30D158" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Canary Rollback Available</div>
                <div style={{ fontSize: 12, color: '#71717a', marginTop: 2 }}>Automated snapshot created prior to applying network isolation.</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 12, background: 'rgba(255,255,255,0.02)', borderRadius: 8 }}>
              <CheckCircle2 size={18} color="#30D158" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>High-Availability Secondary Healthy</div>
                <div style={{ fontSize: 12, color: '#71717a', marginTop: 2 }}>Hot standby instances ready to absorb failover traffic seamlessly.</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 12, background: 'rgba(255,255,255,0.02)', borderRadius: 8 }}>
              <ShieldCheck size={18} color="#0A84FF" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>SLA Impact Assessment</div>
                <div style={{ fontSize: 12, color: '#a1a1aa', marginTop: 2 }}>{scenario.sla_risk}</div>
              </div>
            </div>
          </div>

          {/* Action Simulation Box */}
          <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 10, padding: 18, marginBottom: 24 }}>
            <div style={{ fontSize: 12, color: '#71717a', textTransform: 'uppercase', fontWeight: 700, marginBottom: 8 }}>Agentic Verdict</div>
            <div style={{ fontSize: 14, color: '#e4e4e7', lineHeight: 1.5 }}>
              {scenario.blast_radius_score > 70 
                ? '⚠️ Containment requires Human-in-the-Loop authorization due to elevated blast radius on production directory services.' 
                : '✅ Containment safe for automated execution. Blast radius isolated with low collateral operational impact.'}
            </div>
          </div>

          {/* Buttons */}
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              onClick={handleRunSimulation}
              disabled={isSimulating}
              style={{
                background: isSimulating ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff', padding: 12, borderRadius: 8, fontWeight: 600, fontSize: 13,
                cursor: isSimulating ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
                display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8
              }}
            >
              <Cpu size={16} /> {isSimulating ? 'Simulating Cascade Traversal...' : 'Run Dynamic Impact Simulation'}
            </button>

            <button
              onClick={handleQueueAction}
              style={{
                background: '#0A84FF', border: 'none', color: '#fff',
                padding: 12, borderRadius: 8, fontWeight: 700, fontSize: 13,
                cursor: 'pointer', transition: 'background 0.2s',
                display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8
              }}
              onMouseOver={e => e.currentTarget.style.background = '#0070DF'}
              onMouseOut={e => e.currentTarget.style.background = '#0A84FF'}
            >
              <Zap size={16} /> Forward to War Room Approval
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ImpactAnalysis;
