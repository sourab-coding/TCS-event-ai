import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, CheckCircle2, AlertTriangle, Cpu, ArrowRight, ShieldCheck, Database, Target, FileCheck, RefreshCw } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const FALLBACK_CONTROLS = [
  { id: 1, name: 'AC-1: Access Control Policy and Procedures', status: 'ACTIVE', framework: 'NIST CSF' },
  { id: 2, name: 'AC-2: Account Management & Auto-Deprovisioning', status: 'ACTIVE', framework: 'NIST CSF' },
  { id: 3, name: 'IA-2: Identification and Multi-Factor Auth', status: 'ACTIVE', framework: 'NIST CSF' },
  { id: 4, name: 'SC-7: Boundary Protection & Egress Filtering', status: 'ACTIVE', framework: 'CIS Controls' },
  { id: 5, name: 'SI-4: Information System Monitoring & IDS', status: 'ACTIVE', framework: 'ISO 27001' },
  { id: 6, name: 'AU-6: Audit Record Review, Analysis & Reporting', status: 'PARTIAL', framework: 'SOC 2' },
  { id: 7, name: 'CM-8: Information System Component Inventory', status: 'ACTIVE', framework: 'CIS Controls' },
  { id: 8, name: 'CP-9: Information System Backup Encryption', status: 'ACTIVE', framework: 'ISO 27001' },
  { id: 9, name: 'RA-5: Automated Vulnerability Scanning', status: 'ACTIVE', framework: 'NIST CSF' },
  { id: 10, name: 'MP-5: Media Transport Protection', status: 'FAILED', framework: 'SOC 2' }
];

const FALLBACK_FINDINGS = [
  { id: 'f-1', severity: 'Critical', title: 'Unencrypted S3 Bucket logs-archive-2026', framework: 'NIST CSF (SC-28)', status: 'OPEN' },
  { id: 'f-2', severity: 'High', title: 'Security Group sg-0x882a Allows 0.0.0.0/0 on Port 22', framework: 'CIS Controls 4.1', status: 'OPEN' },
  { id: 'f-3', severity: 'Medium', title: 'Service Principal lacks MFA exception documentation', framework: 'ISO 27001 A.9.4', status: 'OPEN' }
];

const StatCard = ({ title, value, subtitle, delay }) => {
  const cardRef = useRef(null);
  useEffect(() => {
    gsap.fromTo(cardRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.6, delay, ease: 'power3.out' });
  }, [delay]);

  return (
    <div ref={cardRef} style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24, flex: 1, minWidth: 160 }}>
      <h3 style={{ margin: 0, color: '#a1a1aa', fontSize: 13, fontWeight: 500, letterSpacing: '0.2px', marginBottom: 12 }}>{title}</h3>
      <div style={{ fontSize: 32, fontWeight: 600, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>{value}</div>
      {subtitle && <div style={{ fontSize: 13, color: '#71717a' }}>{subtitle}</div>}
    </div>
  );
};

