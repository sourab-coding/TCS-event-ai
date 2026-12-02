import React, { useState, useEffect, useRef } from 'react';
import { FileText, Search, Download, Filter, RefreshCw } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const ACTION_COLORS = {
  UPDATED: ['rgba(10,132,255,0.1)', '#0A84FF'],
  CREATED: ['rgba(16,185,129,0.1)', '#10b981'],
  DELETED: ['rgba(239,68,68,0.1)', '#ef4444'],
  REVOKED: ['rgba(239,68,68,0.1)', '#ef4444'],
  ROTATED: ['rgba(245,158,11,0.1)', '#fbbf24'],
  INVITED: ['rgba(168,85,247,0.1)', '#a855f7'],
  REMOVED: ['rgba(239,68,68,0.1)', '#ef4444'],
  ROLE_CHANGED: ['rgba(20,184,166,0.1)', '#14b8a6'],
  LOGIN: ['rgba(113,113,122,0.15)', '#71717a'],
};

const ActionBadge = ({ action }) => {
  const [bg, fg] = ACTION_COLORS[action] || ['rgba(113,113,122,0.15)', '#71717a'];
  return <span style={{ background: bg, color: fg, padding: '3px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>{action}</span>;
};

const AuditLogSettings = ({ orgName }) => {
  const ref = useRef(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('ALL');
  const [exporting, setExporting] = useState(false);

  const ACTIONS = ['ALL', 'UPDATED', 'CREATED', 'REVOKED', 'ROTATED', 'INVITED', 'REMOVED', 'ROLE_CHANGED', 'LOGIN'];

  useEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    fetchLogs();
  }, [orgName]);

  const fetchLogs = async () => {
    setLoading(true);
    const { data } = await db.from('settings_audit_log').select('*').eq('org_name', orgName).order('created_at', { ascending: false }).limit(100);
    if (data) setLogs(data);
    setLoading(false);
  };

  const filteredLogs = logs.filter(l => {
    const matchesAction = filterAction === 'ALL' || l.action === filterAction;
    const matchesSearch = !search || [l.actor, l.action, l.target, l.ip].join(' ').toLowerCase().includes(search.toLowerCase());
    return matchesAction && matchesSearch;
  });

  const handleExport = () => {
    setExporting(true);
    const csv = ['ID,Actor,Action,Target,IP,Timestamp', ...filteredLogs.map(l => `${l.id},"${l.actor}","${l.action}","${l.target}","${l.ip}","${l.created_at}"`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `audit_log_${orgName}_${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Audit log exported as CSV.' }));
  };

  const formatTime = (ts) => {
    if (!ts) return '—';
    try { return new Date(ts).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); }
    catch { return ts; }
  };

  return (
    <div ref={ref} style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1000 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <FileText size={22} color="#0A84FF" />
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>Audit Log</h1>
          </div>
          <p style={{ color: '#52525b', fontSize: 14, margin: 0 }}>Immutable record of all configuration changes, access events, and administrative actions.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={fetchLogs} style={{ background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.08)', padding: '9px 14px', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={handleExport} disabled={exporting} style={{ background: '#0A84FF', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={15} color="#52525b" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by actor, action, or target..."
            style={{ width: '100%', background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, padding: '10px 14px 10px 38px', color: '#fff', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
        <select value={filterAction} onChange={e => setFilterAction(e.target.value)} style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, padding: '10px 14px', color: '#fff', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
          {ACTIONS.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { label: 'Total Events', value: logs.length, color: '#fff' },
          { label: 'This Session', value: filteredLogs.length, color: '#0A84FF' },
          { label: 'Actors', value: new Set(logs.map(l => l.actor)).size, color: '#10b981' },
          { label: 'Critical Actions', value: logs.filter(l => ['REVOKED', 'REMOVED', 'DELETED'].includes(l.action)).length, color: '#ef4444' },
        ].map(s => (
          <div key={s.label} style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16 }}>
            <div style={{ color: '#52525b', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>{s.label}</div>
            <div style={{ color: s.color, fontSize: 22, fontWeight: 700 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Log Table */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {['TIMESTAMP', 'ACTOR', 'ACTION', 'TARGET', 'IP ADDRESS'].map(h => (
                <th key={h} style={{ padding: '12px 20px', color: '#52525b', fontSize: 11, fontWeight: 600, textAlign: 'left', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{ padding: 40, textAlign: 'center', color: '#52525b' }}>Loading audit events...</td></tr>
            ) : filteredLogs.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: 40, textAlign: 'center', color: '#52525b' }}>No events match your filters.</td></tr>
            ) : (
              filteredLogs.map(log => (
                <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '12px 20px', color: '#52525b', fontSize: 12, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{formatTime(log.created_at)}</td>
                  <td style={{ padding: '12px 20px', color: '#e4e4e7', fontSize: 13, fontWeight: 500 }}>{log.actor}</td>
                  <td style={{ padding: '12px 20px' }}><ActionBadge action={log.action} /></td>
                  <td style={{ padding: '12px 20px', color: '#a1a1aa', fontSize: 12, fontFamily: 'monospace', maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.target}</td>
                  <td style={{ padding: '12px 20px', color: '#52525b', fontSize: 12, fontFamily: 'monospace' }}>{log.ip}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLogSettings;
