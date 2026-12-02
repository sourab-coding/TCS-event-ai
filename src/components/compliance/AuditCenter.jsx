import React, { useState, useEffect, useRef } from 'react';
import { FileSearch, Download, FileText, CheckCircle2, AlertCircle, Clock, Calendar as CalendarIcon, ArrowRight } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const FALLBACK_AUDITS = [
  { id: 'aud-1', name: 'SOC 2 Type II Annual Examination', date: 'Nov 15, 2026', auditor: 'Ernst & Young LLP', readiness: 94 },
  { id: 'aud-2', name: 'ISO/IEC 27001:2022 Recertification', date: 'Jan 10, 2027', auditor: 'BSI Assurance', readiness: 88 },
  { id: 'aud-3', name: 'HIPAA Security Rule Risk Assessment', date: 'Dec 05, 2026', auditor: 'Coalfire Systems', readiness: 91 }
];

const FALLBACK_PACKAGES = [
  { id: 'pkg-1', name: 'IAM & Access Control Telemetry Export', type: 'PDF / JSON Bundle', size: '14.2 MB', date: 'Oct 10, 2026' },
  { id: 'pkg-2', name: 'Cloud Infrastructure Configuration Drift Evidence', type: 'ZIP Archive', size: '48.6 MB', date: 'Oct 08, 2026' },
  { id: 'pkg-3', name: 'Vulnerability Remediation SLA Proof', type: 'CSV / Report', size: '2.1 MB', date: 'Oct 02, 2026' }
];

const FALLBACK_REQUESTS = [
  { id: 'REQ-042', text: 'Provide list of all active administrator accounts with MFA verification logs from the preceding 90 days.', status: 'Fulfilled', assignee: 'IAM Lead' },
  { id: 'REQ-043', text: 'Submit penetration test executive summary and proof of remediation for high/critical findings.', status: 'Pending', assignee: 'SecOps Lead' },
  { id: 'REQ-044', text: 'Evidence of quarterly disaster recovery tabletop exercises and failover testing.', status: 'Fulfilled', assignee: 'Infrastructure Lead' }
];

const AuditCenter = ({ orgName }) => {
  const [upcomingAudits, setUpcomingAudits] = useState(FALLBACK_AUDITS);
  const [evidencePackages, setEvidencePackages] = useState(FALLBACK_PACKAGES);
  const [auditorRequests, setAuditorRequests] = useState(FALLBACK_REQUESTS);
  const containerRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    
    const fetchAuditInfo = async () => {
      const [{ data: audits }, { data: pkgs }, { data: reqs }] = await Promise.all([
        db.from('compliance_upcoming_audits').select('*').eq('org_name', orgName),
        db.from('compliance_evidence_packages').select('*').eq('org_name', orgName),
        db.from('compliance_auditor_requests').select('*').eq('org_name', orgName)
      ]);
      
      if (audits && audits.length > 0) setUpcomingAudits(audits);
      if (pkgs && pkgs.length > 0) setEvidencePackages(pkgs);
      if (reqs && reqs.length > 0) setAuditorRequests(reqs);
    };
    fetchAuditInfo();
  }, [orgName]);

  const handleExportMaster = () => {
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Master Audit Package zip generated and exported (64.9 MB)!' }));
  };

  const handleCreatePackage = () => {
    const name = prompt("Enter new evidence package name:") || "Q3 Security Controls Evidence Bundle";
    const newPkg = {
      id: `pkg-${Date.now()}`,
      name,
      type: 'ZIP Bundle',
      size: '18.4 MB',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    setEvidencePackages(prev => [newPkg, ...prev]);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Generated package: "${name}"` }));
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 32, height: '100%' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileSearch size={24} color="#0A84FF" /> Audit Center
          </h1>
          <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Prepare, package, and manage evidence for external audits and assessments.</p>
        </div>
        <button onClick={handleExportMaster} style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Download size={16} /> Export Master Audit Package
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, flex: 1 }}>
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Upcoming Audits */}
          <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#fff', margin: '0 0 20px 0' }}>Upcoming Assessments</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {upcomingAudits.map(audit => (
                <div key={audit.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: 16, borderRadius: 12 }}>
                  <div>
                    <div style={{ color: '#fff', fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{audit.name}</div>
                    <div style={{ color: '#71717a', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CalendarIcon size={14} /> {audit.date} • Auditor: {audit.auditor}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: audit.readiness >= 90 ? '#10b981' : '#f59e0b', fontSize: 18, fontWeight: 600 }}>{audit.readiness}%</div>
                    <div style={{ color: '#71717a', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Readiness Score</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Auditor Requests */}
          <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24, flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: '#fff', margin: 0 }}>Active Auditor Requests</h3>
              <div style={{ color: '#0A84FF', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>View All Requests</div>
            </div>
            
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <th style={{ padding: '12px 16px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '15%' }}>REQ ID</th>
                  <th style={{ padding: '12px 16px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '55%' }}>DESCRIPTION</th>
                  <th style={{ padding: '12px 16px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '15%' }}>STATUS</th>
                  <th style={{ padding: '12px 16px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '15%' }}>ASSIGNEE</th>
                </tr>
              </thead>
              <tbody>
                {auditorRequests.map((req) => (
                  <tr key={req.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                    <td style={{ padding: '16px', color: '#fff', fontSize: 13 }}>{req.id}</td>
                    <td style={{ padding: '16px', color: '#a1a1aa', fontSize: 13, lineHeight: 1.5 }}>{req.text}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        background: req.status === 'Fulfilled' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', 
                        color: req.status === 'Fulfilled' ? '#10b981' : '#f59e0b', 
                        padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 
                      }}>
                        {req.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', color: '#71717a', fontSize: 13 }}>{req.assignee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Evidence Packages */}
          <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24, flex: 1 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#fff', margin: '0 0 20px 0' }}>Evidence Packages</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {evidencePackages.map(pkg => (
                <div key={pkg.id} style={{ display: 'flex', flexDirection: 'column', gap: 12, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 16 }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: 12, borderRadius: 8, height: 'fit-content' }}>
                      <FileText size={20} color="#0A84FF" />
                    </div>
                    <div>
                      <div style={{ color: '#fff', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{pkg.name}</div>
                      <div style={{ color: '#71717a', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                        {pkg.type} • {pkg.size}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ color: '#a1a1aa', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} /> {pkg.date}
                    </div>
                    <button onClick={() => window.dispatchEvent(new CustomEvent('show-toast', { detail: `Downloaded: ${pkg.name} (${pkg.size})` }))} style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                      Download <Download size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={handleCreatePackage} style={{ width: '100%', background: 'rgba(255,255,255,0.05)', color: '#fff', border: 'none', padding: '12px 0', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer', marginTop: 16 }}>
              Create New Package
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default AuditCenter;
