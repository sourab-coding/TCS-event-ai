import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../localData';
import { Search, Filter, ShieldCheck, AlertCircle, RefreshCw, XCircle, ChevronDown, CheckCircle2 } from 'lucide-react';
import gsap from 'gsap';

const FALLBACK_CONTROLS_CENTER = [
  { id: 1, control_key: "EDR-01", name: "Endpoint Detection & Automated Containment", category: "Endpoint Security", status: "ACTIVE", last_evaluated: "3 mins ago" },
  { id: 2, control_key: "MFA-01", name: "Hardware Key FIDO2 Enforcement for Privileged Roles", category: "Identity Security", status: "ACTIVE", last_evaluated: "10 mins ago" },
  { id: 3, control_key: "NET-01", name: "VPC Perimeter Boundary & SSH Ingress Restriction", category: "Network Security", status: "FAILED", last_evaluated: "14 mins ago" },
  { id: 4, control_key: "KMS-01", name: "Data-at-Rest CMK Key Rotation & HSM Key Storage", category: "Data Protection", status: "PARTIAL", last_evaluated: "1 hour ago" },
  { id: 5, control_key: "LOG-01", name: "Continuous Audit Log Centralization & Immutable Retention", category: "Audit & Logging", status: "ACTIVE", last_evaluated: "5 mins ago" },
  { id: 6, control_key: "VULN-01", name: "Automated Daily Vulnerability Assessment on Ingress", category: "Vulnerability Mgmt", status: "ACTIVE", last_evaluated: "30 mins ago" }
];

const ControlCenter = ({ orgName }) => {
  const [controls, setControls] = useState(FALLBACK_CONTROLS_CENTER);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const tableRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data, error } = await db
          .from('security_controls')
          .select('*')
          .eq('org_name', orgName)
          .order('control_key', { ascending: true });
          
        if (!error && data && data.length > 0) {
          setControls(data);
        }
      } catch (e) {
        console.warn("Using fallback controls:", e);
      }
      setLoading(false);
    };
    fetchData();
  }, [orgName]);

  useEffect(() => {
    if (!loading && controls.length > 0) {
      gsap.fromTo(tableRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' });
    }
  }, [loading, controls]);

  const getStatusBadge = (status) => {
    switch(status?.toUpperCase()) {
      case 'ACTIVE':
        return <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#34d399', fontSize: 13, fontWeight: 500 }}><CheckCircle2 size={14} /> Compliant</div>;
      case 'PARTIAL':
        return <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fbbf24', fontSize: 13, fontWeight: 500 }}><RefreshCw size={14} /> Partial</div>;
      case 'FAILED':
        return <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#ef4444', fontSize: 13, fontWeight: 500 }}><AlertCircle size={14} /> Non-Compliant</div>;
      case 'EXCEPTION':
        return <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#a855f7', fontSize: 13, fontWeight: 500 }}><XCircle size={14} /> Exception</div>;
      default:
        return <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#71717a', fontSize: 13, fontWeight: 500 }}><ShieldCheck size={14} /> Not Assessed</div>;
    }
  };

  const filteredControls = controls.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.control_key?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 32, animation: 'fadeIn 0.5s ease' }}>
      
      {/* Header section */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Control Center</h1>
        <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Continuous evaluation of all active compliance controls and safeguards.</p>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <div style={{ position: 'relative', width: 320 }}>
          <Search size={16} color="#71717a" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text" 
            placeholder="Search controls..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: '10px 14px 10px 38px', color: '#fff', fontSize: 14, outline: 'none' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', color: '#fff', padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
            <Filter size={16} /> Filter
          </button>
          <button style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
            Export Report
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div ref={tableRef} style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '15%' }}>CONTROL ID</th>
              <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '35%' }}>REQUIREMENT</th>
              <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '15%' }}>STATUS</th>
              <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '10%' }}>RISK</th>
              <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '15%' }}>EVIDENCE</th>
              <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500, width: '10%' }}>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#71717a' }}>Loading continuous evaluations...</td>
              </tr>
            ) : filteredControls.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#71717a' }}>No matching controls found.</td>
              </tr>
            ) : (
              filteredControls.map((control, idx) => (
                <tr key={control.id || idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                  <td style={{ padding: '16px 24px', color: '#fff', fontSize: 13, fontWeight: 500 }}>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: 4, display: 'inline-block' }}>
                      {control.control_key || 'N/A'}
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ color: '#fff', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{control.name}</div>
                    <div style={{ color: '#71717a', fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '300px' }}>{control.description || 'Continuous control verification active.'}</div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    {getStatusBadge(control.status)}
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ color: control.severity === 'CRITICAL' ? '#ef4444' : control.severity === 'HIGH' ? '#f97316' : '#a1a1aa', fontSize: 12, fontWeight: 600 }}>
                      {control.severity || 'LOW'}
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ color: '#e4e4e7', fontSize: 13 }}>4 Sources</div>
                    <div style={{ color: '#71717a', fontSize: 11 }}>3 mins ago</div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <button style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                      Review
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ControlCenter;
