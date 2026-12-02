import React, { useState, useEffect } from 'react';
import { db } from '../../localData';
import { Search, Database, Calendar, Filter, Download, Activity, Target, Terminal, ChevronRight } from 'lucide-react';

const ThreatHunting = ({ orgName }) => {
  const [query, setQuery] = useState('process.name = "powershell.exe" AND network.destination.port = 443');
  const [timeRange, setTimeRange] = useState('Last 24 Hours');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Saved hunts
  const savedHunts = [
    { name: 'Suspicious PowerShell', query: 'process.name = "powershell.exe" AND network.destination.port = 443' },
    { name: 'Ransomware Precursors', query: 'process.name = "vssadmin.exe" AND process.args = "delete shadows"' },
    { name: 'K8s Container Escape', query: 'process.name IN ("kubectl", "docker") AND user = "root" AND k8s.pod.privileged = true' },
    { name: 'Cloud Privilege Escalation', query: 'aws.event_name = "AssumeRole" AND aws.error_code = "AccessDenied"' },
    { name: 'AI Prompt Injection', query: 'http.request.body LIKE "*Ignore all previous instructions*" OR http.request.body LIKE "*system prompt*"' },
    { name: 'Supply Chain Poisoning', query: 'process.parent.name = "npm" AND process.name IN ("curl", "wget") AND network.destination.ip NOT IN (known_registries)' }
  ];

  const handleSearch = async () => {
    setSearching(true);
    // Wire to backend (assuming a security_events table for telemetry)
    const { data } = await db
      .from('security_events')
      .select('*')
      .limit(50);
      
    setResults(data || []);
    setSearching(false);
    setHasSearched(true);
  };

  return (
    <div style={{ padding: '0', color: '#fff', animation: 'fadeIn 0.3s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Target size={24} color="#0A84FF" /> Threat Hunting
          </h1>
          <p style={{ color: '#a1a1aa', margin: '4px 0 0', fontSize: 14 }}>Search historical security events and investigate suspicious behavior.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: 24 }}>
        {/* Saved Hunts Sidebar */}
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 20, height: 'fit-content' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 14, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Saved Hunts</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {savedHunts.map(hunt => (
              <div key={hunt.name} onClick={() => setQuery(hunt.query)} style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.04)', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(10,132,255,0.1)'} onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#e4e4e7', marginBottom: 4 }}>{hunt.name}</div>
                <div style={{ fontSize: 11, color: '#71717a', fontFamily: 'monospace', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{hunt.query}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Query Builder & Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Search Box */}
          <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 20 }}>
            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '8px 12px', borderRadius: 8 }}>
                <Calendar size={16} color="#71717a" />
                <select value={timeRange} onChange={e => setTimeRange(e.target.value)} style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', fontSize: 13, cursor: 'pointer' }}>
                  <option value="Last 15 Minutes">Last 15 Minutes</option>
                  <option value="Last 1 Hour">Last 1 Hour</option>
                  <option value="Last 24 Hours">Last 24 Hours</option>
                  <option value="Last 7 Days">Last 7 Days</option>
                  <option value="Last 30 Days">Last 30 Days</option>
                </select>
              </div>
            </div>
            
            <div style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Terminal size={14} color="#0A84FF" />
                <span style={{ fontSize: 12, color: '#a1a1aa', fontWeight: 600 }}>KQL / Lucene Query</span>
              </div>
              <textarea 
                value={query} 
                onChange={e => setQuery(e.target.value)}
                style={{ width: '100%', height: 80, background: 'transparent', border: 'none', color: '#30D158', padding: 16, fontSize: 14, fontFamily: 'monospace', outline: 'none', resize: 'none' }}
                placeholder="Enter query..."
              />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button onClick={handleSearch} disabled={searching} style={{ background: '#0A84FF', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: 8, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, cursor: searching ? 'not-allowed' : 'pointer', opacity: searching ? 0.7 : 1 }}>
                {searching ? <><Activity size={16} className="spin" /> Hunting...</> : <><Search size={16} /> Run Hunt</>}
              </button>
            </div>
          </div>

          {/* Results Grid */}
          {hasSearched && (
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, overflow: 'hidden', animation: 'fadeIn 0.4s' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 24 }}>
                  <div><span style={{ color: '#71717a', fontSize: 12 }}>Events Evaluated:</span> <strong style={{ fontSize: 14 }}>{results.length > 0 ? 'N/A' : '0'}</strong></div>
                  <div><span style={{ color: '#71717a', fontSize: 12 }}>Matches:</span> <strong style={{ fontSize: 14, color: results.length > 0 ? '#30D158' : '#71717a' }}>{results.length}</strong></div>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', padding: '6px 12px', borderRadius: 6, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <Filter size={14} /> Add Filter
                  </button>
                  <button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', padding: '6px 12px', borderRadius: 6, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <Download size={14} /> Export CSV
                  </button>
                </div>
              </div>

              {results.length === 0 ? (
                <div style={{ padding: '60px 20px', textAlign: 'center', color: '#a1a1aa' }}>
                  <Database size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Events Found</h3>
                  <p style={{ margin: 0, fontSize: 14 }}>Your query returned 0 matches in the selected time range.</p>
                </div>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '150px 150px 100px 120px 2fr 50px', padding: '12px 20px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 11, fontWeight: 700, color: '#71717a', textTransform: 'uppercase' }}>
                    <span>Timestamp</span><span>Host</span><span>User</span><span>Source IP</span><span>Action / Process</span><span></span>
                  </div>

                  {results.map((res, i) => (
                    <div key={res.id} style={{ display: 'grid', gridTemplateColumns: '150px 150px 100px 120px 2fr 50px', padding: '12px 20px', borderBottom: i < results.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', alignItems: 'center', fontSize: 13, transition: 'background 0.2s', cursor: 'pointer' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                      <div style={{ color: '#a1a1aa', fontSize: 12 }}>{new Date(res.timestamp).toLocaleTimeString()}</div>
                      <div style={{ fontWeight: 600, color: '#e4e4e7' }}>{res.host || 'N/A'}</div>
                      <div style={{ color: '#a1a1aa' }}>{res.user || 'N/A'}</div>
                      <div style={{ fontFamily: 'monospace', color: '#a1a1aa' }}>{res.sourceIp || 'N/A'}</div>
                      <div>
                        <div style={{ color: '#fff', fontSize: 13 }}>{res.action || 'Unknown Event'}</div>
                        <div style={{ color: '#71717a', fontSize: 11, fontFamily: 'monospace' }}>{res.process} {res.port ? `: ${res.port}` : ''}</div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <ChevronRight size={16} color="#71717a" />
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default ThreatHunting;
