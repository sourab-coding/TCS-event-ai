import React, { useState, useEffect, useRef } from 'react';
import { XCircle, Search, Filter, ShieldAlert, Clock, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../localData';
import gsap from 'gsap';

const FALLBACK_EXCEPTIONS = [
  {
    id: 'EXC-101',
    control: 'AC-2: MFA on Legacy Protocols',
    asset: 'legacy-billing-svc',
    risk: 'High',
    status: 'Pending',
    reason: 'Legacy proprietary protocol does not support FIDO2/WebAuthn. Scheduled for microservice migration in Q3 2026.',
    expires: '2026-09-30'
  },
  {
    id: 'EXC-102',
    control: 'SC-7: Port 22 SSH External Access',
    asset: 'bastion-prod-01',
    risk: 'Medium',
    status: 'Approved',
    reason: 'Restricted via VPC security group to corporate static egress IP with mandatory hardware key session enforcement.',
    expires: '2026-12-31'
  },
  {
    id: 'EXC-103',
    control: 'AU-6: Audit Log 365-Day Retention',
    asset: 'elastic-staging-cluster',
    risk: 'Medium',
    status: 'Expired',
    reason: 'Staging environment storage waiver expired yesterday. Needs automatic policy re-application.',
    expires: '2026-04-01'
  }
];

const Exceptions = ({ orgName }) => {
  const [exceptions, setExceptions] = useState(FALLBACK_EXCEPTIONS);
  const [selectedException, setSelectedException] = useState(FALLBACK_EXCEPTIONS[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    
    const fetchExceptions = async () => {
      const { data } = await db.from('compliance_exceptions').select('*').eq('org_name', orgName);
      if (data && data.length > 0) {
        setExceptions(data);
        setSelectedException(data[0]);
      }
    };
    fetchExceptions();
  }, [orgName]);

  const handleRequestException = () => {
    const controlName = prompt("Enter control ID / name to request exception:") || "AC-3: Least Privilege Waiver";
    const newExc = {
      id: `EXC-${Math.floor(100 + Math.random() * 900)}`,
      control: controlName,
      asset: 'prod-cluster-worker',
      risk: 'Medium',
      status: 'Pending',
      reason: 'Requested operational exception pending security committee approval.',
      expires: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]
    };
    setExceptions(prev => [newExc, ...prev]);
    setSelectedException(newExc);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Risk exception request submitted for ${controlName}!` }));
  };

  const handleApprove = (id) => {
    setExceptions(prev => prev.map(e => e.id === id ? { ...e, status: 'Approved' } : e));
    setSelectedException(prev => prev ? { ...prev, status: 'Approved' } : null);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Exception ${id} approved and signed!` }));
  };

  const handleReject = (id) => {
    setExceptions(prev => prev.map(e => e.id === id ? { ...e, status: 'Rejected' } : e));
    setSelectedException(prev => prev ? { ...prev, status: 'Rejected' } : null);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Exception ${id} rejected.` }));
  };

  const handleRevoke = (id) => {
    setExceptions(prev => prev.map(e => e.id === id ? { ...e, status: 'Revoked' } : e));
    setSelectedException(prev => prev ? { ...prev, status: 'Revoked' } : null);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Exception ${id} revoked. Restoring automated monitoring.` }));
  };

  const filteredExceptions = exceptions.filter(e => 
    e.control.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.asset.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch(status) {
      case 'Approved': return '#10b981';
      case 'Pending': return '#f59e0b';
      case 'Expired': return '#ef4444';
      default: return '#71717a';
    }
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 32, height: '100%' }}>
      
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <XCircle size={24} color="#a855f7" /> Risk Exceptions
          </h1>
          <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Manage business justifications and accepted risks for non-compliant controls.</p>
        </div>
        <button onClick={handleRequestException} style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          Request Exception
        </button>
      </div>

      <div style={{ display: 'flex', gap: 24, flex: 1, minHeight: 0 }}>
        
        {/* Left List */}
        <div style={{ width: '45%', display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} color="#71717a" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                placeholder="Search controls or assets..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ width: '100%', background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: '10px 14px 10px 38px', color: '#fff', fontSize: 13, outline: 'none' }}
              />
            </div>
            <button style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', color: '#fff', padding: '10px 14px', borderRadius: 8, cursor: 'pointer' }}><Filter size={16} /></button>
          </div>

          {/* List Area */}
          <div className="no-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
            {filteredExceptions.map((exc) => (
              <div 
                key={exc.id}
                onClick={() => setSelectedException(exc)}
                style={{ 
                  background: selectedException.id === exc.id ? 'rgba(255,255,255,0.05)' : '#1c1c1e', 
                  border: `1px solid ${selectedException.id === exc.id ? 'rgba(168,85,247,0.3)' : 'rgba(255,255,255,0.02)'}`, 
                  borderRadius: 12, padding: 16, cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ color: getStatusColor(exc.status), fontSize: 11, fontWeight: 700, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {exc.status === 'Approved' ? <CheckCircle2 size={12}/> : exc.status === 'Expired' ? <AlertTriangle size={12}/> : <Clock size={12}/>} {exc.status}
                  </div>
                  <div style={{ color: '#71717a', fontSize: 11 }}>{exc.id}</div>
                </div>
                <div style={{ color: '#fff', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{exc.control}</div>
                <div style={{ color: '#a1a1aa', fontSize: 12, marginBottom: 8 }}>Asset: {exc.asset}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#71717a', fontSize: 12 }}>Req by: {exc.requester}</span>
                  <span style={{ color: exc.status === 'Expired' ? '#ef4444' : '#71717a', fontSize: 11 }}>Exp: {exc.expires}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Details Panel */}
        <div style={{ width: '55%', background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {selectedException ? (
            <>
              {/* Detail Header */}
              <div style={{ padding: 24, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span style={{ background: 'rgba(168,85,247,0.1)', color: '#a855f7', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>Risk Acceptance</span>
                  <span style={{ background: `${getStatusColor(selectedException.status)}15`, color: getStatusColor(selectedException.status), padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{selectedException.status}</span>
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 600, color: '#fff', margin: '0 0 16px 0' }}>Exception for {selectedException.control}</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <div style={{ color: '#71717a', fontSize: 11, marginBottom: 4 }}>AFFECTED ASSET</div>
                    <div style={{ color: '#fff', fontSize: 13 }}>{selectedException.asset}</div>
                  </div>
                  <div>
                    <div style={{ color: '#71717a', fontSize: 11, marginBottom: 4 }}>RESIDUAL RISK</div>
                    <div style={{ color: selectedException.risk === 'High' ? '#ef4444' : '#f59e0b', fontSize: 13, fontWeight: 600 }}>{selectedException.risk}</div>
                  </div>
                </div>
              </div>

              {/* Detail Body */}
              <div className="no-scrollbar" style={{ padding: 24, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
                
                <div>
                  <h3 style={{ fontSize: 14, color: '#fff', margin: '0 0 8px 0', fontWeight: 600 }}>Business Justification</h3>
                  <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: 16 }}>
                    <p style={{ color: '#e4e4e7', fontSize: 14, lineHeight: 1.6, margin: 0 }}>{selectedException.reason}</p>
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: 14, color: '#fff', margin: '0 0 8px 0', fontWeight: 600 }}>Expiration & Review</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#a1a1aa', fontSize: 14 }}>
                    <Clock size={16} /> Valid until {selectedException.expires}
                  </div>
                </div>

                {/* Actions based on status */}
                <div style={{ marginTop: 'auto', paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: 12 }}>
                  {selectedException.status === 'Pending' && (
                    <>
                      <button onClick={() => handleApprove(selectedException.id)} style={{ background: '#10b981', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', flex: 1 }}>Approve Risk</button>
                      <button onClick={() => handleReject(selectedException.id)} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', flex: 1 }}>Reject</button>
                    </>
                  )}
                  {selectedException.status === 'Expired' && (
                    <button onClick={() => navigate('/dashboard/compliance/remediation')} style={{ background: '#0A84FF', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      Initiate Auto-Remediation <ArrowRight size={16} />
                    </button>
                  )}
                  {selectedException.status === 'Approved' && (
                    <button onClick={() => handleRevoke(selectedException.id)} style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', flex: 1 }}>
                      Revoke Exception
                    </button>
                  )}
                </div>

              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#71717a' }}>Select an exception to view details</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Exceptions;
