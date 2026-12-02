import React, { useState, useEffect, useRef } from 'react';
import { FileText, Folder, CheckCircle2, AlertTriangle, Clock, Search, Filter, Download, Users } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const FALLBACK_POLICIES = [
  { id: 'pol-1', title: 'Information Security & Access Control Policy', category: 'Access Control', status: 'Active', owner: 'CISO Office', ackRate: 98, updated_at: '2026-03-01' },
  { id: 'pol-2', title: 'Incident Response & Breach Notification Plan', category: 'Incident Management', status: 'Active', owner: 'SOC Team', ackRate: 94, updated_at: '2026-03-15' },
  { id: 'pol-3', title: 'Cryptographic & Key Management Standard', category: 'Data Protection', status: 'Needs Review', owner: 'Security Architecture', ackRate: 72, updated_at: '2025-11-20' },
  { id: 'pol-4', title: 'Third-Party Vendor Risk Assessment Policy', category: 'Vendor Risk', status: 'Active', owner: 'Procurement Security', ackRate: 88, updated_at: '2026-02-10' },
  { id: 'pol-5', title: 'Data Classification and Handling Policy', category: 'Data Protection', status: 'Active', owner: 'Data Privacy Lead', ackRate: 91, updated_at: '2026-01-25' },
  { id: 'pol-6', title: 'Cloud Infrastructure Hardening Standard', category: 'Infrastructure', status: 'Draft', owner: 'Cloud Ops', ackRate: 45, updated_at: '2026-04-02' }
];

const Policies = ({ orgName }) => {
  const [policiesList, setPoliciesList] = useState(FALLBACK_POLICIES);
  const [activeCategory, setActiveCategory] = useState('All Policies');
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    
    const fetchPolicies = async () => {
      const { data } = await db.from('compliance_policies').select('*').eq('org_name', orgName);
      if (data && data.length > 0) setPoliciesList(data);
    };
    fetchPolicies();
  }, [orgName]);

  const handleCreatePolicy = () => {
    const title = prompt("Enter new policy title:") || "Custom Corporate Security Policy";
    const newPolicy = {
      id: `pol-${Date.now()}`,
      title,
      category: 'General',
      status: 'Active',
      owner: 'Admin',
      ackRate: 100,
      updated_at: new Date().toISOString().split('T')[0]
    };
    setPoliciesList(prev => [newPolicy, ...prev]);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Created and published policy: "${title}"` }));
  };

  const policyCategories = ['All Policies', ...new Set(policiesList.map(p => p.category))];

  const filteredPolicies = policiesList.filter(p => 
    (activeCategory === 'All Policies' || p.category === activeCategory) &&
    p.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Active': return <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>Active</span>;
      case 'Needs Review': return <span style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>Needs Review</span>;
      case 'Draft': return <span style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', padding: '4px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>Draft</span>;
      default: return null;
    }
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 32, height: '100%' }}>
      
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={24} color="#0A84FF" /> Governance & Policies
          </h1>
          <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Manage foundational security policies, procedures, and employee acknowledgments.</p>
        </div>
        <button onClick={handleCreatePolicy} style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          + Create Policy
        </button>
      </div>

      <div style={{ display: 'flex', gap: 24, flex: 1, minHeight: 0 }}>
        
        {/* Left Sidebar: Categories */}
        <div style={{ width: '20%', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#fff', fontSize: 14, fontWeight: 600 }}>Policy Library</h3>
          {policyCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: activeCategory === cat ? 'rgba(255,255,255,0.05)' : 'transparent',
                color: activeCategory === cat ? '#fff' : '#a1a1aa',
                border: 'none', padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: activeCategory === cat ? 600 : 500,
                cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s'
              }}
              onMouseOver={e => { if(activeCategory !== cat) e.currentTarget.style.color = '#fff' }}
              onMouseOut={e => { if(activeCategory !== cat) e.currentTarget.style.color = '#a1a1aa' }}
            >
              <Folder size={16} color={activeCategory === cat ? '#0A84FF' : '#71717a'} /> {cat}
            </button>
          ))}
        </div>

        {/* Right Content: Policy Table */}
        <div style={{ width: '80%', display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} color="#71717a" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                placeholder={`Search ${activeCategory}...`} 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: '10px 14px 10px 38px', color: '#fff', fontSize: 13, outline: 'none' }}
              />
            </div>
            <button style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', color: '#fff', padding: '10px 14px', borderRadius: 8, cursor: 'pointer' }}><Filter size={16} /></button>
          </div>

          {/* Table Area */}
          <div className="no-scrollbar" style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflowY: 'auto', flex: 1 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>POLICY DOCUMENT</th>
                  <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>STATUS</th>
                  <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>OWNER</th>
                  <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>ACKNOWLEDGMENT</th>
                  <th style={{ padding: '16px 24px', color: '#71717a', fontSize: 12, fontWeight: 500 }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredPolicies.map((policy) => (
                  <tr key={policy.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ color: '#fff', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{policy.title}</div>
                      <div style={{ color: '#71717a', fontSize: 12 }}>{policy.id} • {policy.version}</div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      {getStatusBadge(policy.status)}
                      {policy.status === 'Needs Review' && (
                        <div style={{ color: '#ef4444', fontSize: 11, marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <AlertTriangle size={10} /> Overdue
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '16px 24px', color: '#e4e4e7', fontSize: 13 }}>{policy.owner}</td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ width: `${policy.ackRate}%`, height: '100%', background: policy.ackRate >= 90 ? '#10b981' : policy.ackRate >= 50 ? '#f59e0b' : '#3f3f46', borderRadius: 3 }} />
                        </div>
                        <div style={{ color: '#fff', fontSize: 12, fontWeight: 500, width: '32px' }}>{policy.ackRate}%</div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => window.dispatchEvent(new CustomEvent('show-toast', { detail: `Downloaded: ${policy.title} (PDF)` }))} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', padding: 8, borderRadius: 6, cursor: 'pointer' }} title="Download Policy"><Download size={14} /></button>
                        <button onClick={() => window.dispatchEvent(new CustomEvent('show-toast', { detail: `Review session opened for: ${policy.title}` }))} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Review</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredPolicies.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#71717a' }}>No policies found in this category.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Policies;
