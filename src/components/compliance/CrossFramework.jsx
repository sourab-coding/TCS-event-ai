import React, { useState, useEffect, useRef } from 'react';
import { GitMerge, Layers, ShieldCheck, Database, Key, Server, Lock, ArrowRight } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const FALLBACK_UNIFIED_CONTROLS = [
  {
    id: "UTC-01",
    name: "MFA Enforcement on IAM & Federated SSO",
    description: "Enforces phishing-resistant hardware token verification on all user and administrative accounts.",
    nist: "IA-2",
    cis: "CIS 6.3",
    soc2: "CC6.1",
    iso: "A.9.4.2"
  },
  {
    id: "UTC-02",
    name: "Perimeter Ingress & Port Filtering",
    description: "Blocks unauthenticated inbound traffic from public networks, allowing only verified corporate subnets and gateways.",
    nist: "SC-7",
    cis: "CIS 4.1",
    soc2: "CC6.6",
    iso: "A.8.20"
  },
  {
    id: "UTC-03",
    name: "Data-at-Rest Cryptographic Standard",
    description: "Enforces AES-256 / SSE-KMS encryption with customer-managed keys across all databases and object buckets.",
    nist: "SC-28",
    cis: "CIS 3.11",
    soc2: "CC6.7",
    iso: "A.8.24"
  },
  {
    id: "UTC-04",
    name: "Continuous Audit Log Centralization",
    description: "Streams tamper-evident immutable logs with 365-day retention into the SIEM data lake.",
    nist: "AU-6",
    cis: "CIS 8.2",
    soc2: "CC7.2",
    iso: "A.8.15"
  }
];

const CrossFramework = ({ orgName }) => {
  const [unifiedControls, setUnifiedControls] = useState(FALLBACK_UNIFIED_CONTROLS);
  const [selectedControl, setSelectedControl] = useState(FALLBACK_UNIFIED_CONTROLS[0]);
  const containerRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    
    const fetchControls = async () => {
      try {
        const { data } = await db.from('compliance_unified_controls').select('*').eq('org_name', orgName);
        if (data && data.length > 0) {
          setUnifiedControls(data);
          setSelectedControl(data[0]);
        }
      } catch (e) {
        console.warn("Using fallback unified controls:", e);
      }
    };
    fetchControls();
  }, [orgName]);

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 32, height: '100%' }}>
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <GitMerge size={24} color="#0A84FF" /> Cross-Framework Mapping
        </h1>
        <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Write once, comply many. View how unified technical controls satisfy multiple compliance frameworks simultaneously.</p>
      </div>

      <div style={{ display: 'flex', gap: 24, flex: 1, minHeight: 0 }}>
        
        {/* Left: Unified Controls List */}
        <div style={{ width: '35%', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3 style={{ margin: 0, color: '#fff', fontSize: 14, fontWeight: 600 }}>Unified Technical Controls (UTC)</h3>
          <div className="no-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
            {unifiedControls.map((control) => (
              <div 
                key={control.id}
                onClick={() => setSelectedControl(control)}
                style={{ 
                  background: selectedControl?.id === control.id ? 'rgba(255,255,255,0.05)' : '#1c1c1e', 
                  border: `1px solid ${selectedControl?.id === control.id ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)'}`, 
                  borderRadius: 12, padding: 16, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 16
                }}
              >
                <div style={{ background: 'rgba(255,255,255,0.05)', color: '#0A84FF', padding: 10, borderRadius: 8 }}>
                  <Database size={16} />
                </div>
                <div>
                  <div style={{ color: '#71717a', fontSize: 11, marginBottom: 4 }}>{control.id}</div>
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{control.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Mapping Visualization */}
        <div style={{ width: '65%', background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, display: 'flex', flexDirection: 'column', padding: 32, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          
          {/* Subtle Background Pattern */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '24px 24px', zIndex: 0 }} />

          <div style={{ width: '100%', maxWidth: 600, position: 'relative', zIndex: 1 }}>
            
            {selectedControl ? (
              <>
                {/* Unified Control Box */}
                <div style={{ background: '#121214', border: '1px solid rgba(10, 132, 255, 0.4)', borderRadius: 12, padding: 24, textAlign: 'center', marginBottom: 40, boxShadow: '0 0 30px rgba(10, 132, 255, 0.1)' }}>
                  <div style={{ display: 'inline-flex', background: 'rgba(10, 132, 255, 0.1)', color: '#0A84FF', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, marginBottom: 12 }}>
                    UNIFIED TECHNICAL CONTROL
                  </div>
                  <h2 style={{ fontSize: 22, fontWeight: 600, color: '#fff', margin: '0 0 8px 0' }}>{selectedControl.name}</h2>
                  <p style={{ color: '#a1a1aa', fontSize: 14, margin: 0 }}>{selectedControl.description}</p>
                </div>

                {/* Connecting Lines (Simulated via Borders) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 40px', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: -40, left: '50%', width: 2, height: 40, background: 'linear-gradient(to bottom, rgba(10, 132, 255, 0.4), rgba(255, 255, 255, 0.1))' }} />
                  <div style={{ position: 'absolute', top: -20, left: '15%', right: '15%', height: 2, background: 'rgba(255, 255, 255, 0.1)' }} />
                  <div style={{ position: 'absolute', top: -20, left: '15%', width: 2, height: 20, background: 'rgba(255, 255, 255, 0.1)' }} />
                  <div style={{ position: 'absolute', top: -20, left: '38%', width: 2, height: 20, background: 'rgba(255, 255, 255, 0.1)' }} />
                  <div style={{ position: 'absolute', top: -20, right: '38%', width: 2, height: 20, background: 'rgba(255, 255, 255, 0.1)' }} />
                  <div style={{ position: 'absolute', top: -20, right: '15%', width: 2, height: 20, background: 'rgba(255, 255, 255, 0.1)' }} />
                </div>

                {/* Target Frameworks */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                  
                  <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, textAlign: 'center' }}>
                    <div style={{ color: '#71717a', fontSize: 11, fontWeight: 600, marginBottom: 8 }}>NIST CSF 2.0</div>
                    <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{selectedControl.nist}</div>
                  </div>
                  
                  <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, textAlign: 'center' }}>
                    <div style={{ color: '#71717a', fontSize: 11, fontWeight: 600, marginBottom: 8 }}>CIS CONTROLS</div>
                    <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{selectedControl.cis}</div>
                  </div>
                  
                  <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, textAlign: 'center' }}>
                    <div style={{ color: '#71717a', fontSize: 11, fontWeight: 600, marginBottom: 8 }}>SOC 2 TYPE II</div>
                    <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{selectedControl.soc2}</div>
                  </div>

                  <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, textAlign: 'center' }}>
                    <div style={{ color: '#71717a', fontSize: 11, fontWeight: 600, marginBottom: 8 }}>ISO 27001</div>
                    <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{selectedControl.iso}</div>
                  </div>

                </div>

                <div style={{ marginTop: 40, background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, padding: 16, display: 'flex', alignItems: 'center', gap: 12, color: '#10b981', fontSize: 13, justifyContent: 'center' }}>
                  <ShieldCheck size={18} /> Resolving {selectedControl.id} automatically updates compliance score across all 4 mapped frameworks.
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', color: '#71717a' }}>Select a control to view mapping</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default CrossFramework;
