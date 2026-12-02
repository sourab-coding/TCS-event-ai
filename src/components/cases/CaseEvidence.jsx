import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Terminal, Database, Plus, Hash, Globe, FileText, Download, Fingerprint, Activity, Clock, ShieldCheck, Tag } from 'lucide-react';

const CaseEvidence = ({ caseId }) => {
  const [evidence, setEvidence] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    evidence_type: 'IP Address',
    content: '',
    hash: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchEvidence();
  }, [caseId]);

  const fetchEvidence = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`http://localhost:8011/api/cases/${caseId}/evidence`);
      if (res.ok) {
        setEvidence(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleAddEvidence = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const res = await apiFetch(`http://localhost:8011/api/cases/${caseId}/evidence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          collected_by: 'SOC Analyst'
        })
      });
      
      if (res.ok) {
        setFormData({ evidence_type: 'IP Address', content: '', hash: '' });
        setShowAddModal(false);
        fetchEvidence();
      }
    } catch (e) {
      console.error(e);
    }
    setIsSubmitting(false);
  };

  const getEvidenceIcon = (type) => {
    switch (type) {
      case 'IP Address': return <Globe size={16} color="#0A84FF" />;
      case 'File Hash': return <Hash size={16} color="#FF9F0A" />;
      case 'Log Snippet': return <Terminal size={16} color="#30D158" />;
      case 'Identity Artifact': return <Fingerprint size={16} color="#BF5AF2" />;
      default: return <FileText size={16} color="#a1a1aa" />;
    }
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18, color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Database size={20} color="#0A84FF" />
            Evidence Locker
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#71717a' }}>Secure vault for case artifacts, indicators of compromise, and logs.</p>
        </div>
        
        <button 
          onClick={() => setShowAddModal(true)}
          style={{ background: '#0A84FF', border: 'none', color: '#fff', padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'all 0.2s' }}
        >
          <Plus size={16} /> Collect Artifact
        </button>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading artifacts...</div>
      ) : evidence.length === 0 ? (
        <div style={{ padding: 60, textAlign: 'center', background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12 }}>
          <Fingerprint size={48} color="#3f3f46" style={{ marginBottom: 16 }} />
          <h3 style={{ margin: '0 0 8px 0', color: '#e4e4e7', fontSize: 16 }}>Locker is empty</h3>
          <p style={{ margin: 0, color: '#71717a', fontSize: 14 }}>No evidence artifacts have been collected for this case yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {evidence.map(item => (
            <div key={item.id} style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {getEvidenceIcon(item.evidence_type)}
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#e4e4e7' }}>{item.evidence_type}</span>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button style={{ background: 'transparent', border: 'none', color: '#71717a', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Download Raw Data"><Download size={14} /></button>
                </div>
              </div>
              
              <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontFamily: '"SF Mono", monospace', fontSize: 13, color: '#30D158', wordBreak: 'break-all', background: 'rgba(0,0,0,0.3)', padding: 12, borderRadius: 8, marginBottom: 12, flex: 1 }}>
                  {item.content}
                </div>
                
                {item.hash && (
                  <div style={{ fontSize: 11, color: '#a1a1aa', marginBottom: 16, display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                    <Tag size={12} style={{ marginTop: 2 }}/>
                    <div style={{ wordBreak: 'break-all' }}>SHA256: {item.hash}</div>
                  </div>
                )}
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 12, marginTop: 'auto' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#71717a' }}>
                    <ShieldCheck size={12} /> {item.collected_by}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#71717a' }}>
                    <Clock size={12} /> {new Date(item.collected_at).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, animation: 'fadeIn 0.2s ease' }}>
          <div style={{ width: 440, background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, overflow: 'hidden', boxShadow: '0 24px 48px rgba(0,0,0,0.5)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 16, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}><Plus size={18} color="#0A84FF"/> Append Evidence</h3>
            </div>
            
            <form onSubmit={handleAddEvidence} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#a1a1aa', textTransform: 'uppercase' }}>Artifact Type</label>
                <select 
                  value={formData.evidence_type}
                  onChange={e => setFormData({...formData, evidence_type: e.target.value})}
                  style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: 12, borderRadius: 8, outline: 'none' }}
                >
                  <option value="IP Address">IP Address</option>
                  <option value="File Hash">File Hash (MD5/SHA)</option>
                  <option value="Domain">Domain / URL</option>
                  <option value="Log Snippet">Log Snippet</option>
                  <option value="Identity Artifact">Identity Artifact</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#a1a1aa', textTransform: 'uppercase' }}>Indicator / Content</label>
                <textarea 
                  value={formData.content}
                  onChange={e => setFormData({...formData, content: e.target.value})}
                  required
                  rows={3}
                  placeholder="e.g. 192.168.1.100 or log payload..."
                  style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: 12, borderRadius: 8, outline: 'none', resize: 'vertical', fontFamily: '"SF Mono", monospace' }}
                />
              </div>

              {formData.evidence_type === 'File Hash' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#a1a1aa', textTransform: 'uppercase' }}>Computed Hash (Optional)</label>
                  <input 
                    value={formData.hash}
                    onChange={e => setFormData({...formData, hash: e.target.value})}
                    type="text"
                    style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: 12, borderRadius: 8, outline: 'none', fontFamily: '"SF Mono", monospace' }}
                  />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ background: 'transparent', border: 'none', color: '#a1a1aa', padding: '10px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button type="submit" disabled={isSubmitting} style={{ background: '#0A84FF', border: 'none', color: '#fff', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
                  {isSubmitting ? 'Saving...' : 'Add to Locker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseEvidence;
