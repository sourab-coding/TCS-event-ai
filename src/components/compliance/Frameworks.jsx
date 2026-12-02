import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../localData';
import { useNavigate } from 'react-router-dom';
import { Shield, Target, FileCheck, CheckCircle2, AlertTriangle, Search } from 'lucide-react';
import gsap from 'gsap';

const frameworksList = [
  { id: 'nist', name: 'NIST CSF 2.0', description: 'National Institute of Standards and Technology Cybersecurity Framework' },
  { id: 'cis', name: 'CIS Controls v8.1', description: 'Center for Internet Security Critical Security Controls' },
  { id: 'iso', name: 'ISO/IEC 27001', description: 'Information Security Management System Standard' },
  { id: 'soc2', name: 'SOC 2 Type II', description: 'Service Organization Control 2 Trust Services Criteria' }
];


const FRAMEWORK_DEFAULTS = {
  nist: {
    domains: [
      { name: 'Identify (ID)', score: 94, passed: 18, total: 19 },
      { name: 'Protect (PR)', score: 89, passed: 24, total: 27 },
      { name: 'Detect (DE)', score: 96, passed: 15, total: 16 },
      { name: 'Respond (RS)', score: 85, passed: 12, total: 14 },
      { name: 'Recover (RC)', score: 91, passed: 9, total: 10 }
    ],
    controls: [
      { req_id: 'PR.AC-1', name: 'Identities and credentials are authenticated and asserted centrally', status: 'COMPLIANT' },
      { req_id: 'PR.AC-4', name: 'Network access is managed and least privilege perimeter enforced', status: 'FAILED' },
      { req_id: 'PR.DS-1', name: 'Data-at-rest is encrypted and key lifecycle managed', status: 'COMPLIANT' },
      { req_id: 'DE.CM-1', name: 'Network and boundary telemetry monitored continuously for anomalies', status: 'COMPLIANT' },
      { req_id: 'RS.RP-1', name: 'Incident response execution playbooks are tested and verified', status: 'PARTIAL' }
    ]
  },
  cis: {
    domains: [
      { name: 'Basic Cyber Hygiene (Controls 1-6)', score: 95, passed: 28, total: 30 },
      { name: 'Foundational Controls (Controls 7-14)', score: 88, passed: 42, total: 48 },
      { name: 'Organizational Controls (Controls 15-18)', score: 82, passed: 18, total: 22 }
    ],
    controls: [
      { req_id: 'CIS-3.1', name: 'Establish and Maintain a Secure Data Management Process', status: 'COMPLIANT' },
      { req_id: 'CIS-4.1', name: 'Establish and Maintain a Secure Configuration Process (SSH/RDP)', status: 'FAILED' },
      { req_id: 'CIS-6.3', name: 'Require Multi-Factor Authentication for Externally-Exposed Applications', status: 'COMPLIANT' },
      { req_id: 'CIS-8.2', name: 'Collect Audit Logs Centrally Across High-Criticality Assets', status: 'COMPLIANT' }
    ]
  },
  iso: {
    domains: [
      { name: 'A.5 Organizational Controls', score: 92, passed: 34, total: 37 },
      { name: 'A.6 People Controls', score: 96, passed: 8, total: 8 },
      { name: 'A.7 Physical Controls', score: 98, passed: 14, total: 14 },
      { name: 'A.8 Technological Controls', score: 86, passed: 29, total: 34 }
    ],
    controls: [
      { req_id: 'A.8.20', name: 'Network Security and Segmentation Controls', status: 'FAILED' },
      { req_id: 'A.8.24', name: 'Use of Cryptography and Key Management Standards', status: 'COMPLIANT' },
      { req_id: 'A.8.28', name: 'Secure Coding and API Boundary Protection', status: 'COMPLIANT' }
    ]
  },
  soc2: {
    domains: [
      { name: 'Common Criteria (Security)', score: 96, passed: 52, total: 54 },
      { name: 'Availability Criteria', score: 99, passed: 12, total: 12 },
      { name: 'Confidentiality Criteria', score: 92, passed: 15, total: 16 }
    ],
    controls: [
      { req_id: 'CC6.1', name: 'Logical Access Security and Role Separation', status: 'COMPLIANT' },
      { req_id: 'CC6.6', name: 'Boundary Protection and Perimeter Firewalls', status: 'FAILED' },
      { req_id: 'CC7.2', name: 'Infrastructure Vulnerability and Patch Management', status: 'COMPLIANT' }
    ]
  }
};