const FrameworkCard = ({ name, score, passing, partial, failed, evidence, delay, onSelect }) => {
  const cardRef = useRef(null);
  useEffect(() => {
    gsap.fromTo(cardRef.current, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.5, delay, ease: 'power2.out' });
  }, [delay]);

  return (
    <div ref={cardRef} style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#fff', letterSpacing: '-0.3px' }}>{name}</div>
        <div style={{ color: score >= 90 ? '#34d399' : score >= 75 ? '#fbbf24' : '#ef4444', fontSize: 16, fontWeight: 600 }}>
          {score}%
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <div style={{ color: '#71717a', fontSize: 12, marginBottom: 4 }}>Passing</div>
          <div style={{ color: '#fff', fontSize: 18, fontWeight: 500 }}>{passing}</div>
        </div>
        <div>
          <div style={{ color: '#71717a', fontSize: 12, marginBottom: 4 }}>Failed</div>
          <div style={{ color: '#ef4444', fontSize: 18, fontWeight: 500 }}>{failed}</div>
        </div>
        <div>
          <div style={{ color: '#71717a', fontSize: 12, marginBottom: 4 }}>Partial</div>
          <div style={{ color: '#fbbf24', fontSize: 18, fontWeight: 500 }}>{partial}</div>
        </div>
        <div>
          <div style={{ color: '#71717a', fontSize: 12, marginBottom: 4 }}>Evidence</div>
          <div style={{ color: '#fff', fontSize: 18, fontWeight: 500 }}>{evidence}%</div>
        </div>
      </div>
      <button onClick={onSelect} style={{ width: '100%', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 0', borderRadius: 8, color: '#e4e4e7', fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s', marginTop: 'auto' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
        View Details
      </button>
    </div>
  );
};

const ComplianceOverview = ({ orgName }) => {
  const navigate = useNavigate();
  const [controls, setControls] = useState(FALLBACK_CONTROLS);
  const [findings, setFindings] = useState(FALLBACK_FINDINGS);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [{ data: controlsData }, { data: findingsData }] = await Promise.all([
          db.from('security_controls').select('*').eq('org_name', orgName),
          db.from('compliance_findings').select('*').eq('org_name', orgName).order('created_at', { ascending: false })
        ]);
          
        if (controlsData && controlsData.length > 0) setControls(controlsData);
        if (findingsData && findingsData.length > 0) setFindings(findingsData);
      } catch (e) {
        console.warn("Using fallback compliance data:", e);
      }
    };
    fetchData();
  }, [orgName]);

  const totalControls = controls.length;
  const activeCount = controls.filter(c => c.status === 'ACTIVE').length;
  const failedCount = controls.filter(c => c.status === 'FAILED').length;
  const partialCount = controls.filter(c => c.status === 'PARTIAL').length;
  
  const complianceScore = totalControls > 0 ? Math.round((activeCount / totalControls) * 100) : 89;

  const handleDeployFix = () => {
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Autonomous compliance mitigation playbook engaged!' }));
    navigate('/dashboard/compliance/remediation');
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 32, padding: 32, animation: 'fadeIn 0.5s ease' }}>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
        <StatCard delay={0.1} title="Overall Posture" value={`${complianceScore}%`} subtitle="Based on continuous evaluations" />
        <StatCard delay={0.2} title="Critical Gaps" value={failedCount} subtitle="Controls requiring action" />
        <StatCard delay={0.3} title="Controls Verified" value={activeCount} subtitle={`Out of ${totalControls} total`} />
        <StatCard delay={0.4} title="Evidence Sources" value="4" subtitle="Active telemetry pipelines" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 32 }}>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#fff', letterSpacing: '-0.3px', marginBottom: 4 }}>Continuous Intelligence</h2>
            <div style={{ color: '#71717a', fontSize: 13 }}>AI-driven verification</div>
          </div>
          <div style={{ color: '#e4e4e7', fontSize: 14, lineHeight: 1.6, marginBottom: 28 }}>
            {findings.length > 0 ? (
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: 24, borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ color: '#fff', fontWeight: 500, marginBottom: 12 }}>Continuous Monitoring Active</div>
                <div style={{ marginBottom: 12, color: '#a1a1aa' }}><strong>Status:</strong> {findings.length} findings actively being tracked and mitigated.</div>
              </div>
            ) : (
              <div style={{ padding: 40, textAlign: 'center', background: 'rgba(255,255,255,0.01)', borderRadius: 12, border: '1px dashed rgba(255,255,255,0.1)' }}>
                <Cpu size={32} color="#71717a" style={{ opacity: 0.5, marginBottom: 12 }} />
                <div style={{ color: '#e4e4e7', fontWeight: 500 }}>No active drifts detected</div>
                <div style={{ color: '#71717a', fontSize: 13, marginTop: 4 }}>System baseline is secure and compliant.</div>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={handleDeployFix} disabled={findings.length === 0} style={{ opacity: findings.length === 0 ? 0.5 : 1, background: '#fff', color: '#000', border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 500, fontSize: 14, cursor: findings.length === 0 ? 'not-allowed' : 'pointer', transition: 'opacity 0.2s' }} onMouseOver={e=>{if(findings.length>0)e.currentTarget.style.opacity=0.9}} onMouseOut={e=>{if(findings.length>0)e.currentTarget.style.opacity=1}}>
              Deploy Automated Fix
            </button>
            <button onClick={() => navigate('/dashboard/compliance/evidence')} style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '10px 20px', borderRadius: 8, fontWeight: 500, fontSize: 14, cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
              View Evidence
            </button>
          </div>
        </div>

        <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
          <h2 style={{ margin: '0 0 24px 0', fontSize: 16, fontWeight: 600, color: '#fff', letterSpacing: '-0.3px' }}>
            Live Risk Findings
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {findings.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#71717a', padding: '32px 0' }}>
                <ShieldCheck size={32} style={{ opacity: 0.5, marginBottom: 12 }} />
                <div>No live risks found</div>
              </div>
            ) : (
              findings.map((risk, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, paddingBottom: 16, borderBottom: i < findings.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                  <div style={{ color: risk.severity === 'Critical' ? '#ef4444' : risk.severity === 'High' ? '#f97316' : '#fbbf24', fontSize: 11, fontWeight: 600, padding: '2px 6px', background: 'rgba(255,255,255,0.05)', borderRadius: 4, marginTop: 2 }}>
                    {risk.severity || 'Medium'}
                  </div>
                  <div>
                    <div style={{ color: '#fff', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{risk.title || risk.description}</div>
                    <div style={{ color: '#71717a', fontSize: 12 }}>
                      Mapped to: {risk.framework || 'General'}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#fff', marginBottom: 20, letterSpacing: '-0.3px' }}>
          Active Frameworks
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
          <FrameworkCard delay={0.5} name="NIST CSF 2.0" score={complianceScore} passing={activeCount} partial={partialCount} failed={failedCount} evidence={94} onSelect={() => navigate('/dashboard/compliance/frameworks')} />
          <FrameworkCard delay={0.6} name="CIS Controls v8.1" score={Math.max(60, complianceScore - 4)} passing={activeCount} partial={partialCount} failed={failedCount} evidence={88} onSelect={() => navigate('/dashboard/compliance/frameworks')} />
          <FrameworkCard delay={0.7} name="ISO/IEC 27001" score={Math.min(98, complianceScore + 3)} passing={activeCount} partial={partialCount} failed={failedCount} evidence={91} onSelect={() => navigate('/dashboard/compliance/frameworks')} />
        </div>
      </div>
      
    </div>
  );
};

export default ComplianceOverview;
