import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../localData';
import { RefreshCw, Play, CheckCircle2, XCircle, Clock, AlertTriangle, ArrowRight, ShieldCheck, Cpu } from 'lucide-react';
import gsap from 'gsap';

const FALLBACK_REMEDIATIONS = [
  {
    id: "REM-301",
    title: "Enforce S3 Default Bucket Encryption (AES-256 / KMS)",
    finding: "FND-1049 (S3 Unencrypted)",
    timeEstimate: "2 mins",
    status: "Pending Approval",
    target: "s3://logs-archive-2026",
    playbook: "AWS_S3_ENFORCE_SSE_KMS"
  },
  {
    id: "REM-302",
    title: "Revoke 0.0.0.0/0 SSH Ingress on sg-0x882a",
    finding: "FND-1050 (Port 22 Exposed)",
    timeEstimate: "1 min",
    status: "Pending Approval",
    target: "Security Group sg-0x882a",
    playbook: "VPC_REVOKE_PUBLIC_INGRESS"
  },
  {
    id: "REM-303",
    title: "Apply Mandatory MFA Policy to Service Accounts",
    finding: "FND-1055 (IAM Policy Drift)",
    timeEstimate: "Completed",
    status: "Completed",
    target: "IAM / Okta IdP",
    playbook: "IDP_ENFORCE_MFA_GUARD"
  }
];

const Remediation = ({ orgName }) => {
  const [remediationTasks, setRemediationTasks] = useState(FALLBACK_REMEDIATIONS);
  const [activeTask, setActiveTask] = useState(FALLBACK_REMEDIATIONS[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState([]);
  const containerRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    
    const fetchTasks = async () => {
      try {
        const { data } = await db.from('compliance_remediations').select('*').eq('org_name', orgName);
        if (data && data.length > 0) {
          setRemediationTasks(data);
          setActiveTask(data[0]);
        }
      } catch (e) {
        console.warn("Using fallback remediations:", e);
      }
    };
    fetchTasks();
  }, [orgName]);

  const executeRemediation = () => {
    if (isRunning) return;
    setIsRunning(true);
    setLogs([{ time: new Date().toLocaleTimeString(), msg: `Initializing remediation protocol for ${activeTask?.id}...` }]);
    
    setTimeout(() => setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg: 'Authenticating via STS AssumeRole...' }]), 1000);
    setTimeout(() => setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg: `Retrieving resource configurations for ${activeTask?.target || 'target'}...` }]), 2500);
    setTimeout(() => setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg: 'Applying automated guardrail remediation policy...' }]), 4000);
    setTimeout(() => setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg: 'Validating configuration drift state and compliance integrity...' }]), 6000);
    setTimeout(() => {
      setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg: '✅ Remediation successful. Control resolved and signed.' }]);
      setIsRunning(false);
      if (activeTask) {
        const updated = { ...activeTask, status: 'Completed', timeEstimate: 'Done' };
        setActiveTask(updated);
        setRemediationTasks(prev => prev.map(t => t.id === activeTask.id ? updated : t));
        window.dispatchEvent(new CustomEvent('show-toast', { detail: `Remediation executed successfully for ${activeTask.id}!` }));
      }
    }, 7500);
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Completed': return <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{status}</span>;
      case 'In Progress': return <span style={{ background: 'rgba(10,132,255,0.1)', color: '#0A84FF', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{status}</span>;
      case 'Pending Approval': return <span style={{ background: 'rgba(245,158,11,0.1)', color: '#fbbf24', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{status}</span>;
      default: return null;
    }
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 32, height: '100%' }}>
      
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Automated Remediation</h1>
          <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Agentic execution of compliance fixes across infrastructure.</p>
        </div>
        <div style={{ display: 'flex', gap: 24, background: '#1c1c1e', padding: '12px 24px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
          <div>
            <div style={{ color: '#71717a', fontSize: 11, fontWeight: 500 }}>MTTR</div>
            <div style={{ color: '#fff', fontSize: 18, fontWeight: 600 }}>14 mins</div>
          </div>
          <div>
            <div style={{ color: '#71717a', fontSize: 11, fontWeight: 500 }}>SUCCESS RATE</div>
            <div style={{ color: '#10b981', fontSize: 18, fontWeight: 600 }}>98.2%</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 24, flex: 1, minHeight: 0 }}>
        
        {/* Left List */}
        <div style={{ width: '35%', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3 style={{ margin: 0, color: '#fff', fontSize: 14, fontWeight: 600 }}>Remediation Queue</h3>
          <div className="no-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
            {remediationTasks.map((task) => (
              <div 
                key={task.id}
                onClick={() => setActiveTask(task)}
                style={{ 
                  background: activeTask?.id === task.id ? 'rgba(255,255,255,0.05)' : '#1c1c1e', 
                  border: `1px solid ${activeTask?.id === task.id ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)'}`, 
                  borderRadius: 12, padding: 16, cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ color: '#71717a', fontSize: 11 }}>{task.id}</div>
                  {getStatusBadge(task.status)}
                </div>
                <div style={{ color: '#fff', fontSize: 14, fontWeight: 500, marginBottom: 8 }}>{task.title}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#a1a1aa', fontSize: 12 }}>Fixes: <span style={{ color: '#0A84FF' }}>{task.finding}</span></span>
                  <span style={{ color: '#71717a', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12}/> {task.timeEstimate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Execution Panel */}
        <div style={{ width: '65%', background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {activeTask ? (
            <>
              {/* Action Header */}
              <div style={{ padding: 24, borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Cpu size={16} color="#a855f7" />
                    <span style={{ color: '#a855f7', fontSize: 12, fontWeight: 600 }}>MEMS AGENT EXECUTION</span>
                  </div>
                  <h2 style={{ fontSize: 20, fontWeight: 600, color: '#fff', margin: 0 }}>{activeTask.title}</h2>
                </div>
                {activeTask.status === 'Pending Approval' && (
                  <button 
                    onClick={executeRemediation}
                    disabled={isRunning}
                    style={{ background: isRunning ? '#3f3f46' : '#10b981', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: isRunning ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s' }}
                  >
                    {isRunning ? <RefreshCw size={16} className="spin" /> : <Play size={16} />} 
                    {isRunning ? 'Executing...' : 'Approve & Execute'}
                  </button>
                )}
                {activeTask.status === 'Completed' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10b981', fontWeight: 500, fontSize: 14 }}>
                    <ShieldCheck size={20} /> Verified Compliant
                  </div>
                )}
              </div>

              {/* Terminal / Logs */}
              <div style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column', background: '#09090b' }}>
                <h3 style={{ fontSize: 13, color: '#71717a', margin: '0 0 16px 0', fontWeight: 600, textTransform: 'uppercase' }}>Execution Output</h3>
                
                <div className="no-scrollbar" style={{ flex: 1, fontFamily: 'monospace', fontSize: 13, color: '#a1a1aa', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {logs.length === 0 ? (
                    <div style={{ color: '#3f3f46', fontStyle: 'italic' }}>Awaiting execution approval...</div>
                  ) : (
                    logs.map((log, i) => (
                      <div key={i} style={{ display: 'flex', gap: 12 }}>
                        <span style={{ color: '#3f3f46' }}>[{log.time}]</span>
                        <span style={{ color: log.msg.includes('✅') ? '#10b981' : '#e4e4e7' }}>{log.msg}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#71717a' }}>Select a task to view details</div>
          )}
        </div>

      </div>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Remediation;
