import React, { useState, useEffect } from 'react';
import { db } from '../../localData';
import { Globe, Database, ShieldAlert, CheckCircle2, XCircle, Search, Filter, Plus, Activity, ExternalLink } from 'lucide-react';

const ThreatIntel = ({ orgName }) => {
  const [indicators, setIndicators] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Hardcoded for UI demo as requested by user's "What you think" example showing connected vs not configured
  const sources = [
    { name: 'VirusTotal', status: 'Connected', icon: <Globe size={18} />, color: '#30D158' },
    { name: 'MISP', status: 'Connected', icon: <Database size={18} />, color: '#30D158' },
    { name: 'AbuseIPDB', status: 'Not configured', icon: <ShieldAlert size={18} />, color: '#71717a' },
    { name: 'AlienVault OTX', status: 'Not configured', icon: <Activity size={18} />, color: '#71717a' }
  ];

  useEffect(() => {
    fetchIndicators();
  }, [orgName]);

  const fetchIndicators = async () => {
    setLoading(true);
    const { data } = await db
      .from('threat_indicators')
      .select('*')
      .eq('org_name', orgName)
      .order('created_at', { ascending: false });
      
    setIndicators(data || []);
    setLoading(false);
  };

  const getConfidenceColor = (conf) => {
    if (conf >= 90) return '#FF453A';
    if (conf >= 70) return '#FF9F0A';
    return '#FFD60A';
  };

  if (loading) return <div style={{ color: '#fff', padding: 40 }}>Loading Threat Intelligence...</div>;

  return (
    <div style={{ padding: '0', color: '#fff', animation: 'fadeIn 0.3s' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Globe size={24} color="#0A84FF" /> Threat Intelligence
          </h1>
          <p style={{ color: '#a1a1aa', margin: '4px 0 0', fontSize: 14 }}>Enrich alerts with external context and manage indicators of compromise.</p>
        </div>
        <button style={{ background: '#0A84FF', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 8, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <Plus size={16} /> Add IOC
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: 24 }}>
        
        {/* Sources Sidebar */}
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 20, height: 'fit-content' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 14, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Intelligence Sources</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {sources.map(s => (
              <div key={s.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ color: '#e4e4e7' }}>{s.icon}</div>
                  <span style={{ fontSize: 14, fontWeight: 600, color: s.status === 'Connected' ? '#fff' : '#71717a' }}>{s.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: s.color }}>
                  {s.status === 'Connected' ? <CheckCircle2 size={14} /> : <XCircle size={14} />} {s.status}
                </div>
              </div>
            ))}
          </div>
          <button style={{ width: '100%', marginTop: 16, background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', padding: '10px', borderRadius: 8, fontSize: 13, cursor: 'pointer' }}>
            Manage Integrations
          </button>
        </div>

        {/* IOC List */}
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '6px 12px', borderRadius: 6 }}>
                <Search size={14} color="#71717a" />
                <input type="text" placeholder="Search IP, Domain, Hash..." style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', fontSize: 13, width: 200 }} />
              </div>
              <button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', padding: '6px 12px', borderRadius: 6, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <Filter size={14} /> Filter
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '80px 2fr 1fr 100px 150px 80px', padding: '16px 20px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 12, fontWeight: 700, color: '#71717a', textTransform: 'uppercase' }}>
            <span>Type</span><span>Indicator Value</span><span>Source</span><span>Confidence</span><span>Last Seen</span><span>Action</span>
          </div>

          {indicators.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#a1a1aa' }}>
              <ShieldAlert size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
              <h3 style={{ margin: '0 0 8px', color: '#fff', fontSize: 16 }}>No Threat Indicators Found</h3>
              <p style={{ margin: 0, fontSize: 14 }}>Waiting for telemetry sync or manual IOC additions.</p>
            </div>
          ) : (
            indicators.map((ioc, i) => (
              <div key={ioc.id} style={{ display: 'grid', gridTemplateColumns: '80px 2fr 1fr 100px 150px 80px', padding: '16px 20px', borderBottom: i < indicators.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', alignItems: 'center', transition: 'background 0.2s', fontSize: 13 }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                <div>
                  <span style={{ background: 'rgba(255,255,255,0.1)', padding: '3px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 }}>{ioc.type}</span>
                </div>
                <div style={{ fontFamily: 'monospace', color: '#e4e4e7', display: 'flex', alignItems: 'center', gap: 8 }}>
                  {ioc.value} {ioc.type !== 'IP' && ioc.type !== 'SHA256' ? <ExternalLink size={12} color="#71717a" style={{cursor: 'pointer'}}/> : null}
                </div>
                <div style={{ color: '#a1a1aa' }}>{ioc.source}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: '100%', height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                      <div style={{ width: `${ioc.confidence}%`, height: '100%', background: getConfidenceColor(ioc.confidence), borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 12, color: getConfidenceColor(ioc.confidence), fontWeight: 700 }}>{ioc.confidence}%</span>
                  </div>
                </div>
                <div style={{ color: '#a1a1aa', fontSize: 12 }}>
                  {new Date(ioc.last_seen).toLocaleDateString()}
                </div>
                <div>
                  <button style={{ background: 'transparent', border: '1px solid rgba(10,132,255,0.3)', color: '#0A84FF', padding: '4px 8px', borderRadius: 4, cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
                    View
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ThreatIntel;