const Frameworks = ({ orgName }) => {
  const [activeFramework, setActiveFramework] = useState('nist');
  const [controls, setControls] = useState(FRAMEWORK_DEFAULTS.nist.controls);
  const [loading, setLoading] = useState(false);
  const contentRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data, error } = await db
          .from('security_controls')
          .select('*')
          .eq('org_name', orgName);
          
        if (!error && data && data.length > 0) {
          setControls(data);
        } else {
          setControls(FRAMEWORK_DEFAULTS[activeFramework]?.controls || FRAMEWORK_DEFAULTS.nist.controls);
        }
      } catch (e) {
        setControls(FRAMEWORK_DEFAULTS[activeFramework]?.controls || FRAMEWORK_DEFAULTS.nist.controls);
      }
      setLoading(false);
      
      gsap.fromTo(contentRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    };
    fetchData();
  }, [orgName, activeFramework]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32, padding: 32, animation: 'fadeIn 0.5s ease' }}>
      
      {/* Header section */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Frameworks</h1>
        <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Detailed compliance posture mapped against industry standards.</p>
      </div>

      {/* Framework Selector */}
      <div style={{ display: 'flex', gap: 16, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 16, overflowX: 'auto' }} className="no-scrollbar">
        {frameworksList.map(fw => (
          <button
            key={fw.id}
            onClick={() => setActiveFramework(fw.id)}
            style={{
              background: activeFramework === fw.id ? '#fff' : '#1c1c1e',
              color: activeFramework === fw.id ? '#000' : '#a1a1aa',
              border: `1px solid ${activeFramework === fw.id ? '#fff' : 'rgba(255,255,255,0.1)'}`,
              padding: '10px 20px',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s'
            }}
          >
            {fw.name}
          </button>
        ))}
      </div>

      <div ref={contentRef} style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        
        {/* Active Framework Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h2 style={{ fontSize: 20, color: '#fff', margin: '0 0 8px 0', fontWeight: 600 }}>{frameworksList.find(f => f.id === activeFramework)?.name}</h2>
            <div style={{ color: '#71717a', fontSize: 14 }}>{frameworksList.find(f => f.id === activeFramework)?.description}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 32, fontWeight: 600, color: '#10b981', letterSpacing: '-1px' }}>89%</div>
            <div style={{ color: '#71717a', fontSize: 12, fontWeight: 500 }}>OVERALL COMPLIANCE</div>
          </div>
        </div>

        {/* Domain Breakdown */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24, gridColumn: '1 / -1' }}>
            <h3 style={{ fontSize: 14, color: '#fff', margin: '0 0 20px 0', fontWeight: 600 }}>Domain Posture</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              {(FRAMEWORK_DEFAULTS[activeFramework]?.domains || FRAMEWORK_DEFAULTS.nist.domains).map((dom, idx) => (
                <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: 12, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ color: '#fff', fontSize: 13, fontWeight: 500 }}>{dom.name}</span>
                    <span style={{ color: dom.score >= 90 ? '#34d399' : '#fbbf24', fontSize: 13, fontWeight: 600 }}>{dom.score}%</span>
                  </div>
                  <div style={{ width: '100%', height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden', marginBottom: 6 }}>
                    <div style={{ width: `${dom.score}%`, height: '100%', background: dom.score >= 90 ? '#10b981' : '#f59e0b', borderRadius: 3 }} />
                  </div>
                  <div style={{ color: '#71717a', fontSize: 11 }}>{dom.passed} of {dom.total} requirements satisfied</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Framework Specific Failing Controls */}
        <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, color: '#fff', margin: 0, fontWeight: 600 }}>Action Required ({activeFramework.toUpperCase()})</h3>
            <button onClick={() => navigate('/dashboard/compliance/mapping')} style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>View All Mapped Controls</button>
          </div>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <th style={{ padding: '12px 16px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>REQUIREMENT ID</th>
                <th style={{ padding: '12px 16px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>DESCRIPTION</th>
                <th style={{ padding: '12px 16px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>STATUS</th>
                <th style={{ padding: '12px 16px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4" style={{ padding: 24, textAlign: 'center', color: '#71717a' }}>Loading framework mapping...</td></tr>
              ) : (
                controls.map((control, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                    <td style={{ padding: '12px 16px', color: '#fff', fontSize: 13, fontFamily: 'monospace' }}>
                      {control.req_id || `${activeFramework.toUpperCase()}-0${i + 1}`}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#a1a1aa', fontSize: 13 }}>{control.name || 'Continuous evaluation active.'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: control.status === 'FAILED' ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', color: control.status === 'FAILED' ? '#ef4444' : '#10b981', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>
                        {control.status === 'FAILED' ? <AlertTriangle size={12}/> : <CheckCircle2 size={12}/>}
                        {control.status || 'COMPLIANT'}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button onClick={() => navigate('/dashboard/compliance/remediation')} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Remediate</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default Frameworks;
