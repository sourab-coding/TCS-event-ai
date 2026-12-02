import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Clock, Target, User, Search, Filter, Plus, ShieldAlert } from 'lucide-react';

const CaseQueue = ({ filter, orgName: propOrgName }) => {
  const orgName = propOrgName || 'FyreWall Demo';
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCases();
  }, [orgName, filter]);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`http://localhost:8011/api/cases?org_name=${encodeURIComponent(orgName)}`);
      if (res.ok) {
        let data = await res.json();
        
        // Apply frontend filters
        if (filter === 'my-cases') {
          data = data.filter(c => c.owner === 'SOC Analyst');
        } else if (filter === 'closed') {
          data = data.filter(c => ['Closed', 'Resolved', 'False Positive'].includes(c.status));
        } else {
          // Default: only show active cases
          data = data.filter(c => !['Closed', 'Resolved', 'False Positive'].includes(c.status));
        }
        
        setCases(data);
      }
    } catch (e) {
      console.error("Error fetching cases:", e);
    }
    setLoading(false);
  };


  const filteredCases = cases.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.case_number.toLowerCase().includes(search.toLowerCase())
  );

  const getSeverityColor = (sev) => {
    switch (sev) {
      case 'CRITICAL': return '#ef4444';
      case 'HIGH': return '#f97316';
      case 'MEDIUM': return '#eab308';
      case 'LOW': return '#3b82f6';
      default: return '#a1a1aa';
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, display: 'flex', alignItems: 'center', padding: '0 12px', width: 300 }}>
            <Search size={16} color="#71717a" />
            <input 
              type="text" 
              placeholder="Search cases..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: '#fff', padding: '10px', width: '100%', outline: 'none', fontSize: 14 }}
            />
          </div>
          <button style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', padding: '0 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <Filter size={14} /> Filter
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading cases...</div>
      ) : filteredCases.length === 0 ? (
        <div style={{ padding: 60, textAlign: 'center', background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12 }}>
          <ShieldAlert size={48} color="#3f3f46" style={{ marginBottom: 16 }} />
          <h3 style={{ margin: '0 0 8px 0', color: '#e4e4e7', fontSize: 18 }}>No active cases</h3>
          <p style={{ margin: 0, color: '#71717a', fontSize: 14 }}>Your SOC queue is clear. Awaiting real-time telemetry from integrated data sources.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredCases.map(c => (
            <div 
              key={c.id} 
              onClick={() => navigate(`/dashboard/cases/${c.id}`)}
              style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
              onMouseOver={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.2)'}
              onMouseOut={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.05)'}
            >
              <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                <div style={{ width: 4, height: 40, background: getSeverityColor(c.severity), borderRadius: 2 }} />
                
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#a1a1aa' }}>{c.case_number}</span>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 12, background: 'rgba(255,255,255,0.1)', color: '#e4e4e7', textTransform: 'uppercase' }}>{c.status}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#fff' }}>{c.title}</h3>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#a1a1aa' }}><Target size={14} /> Risk: {c.risk_score}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#a1a1aa' }}><AlertTriangle size={14} /> {c.mitre_technique || 'N/A'}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#a1a1aa' }}><User size={14} /> {c.owner || 'Unassigned'}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#a1a1aa' }}><Clock size={14} /> {new Date(c.created_at).toLocaleString()}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CaseQueue;
