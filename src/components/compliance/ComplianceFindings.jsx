import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../localData';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Search, Filter, ShieldAlert, AlertCircle, Clock, ChevronRight, Server, ArrowRight } from 'lucide-react';
import gsap from 'gsap';

const FALLBACK_FINDINGS_DETAILED = [
  {
    id: "FND-1049",
    title: "Unencrypted Cloud Storage Buckets (S3 SSE-KMS Missing)",
    severity: "Critical",
    asset: "s3://logs-archive-2026",
    age: "2 hours",
    description: "Storage bucket contains sensitive application traces without mandatory AES-256 SSE-KMS customer-managed keys.",
    frameworks: ["NIST SC-28", "ISO 27001 A.8.24", "SOC 2 CC6.7"],
    recommendation: "Enforce automated default encryption bucket policy with alias/prod-sec KMS key."
  },
  {
    id: "FND-1050",
    title: "Inbound SSH Port 22 Open to Public 0.0.0.0/0",
    severity: "High",
    asset: "sg-0x882a (Bastion VPC)",
    age: "4 hours",
    description: "Security group ingress rule allows arbitrary external connections directly to management SSH port.",
    frameworks: ["CIS 4.1", "SOC 2 CC6.6"],
    recommendation: "Delete public ingress rule and authorize only corporate jump host subnet."
  },
  {
    id: "FND-1055",
    title: "Service Principal Missing MFA Exception Justification",
    severity: "Medium",
    asset: "sp-prod-analytics",
    age: "1 day",
    description: "Service principal configured with interactive login permissions without documented hardware key exception.",
    frameworks: ["NIST IA-2", "ISO 27001 A.9.4"],
    recommendation: "Convert principal to workload identity federation or file an authorized risk exception."
  }
];

const ComplianceFindings = ({ orgName }) => {
  const [findings, setFindings] = useState(FALLBACK_FINDINGS_DETAILED);
  const [loading, setLoading] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState(FALLBACK_FINDINGS_DETAILED[0]);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    
    const fetchFindings = async () => {
      try {
        const { data, error } = await db
          .from('compliance_findings')
          .select('*')
          .eq('org_name', orgName);
          
        if (!error && data && data.length > 0) {
          setFindings(data);
          setSelectedFinding(data[0]);
        }
      } catch (e) {
        console.warn("Using fallback findings:", e);
      }
      setLoading(false);
    };
    
    fetchFindings();
  }, [orgName]);

  const getSeverityColor = (sev) => {
    switch(sev) {
      case 'Critical': return '#ef4444';
      case 'High': return '#f97316';
      case 'Medium': return '#fbbf24';
      default: return '#3b82f6';
    }
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 32, height: '100%' }}>
      
      {/* Header section */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Compliance Findings</h1>
        <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Actionable gaps and violations requiring remediation.</p>
      </div>

      <div style={{ display: 'flex', gap: 24, flex: 1, minHeight: 0 }}>
        
        {/* Left List */}
        <div style={{ width: '40%', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} color="#71717a" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                placeholder="Search findings..." 
                style={{ width: '100%', background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: '10px 14px 10px 38px', color: '#fff', fontSize: 13, outline: 'none' }}
              />
            </div>
            <button style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', color: '#fff', padding: '10px 14px', borderRadius: 8, cursor: 'pointer' }}><Filter size={16} /></button>
          </div>

          {/* List */}
          <div className="no-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
            {findings.map((finding) => (
              <div 
                key={finding.id}
                onClick={() => setSelectedFinding(finding)}
                style={{ 
                  background: selectedFinding?.id === finding.id ? 'rgba(255,255,255,0.05)' : '#1c1c1e', 
                  border: `1px solid ${selectedFinding?.id === finding.id ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)'}`, 
                  borderRadius: 12, padding: 16, cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ color: getSeverityColor(finding.severity), fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>{finding.severity}</div>
                  <div style={{ color: '#71717a', fontSize: 11 }}>{finding.id}</div>
                </div>
                <div style={{ color: '#fff', fontSize: 14, fontWeight: 500, marginBottom: 8 }}>{finding.title}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {finding.frameworks.slice(0,2).map(fw => (
                      <span key={fw} style={{ background: 'rgba(255,255,255,0.05)', color: '#a1a1aa', padding: '2px 6px', borderRadius: 4, fontSize: 10 }}>{fw}</span>
                    ))}
                  </div>
                  <div style={{ color: '#71717a', fontSize: 12 }}>{finding.age}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Details Panel */}
        <div style={{ width: '60%', background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {selectedFinding ? (
            <>
              {/* Detail Header */}
              <div style={{ padding: 24, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span style={{ background: `${getSeverityColor(selectedFinding.severity)}15`, color: getSeverityColor(selectedFinding.severity), padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{selectedFinding.severity} Risk</span>
                  <span style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 500 }}>{selectedFinding.status}</span>
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 600, color: '#fff', margin: '0 0 16px 0' }}>{selectedFinding.title}</h2>
                <div style={{ display: 'flex', gap: 24 }}>
                  <div>
                    <div style={{ color: '#71717a', fontSize: 11, marginBottom: 4 }}>FINDING ID</div>
                    <div style={{ color: '#fff', fontSize: 13 }}>{selectedFinding.id}</div>
                  </div>
                  <div>
                    <div style={{ color: '#71717a', fontSize: 11, marginBottom: 4 }}>AFFECTED ASSETS</div>
                    <div style={{ color: '#fff', fontSize: 13 }}>{selectedFinding.affected} detected</div>
                  </div>
                  <div>
                    <div style={{ color: '#71717a', fontSize: 11, marginBottom: 4 }}>OPENED</div>
                    <div style={{ color: '#fff', fontSize: 13 }}>{selectedFinding.age} ago</div>
                  </div>
                </div>
              </div>

              {/* Detail Body */}
              <div className="no-scrollbar" style={{ padding: 24, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
                
                <div>
                  <h3 style={{ fontSize: 14, color: '#fff', margin: '0 0 8px 0', fontWeight: 600 }}>Issue Description</h3>
                  <p style={{ color: '#a1a1aa', fontSize: 14, lineHeight: 1.6, margin: 0 }}>{selectedFinding.description}</p>
                </div>

                <div>
                  <h3 style={{ fontSize: 14, color: '#fff', margin: '0 0 8px 0', fontWeight: 600 }}>Impacted Frameworks</h3>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {selectedFinding.frameworks.map(fw => (
                      <div key={fw} style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', padding: '6px 12px', borderRadius: 6, fontSize: 13 }}>
                        {fw}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: 14, color: '#fff', margin: '0 0 12px 0', fontWeight: 600 }}>Remediation Guidance</h3>
                  <div style={{ background: 'rgba(10, 132, 255, 0.05)', border: '1px solid rgba(10, 132, 255, 0.2)', borderRadius: 8, padding: 16 }}>
                    <p style={{ color: '#e4e4e7', fontSize: 14, margin: '0 0 16px 0', lineHeight: 1.5 }}>{selectedFinding.recommendation}</p>
                    <button onClick={() => navigate('/dashboard/compliance/remediation')} style={{ background: '#0A84FF', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                      Trigger Auto-Remediation <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#71717a' }}>Select a finding to view details</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ComplianceFindings;
