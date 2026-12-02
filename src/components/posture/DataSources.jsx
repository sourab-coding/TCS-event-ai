import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Database, Zap, AlertTriangle, CheckCircle, RefreshCw, ServerOff } from 'lucide-react';

export default function DataSources({ orgName }) {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState(null);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/sources?org_name=${encodeURIComponent(orgName)}`)
      .then(res => {
        if (!res.ok) throw new Error("API returned error");
        return res.json();
      })
      .then(data => {
        setSources(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("API error, failed to fetch data sources:", err);
        setSources([]);
        setLoading(false);
      });
  }, [orgName]);

  const handleSync = (id) => {
    setSyncingId(id);
    setTimeout(() => {
      setSources(prev => prev.map(src => 
        src.id === id ? { 
          ...src, 
          connection_status: 'HEALTHY', 
          last_ingestion: new Date().toISOString(),
          data_volume: src.data_volume + Math.floor(Math.random() * 5000)
        } : src
      ));
      setSyncingId(null);
    }, 1500);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'HEALTHY': return <CheckCircle size={16} color="#34d399" />;
      case 'DEGRADED': return <AlertTriangle size={16} color="#fbbf24" />;
      case 'DISCONNECTED': return <ServerOff size={16} color="#ef4444" />;
      default: return null;
    }
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Data Sources</h1>
        <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Monitor the health and ingestion volume of your security telemetry pipeline.</p>
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
        
        {/* Table Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr 1fr 1fr', gap: 16, padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#71717a', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          <div>Integration Source</div>
          <div>Health Status</div>
          <div>Last Ingestion Time</div>
          <div>Data Volume</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>

        {/* Table Body */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading data sources...</div>
        ) : sources.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#a1a1aa' }}>
            <ServerOff size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Telemetry Sources Connected</h3>
            <p style={{ margin: 0, fontSize: 14 }}>Integrate your data sources to begin monitoring ingestion volume.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {sources.map((source, idx) => (
              <div key={source.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr 1fr 1fr', gap: 16, padding: '20px 24px', borderBottom: idx === sources.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)', alignItems: 'center', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ background: 'rgba(255,255,255,0.05)', padding: 8, borderRadius: 8 }}>
                    <Database size={16} color="#e4e4e7" />
                  </div>
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{source.source_name}</div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: source.connection_status === 'HEALTHY' ? '#34d399' : source.connection_status === 'DEGRADED' ? '#fbbf24' : '#ef4444' }}>
                  {getStatusIcon(source.connection_status)}
                  {source.connection_status}
                </div>
                
                <div style={{ color: '#a1a1aa', fontSize: 13, fontFamily: '"JetBrains Mono", monospace' }}>
                  {new Date(source.last_ingestion).toLocaleString()}
                </div>
                
                <div style={{ color: '#e4e4e7', fontSize: 13, fontWeight: 600 }}>
                  {source.data_volume.toLocaleString()} <span style={{ color: '#71717a', fontSize: 11, fontWeight: 500 }}>events</span>
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  <button 
                    onClick={() => handleSync(source.id)} 
                    disabled={syncingId === source.id}
                    style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: syncingId === source.id ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, transition: 'all 0.2s' }}
                    onMouseOver={e=>{if(syncingId!==source.id) e.currentTarget.style.background='rgba(59, 130, 246, 0.2)'}} 
                    onMouseOut={e=>{if(syncingId!==source.id) e.currentTarget.style.background='rgba(59, 130, 246, 0.1)'}}
                  >
                    {syncingId === source.id ? (
                      <><RefreshCw size={14} className="animate-spin" /> Syncing...</>
                    ) : (
                      <><Zap size={14} /> Sync Now</>
                    )}
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
