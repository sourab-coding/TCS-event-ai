import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { ShieldCheck, Search, ShieldAlert, CheckCircle, AlertCircle, FileText } from 'lucide-react';

export default function SecurityBaselines({ orgName }) {
  const [baselines, setBaselines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/baselines?org_name=${encodeURIComponent(orgName)}`)
      .then(res => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then(fetchedData => {
        setBaselines(fetchedData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch baselines:", err);
        setBaselines([]);
        setLoading(false);
      });
  }, [orgName]);

  const getSeverityStyle = (sev) => {
    switch (sev) {
      case 'CRITICAL': return { color: '#ef4444' };
      case 'HIGH': return { color: '#f97316' };
      case 'MEDIUM': return { color: '#fbbf24' };
      default: return { color: '#a1a1aa' };
    }
  };

  const handleExportAudit = () => {
    let csvContent = "data:text/csv;charset=utf-8,Rule,Expected,Severity,Compliance\n";
    filteredBaselines.forEach(row => {
      // Escape quotes and commas in CSV
      const escapedRule = `"${row.rule_key.replace(/"/g, '""')}"`;
      csvContent += `${escapedRule},${row.expected_value},${row.severity},${row.compliance}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "baseline_audit_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredBaselines = baselines.filter(b => 
    b.rule_key.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.compliance.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Security Baselines</h1>
          <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Track asset compliance against industry standard frameworks (CIS, NIST).</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} color="#71717a" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text" 
              placeholder="Search rules..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 12px 8px 36px', borderRadius: 8, fontSize: 13, outline: 'none', width: 240 }} 
            />
          </div>
          <button onClick={handleExportAudit} style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255, 255, 255, 0.1)'} onMouseOut={e=>e.currentTarget.style.background='rgba(255, 255, 255, 0.05)'}>
            <FileText size={16} /> Export Audit
          </button>
        </div>
      </div>

      {baselines.length > 0 && (
        <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
          <div style={{ padding: '12px 24px', background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.2)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#34d399' }}>
              {Math.round((baselines.filter(b => b.compliance === 'PASS').length / baselines.length) * 100)}%
            </div>
            <div style={{ color: '#a1a1aa', fontSize: 13, fontWeight: 600, textTransform: 'uppercase' }}>Overall Compliance</div>
          </div>
        </div>
      )}

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: '4fr 1fr 1fr 1fr', gap: 16, padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#71717a', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          <div>Baseline Rule</div>
          <div>Expected State</div>
          <div>Severity</div>
          <div>Compliance</div>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading baselines...</div>
        ) : filteredBaselines.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>No baselines configured or found.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filteredBaselines.map((baseline, idx) => (
              <div key={baseline.id} style={{ display: 'grid', gridTemplateColumns: '4fr 1fr 1fr 1fr', gap: 16, padding: '20px 24px', borderBottom: idx === filteredBaselines.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)', alignItems: 'center', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                
                <div style={{ color: '#e4e4e7', fontSize: 14, fontWeight: 500 }}>
                  {baseline.rule_key}
                </div>
                
                <div style={{ color: '#a1a1aa', fontSize: 13, fontFamily: '"JetBrains Mono", monospace', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: 4, display: 'inline-block', width: 'fit-content' }}>
                  {baseline.expected_value}
                </div>
                
                <div style={{ color: getSeverityStyle(baseline.severity).color, fontSize: 13, fontWeight: 700 }}>
                  {baseline.severity}
                </div>
                
                <div>
                  {baseline.compliance === 'PASS' ? (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#34d399', fontSize: 13, fontWeight: 600 }}>
                      <CheckCircle size={16} /> PASS
                    </div>
                  ) : (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#ef4444', fontSize: 13, fontWeight: 600 }}>
                      <AlertCircle size={16} /> FAIL
                    </div>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
