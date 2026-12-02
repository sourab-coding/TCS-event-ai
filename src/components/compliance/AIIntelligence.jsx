import React, { useState, useEffect, useRef } from 'react';
import { Brain, Search, GitCommit, FileText, CheckCircle2, AlertTriangle, ArrowRight, Activity, Terminal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../localData';
import gsap from 'gsap';

const FALLBACK_INTELLIGENCE = [
  {
    id: "INT-8491",
    event: "Security Group Ingress Invariant Drift",
    target: "sg-0x882a (vpc-0a1b2c3d)",
    status: "Violation Detected",
    time: "14 mins ago",
    frameworks: ["CIS 4.3", "SOC 2 CC6.6"],
    diffBefore: '- "CidrIp": "10.0.0.0/8"',
    diffAfter: '+ "CidrIp": "0.0.0.0/0"',
    actor: "User 'admin-jane' modified sg-0x882a at 14:32 UTC.",
    intent: "The modification opens port 22 (SSH) to the public internet (0.0.0.0/0). This significantly increases the attack surface for instances attached to vpc-0a1b2c3d.",
    findingId: "FND-2099"
  },
  {
    id: "INT-8492",
    event: "S3 Public Read ACL Permission Change",
    target: "s3://customer-invoices-2026",
    status: "Violation Detected",
    time: "38 mins ago",
    frameworks: ["NIST SC-28", "ISO A.8.24"],
    diffBefore: '- "BlockPublicAcls": true',
    diffAfter: '+ "BlockPublicAcls": false',
    actor: "Service 'ci-deployer-svc' updated bucket policy at 14:08 UTC.",
    intent: "Public access block override exposes storage objects to anonymous GET requests without presigned URLs.",
    findingId: "FND-2104"
  },
  {
    id: "INT-8493",
    event: "IAM Role Wildcard Privileges Bound",
    target: "role/lambda-analytics-worker",
    status: "Requires Review",
    time: "2 hours ago",
    frameworks: ["NIST AC-6", "CIS 1.16"],
    diffBefore: '- "Action": ["dynamodb:GetItem"]',
    diffAfter: '+ "Action": ["dynamodb:*"]',
    actor: "Role policy modified by 'terraform-runner' at 12:45 UTC.",
    intent: "Broadened DynamoDB access permissions beyond standard least-privilege boundary.",
    findingId: "FND-2108"
  }
];

const AIIntelligence = ({ orgName }) => {
  const [analysisStream, setAnalysisStream] = useState(FALLBACK_INTELLIGENCE);
  const [selectedAnalysis, setSelectedAnalysis] = useState(FALLBACK_INTELLIGENCE[0]);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    
    const fetchStream = async () => {
      try {
        const { data } = await db.from('compliance_intelligence').select('*').eq('org_name', orgName);
        if (data && data.length > 0) {
          setAnalysisStream(data);
          setSelectedAnalysis(data[0]);
        }
      } catch (e) {
        console.warn("Using fallback intelligence:", e);
      }
    };
    fetchStream();
  }, [orgName]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Violation Detected': return '#ef4444';
      case 'Requires Review': return '#fbbf24';
      case 'Compliant': return '#10b981';
      default: return '#71717a';
    }
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 32, height: '100%' }}>
      
      {/* Header section */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Brain size={24} color="#a855f7" /> AI Intelligence Engine
        </h1>
        <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Real-time configuration drift analysis and semantic control mapping.</p>
      </div>

      <div style={{ display: 'flex', gap: 24, flex: 1, minHeight: 0 }}>
        
        {/* Left List: Drift Analysis Stream */}
        <div style={{ width: '40%', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3 style={{ margin: 0, color: '#fff', fontSize: 14, fontWeight: 600 }}>Live Analysis Stream</h3>
          <div className="no-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
            {analysisStream.map((item) => (
              <div 
                key={item.id}
                onClick={() => setSelectedAnalysis(item)}
                style={{ 
                  background: selectedAnalysis.id === item.id ? 'rgba(255,255,255,0.05)' : '#1c1c1e', 
                  border: `1px solid ${selectedAnalysis.id === item.id ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)'}`, 
                  borderRadius: 12, padding: 16, cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ color: getStatusColor(item.status), fontSize: 11, fontWeight: 700, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {item.status === 'Violation Detected' ? <AlertTriangle size={12} /> : item.status === 'Compliant' ? <CheckCircle2 size={12} /> : <Activity size={12} />}
                    {item.status}
                  </div>
                  <div style={{ color: '#71717a', fontSize: 11 }}>{item.time}</div>
                </div>
                <div style={{ color: '#fff', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{item.event}</div>
                <div style={{ color: '#a1a1aa', fontSize: 12, marginBottom: 8 }}>Target: {item.target}</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {item.frameworks.map(fw => (
                    <span key={fw} style={{ background: 'rgba(255,255,255,0.05)', color: '#a1a1aa', padding: '2px 6px', borderRadius: 4, fontSize: 10 }}>{fw}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Details: Reasoning Chain */}
        <div style={{ width: '60%', background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {selectedAnalysis ? (
            <>
              <div style={{ padding: 24, borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: 18, fontWeight: 600, color: '#fff', margin: 0 }}>Reasoning Chain: {selectedAnalysis.id}</h2>
            <button onClick={() => navigate('/dashboard/compliance/findings')} style={{ background: '#fff', color: '#000', border: 'none', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              View Finding
            </button>
          </div>

          <div className="no-scrollbar" style={{ padding: 24, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 32 }}>
            
            {/* Step 1 */}
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(168,85,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <GitCommit size={16} color="#a855f7" />
                </div>
                <div style={{ width: 2, height: '100%', background: 'rgba(255,255,255,0.05)', margin: '8px 0' }} />
              </div>
              <div style={{ flex: 1, paddingBottom: 16 }}>
                <h3 style={{ fontSize: 14, color: '#fff', margin: '0 0 8px 0', fontWeight: 600 }}>1. Configuration Drift Detected</h3>
                <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: 12, fontFamily: 'monospace', fontSize: 12, color: '#a1a1aa' }}>
                  <div style={{ color: '#ef4444' }}>{selectedAnalysis.diffBefore || '- "Baseline": true'}</div>
                  <div style={{ color: '#10b981' }}>{selectedAnalysis.diffAfter || '+ "Modified": true'}</div>
                  <div style={{ marginTop: 8 }}>{selectedAnalysis.actor || selectedAnalysis.target}</div>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(168,85,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Brain size={16} color="#a855f7" />
                </div>
                <div style={{ width: 2, height: '100%', background: 'rgba(255,255,255,0.05)', margin: '8px 0' }} />
              </div>
              <div style={{ flex: 1, paddingBottom: 16 }}>
                <h3 style={{ fontSize: 14, color: '#fff', margin: '0 0 8px 0', fontWeight: 600 }}>2. Semantic Intent & Risk Mapping</h3>
                <p style={{ color: '#a1a1aa', fontSize: 13, lineHeight: 1.6, margin: 0 }}>
                  {selectedAnalysis.intent || 'Automated policy rule analysis evaluated intent as non-compliant with standard governance baseline.'}
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(168,85,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={16} color="#a855f7" />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 14, color: '#fff', margin: '0 0 8px 0', fontWeight: 600 }}>3. Framework Violation Determined</h3>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(selectedAnalysis.frameworks || []).map(fw => (
                    <span key={fw} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', padding: '4px 8px', borderRadius: 4, fontSize: 12 }}>{fw} FAILED</span>
                  ))}
                </div>
                <p style={{ color: '#a1a1aa', fontSize: 13, lineHeight: 1.6, marginTop: 12, marginBottom: 0 }}>
                  Generated Finding `{selectedAnalysis.findingId || selectedAnalysis.id}`. Enqueueing auto-remediation task to revert state.
                </p>
              </div>
            </div>

          </div>
            </>
          ) : (
            <div style={{ padding: 24, color: '#71717a', textAlign: 'center', margin: 'auto' }}>Select an analysis event</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AIIntelligence;
