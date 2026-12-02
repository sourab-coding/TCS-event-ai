import React, { useState, useEffect, useRef } from 'react';
import { Activity, Key, Globe, ShieldAlert, CheckCircle2, XCircle, Zap, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import gsap from 'gsap';
import { db } from '../../localData';

const EVENT_ICONS = {
  KEY_CREATED: { icon: Key, color: '#30D158', bg: 'rgba(48, 209, 88, 0.1)' },
  KEY_REVOKED: { icon: ShieldAlert, color: '#FF453A', bg: 'rgba(255, 69, 58, 0.1)' },
  API_CALL: { icon: Zap, color: '#0A84FF', bg: 'rgba(10, 132, 255, 0.1)' },
  WEBHOOK_DELIVERY: { icon: Globe, color: '#FF9F0A', bg: 'rgba(255, 159, 10, 0.1)' },
  WEBHOOK_CREATED: { icon: Globe, color: '#30D158', bg: 'rgba(48, 209, 88, 0.1)' }
};

const ActivityLog = ({ orgName }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  
  // Expansion State
  const [expandedLogId, setExpandedLogId] = useState(null);
  
  const containerRef = useRef(null);

  useEffect(() => {
    fetchLogs();

    // Real-time subscription
    const timer = setInterval(fetchLogs, 3000);
    return () => clearInterval(timer);
  }, [orgName]);

  useEffect(() => {
    if (!loading && containerRef.current) {
      gsap.fromTo(containerRef.current.querySelectorAll('.stagger-item'),
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.04, ease: 'power3.out' }
      );
    }
  }, [loading, filterType]);

  const fetchLogs = async () => {
    try {
      const { data, error } = await db
        .from('integration_logs')
        .select('*')
        .eq('org_name', orgName)
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      setLogs(data || []);
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (code) => {
    if (!code) return '#98989D';
    if (code >= 200 && code < 300) return '#30D158';
    if (code >= 400 && code < 500) return '#FF9F0A';
    return '#FF453A';
  };

  const formatTime = (ts) => {
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const formatFullDate = (ts) => {
    return new Date(ts).toISOString();
  };

  // Filter logs based on search and type
  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.details?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.source?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          log.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'ALL' || log.event_type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40 }}>
      {/* Header */}
      <div className="stagger-item">
        <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Activity Log</h1>
        <p style={{ color: '#98989D', fontSize: 15 }}>Immutable audit trail of all integration events. Updates in real-time.</p>
      </div>

      {/* Stats Bar */}
      <div className="stagger-item" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          { label: 'Total Events', value: logs.length, color: '#0A84FF' },
          { label: 'API Calls', value: logs.filter(l => l.event_type === 'API_CALL').length, color: '#30D158' },
          { label: 'Webhooks Fired', value: logs.filter(l => l.event_type === 'WEBHOOK_DELIVERY').length, color: '#FF9F0A' },
          { label: 'Key Operations', value: logs.filter(l => l.event_type === 'KEY_CREATED' || l.event_type === 'KEY_REVOKED').length, color: '#FF453A' }
        ].map((stat) => (
          <div key={stat.label} style={{
            background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: '20px 24px'
          }}>
            <div style={{ color: '#98989D', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 8 }}>{stat.label}</div>
            <div style={{ color: stat.color, fontSize: 28, fontWeight: 700, fontFamily: '"SF Mono", monospace' }}>{stat.value}</div>
          </div>
        ))}
      </div>
      
      {/* Search and Filter Controls */}
      <div className="stagger-item" style={{ display: 'flex', gap: 16 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={16} color="#98989D" style={{ position: 'absolute', left: 16, top: 14 }} />
          <input 
            type="text" 
            placeholder="Search logs by ID, source, or details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ 
              width: '100%', background: 'rgba(28, 28, 30, 0.5)', border: '1px solid rgba(255, 255, 255, 0.04)', 
              borderRadius: 12, padding: '12px 16px 12px 42px', color: '#fff', fontSize: 14, outline: 'none'
            }}
          />
        </div>
        <div style={{ position: 'relative' }}>
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{ 
              appearance: 'none', background: 'rgba(28, 28, 30, 0.5)', border: '1px solid rgba(255, 255, 255, 0.04)', 
              borderRadius: 12, padding: '12px 40px 12px 16px', color: '#fff', fontSize: 14, outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="ALL">All Events</option>
            <option value="API_CALL">API Calls</option>
            <option value="WEBHOOK_DELIVERY">Webhook Deliveries</option>
            <option value="KEY_CREATED">Key Created</option>
            <option value="KEY_REVOKED">Key Revoked</option>
          </select>
          <Filter size={14} color="#98989D" style={{ position: 'absolute', right: 14, top: 15, pointerEvents: 'none' }} />
        </div>
      </div>

      {/* Log Feed */}
      <div className="stagger-item" style={{
        background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          fontSize: 13, fontWeight: 600, color: '#98989D', textTransform: 'uppercase'
        }}>
          <div style={{ width: 40 }}></div>
          <div style={{ width: 160 }}>Event</div>
          <div style={{ flex: 2 }}>Details</div>
          <div style={{ width: 140 }}>Source</div>
          <div style={{ width: 80 }}>Status</div>
          <div style={{ width: 120, textAlign: 'right' }}>Time</div>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#98989D' }}>Loading audit trail...</div>
        ) : filteredLogs.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(152, 152, 157, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Activity size={32} color="#98989D" />
            </div>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No Logs Found</h3>
            <p style={{ color: '#98989D', fontSize: 14 }}>Try adjusting your search filters or generate new events.</p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const evtConfig = EVENT_ICONS[log.event_type] || { icon: Activity, color: '#98989D', bg: 'rgba(152,152,157,0.1)' };
            const IconComp = evtConfig.icon;
            const isExpanded = expandedLogId === log.id;
            
            return (
              <React.Fragment key={log.id}>
                {/* Main Row */}
                <div 
                  onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                  style={{
                    display: 'flex', padding: '14px 24px', borderBottom: isExpanded ? 'none' : '1px solid rgba(255,255,255,0.03)',
                    alignItems: 'center', transition: 'background 0.2s', cursor: 'pointer',
                    background: isExpanded ? 'rgba(255,255,255,0.02)' : 'transparent'
                  }}
                  onMouseOver={(e) => { if(!isExpanded) e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}
                  onMouseOut={(e) => { if(!isExpanded) e.currentTarget.style.background = 'transparent' }}
                >
                  <div style={{ width: 40, display: 'flex', alignItems: 'center', color: '#98989D' }}>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                  <div style={{ width: 160, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: evtConfig.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <IconComp size={14} color={evtConfig.color} />
                    </div>
                    <span style={{ color: evtConfig.color, fontSize: 12, fontWeight: 600 }}>{log.event_type.replace('_', ' ')}</span>
                  </div>
                  <div style={{ flex: 2, color: '#D1D1D6', fontSize: 13, paddingRight: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {log.details}
                  </div>
                  <div style={{ width: 140, color: '#98989D', fontSize: 13, fontFamily: '"SF Mono", monospace' }}>
                    {log.source || '—'}
                  </div>
                  <div style={{ width: 80 }}>
                    <span style={{
                      color: getStatusColor(log.status_code), fontSize: 12, fontWeight: 700,
                      fontFamily: '"SF Mono", monospace', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: 4
                    }}>
                      {log.status_code || '—'}
                    </span>
                  </div>
                  <div style={{ width: 120, textAlign: 'right', color: '#98989D', fontSize: 12 }}>
                    {formatTime(log.created_at)}
                  </div>
                </div>
                
                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div style={{
                    padding: '0 24px 24px 64px', borderBottom: '1px solid rgba(255,255,255,0.03)',
                    background: 'rgba(255,255,255,0.02)', animation: 'slideUpFade 0.2s ease both'
                  }}>
                    <div style={{
                      background: '#09090b', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 20
                    }}>
                      <h4 style={{ color: '#fff', fontSize: 14, margin: '0 0 16px 0', fontWeight: 600 }}>Event Payload Details</h4>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '12px 24px', fontSize: 13 }}>
                        <div style={{ color: '#98989D' }}>Event ID</div>
                        <code style={{ color: '#D1D1D6', fontFamily: '"SF Mono", monospace' }}>{log.id}</code>
                        
                        <div style={{ color: '#98989D' }}>Timestamp (UTC)</div>
                        <code style={{ color: '#D1D1D6', fontFamily: '"SF Mono", monospace' }}>{formatFullDate(log.created_at)}</code>
                        
                        <div style={{ color: '#98989D' }}>Source IP / Agent</div>
                        <code style={{ color: '#D1D1D6', fontFamily: '"SF Mono", monospace' }}>{log.source || 'Unknown Source'}</code>
                        
                        <div style={{ color: '#98989D' }}>API Key ID</div>
                        <code style={{ color: '#0A84FF', fontFamily: '"SF Mono", monospace' }}>{log.api_key_id || 'N/A'}</code>
                        
                        <div style={{ color: '#98989D' }}>HTTP Status</div>
                        <div>
                          <span style={{ color: getStatusColor(log.status_code), fontWeight: 700, fontFamily: '"SF Mono", monospace' }}>
                            {log.status_code || 'N/A'}
                          </span>
                        </div>
                      </div>
                      
                      <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <div style={{ color: '#98989D', fontSize: 13, marginBottom: 8 }}>Raw Message</div>
                        <pre style={{
                          margin: 0, padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 8,
                          color: '#30D158', fontSize: 12, fontFamily: '"SF Mono", monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all'
                        }}>
{log.details}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ActivityLog;
