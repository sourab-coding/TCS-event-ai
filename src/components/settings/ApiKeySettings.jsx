import React, { useState, useEffect, useRef } from 'react';
import { Key, Copy, Check, RefreshCw, Plus, Trash2, Eye, EyeOff, Shield } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const SCOPES = ['read-only', 'read-write', 'admin'];
const EXPIRY = ['Never', '30 days', '90 days', '1 year'];

const StatusBadge = ({ status }) => {
  const colors = { active: ['rgba(16,185,129,0.1)', '#10b981'], revoked: ['rgba(239,68,68,0.1)', '#ef4444'], expired: ['rgba(245,158,11,0.1)', '#fbbf24'] };
  const [bg, fg] = colors[status] || colors.active;
  return <span style={{ background: bg, color: fg, padding: '3px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>{status}</span>;
};

const ScopeBadge = ({ scope }) => {
  const colors = { 'read-only': '#71717a', 'read-write': '#0A84FF', 'admin': '#a855f7' };
  return <span style={{ color: colors[scope] || '#71717a', fontSize: 12, fontWeight: 600 }}>{scope}</span>;
};

const generateKey = (prefix = 'fw_live') => `${prefix}_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;

const ApiKeySettings = ({ orgName, apiKey: initialKey }) => {
  const ref = useRef(null);
  const [keys, setKeys] = useState([]);
  const [copied, setCopied] = useState(null);
  const [revealed, setRevealed] = useState({});
  const [showCreate, setShowCreate] = useState(false);
  const [rotating, setRotating] = useState(null);
  const [newKey, setNewKey] = useState({ name: '', scope: 'read-write', expires_at: 'Never' });

  useEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    fetchKeys();
  }, [orgName]);

  const fetchKeys = async () => {
    const { data } = await db.from('api_keys').select('*').eq('org_name', orgName).order('created_at', { ascending: false });
    if (data) setKeys(data);
  };

  const handleCopy = (id, value) => {
    navigator.clipboard.writeText(value);
    setCopied(id);
    setTimeout(() => setCopied(null), 2500);
  };

  const handleRotate = async (keyId) => {
    setRotating(keyId);
    const newVal = generateKey();
    await db.from('api_keys').update({ key_value: newVal, last_used: 'Just now' }).eq('id', keyId);
    await db.from('settings_audit_log').insert({ org_name: orgName, actor: 'Current User', action: 'ROTATED', target: `api_keys: ${keyId}`, ip: 'N/A' });
    await fetchKeys();
    setRotating(null);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'API key rotated successfully.' }));
  };

  const handleRevoke = async (keyId, keyName) => {
    if (!confirm(`Revoke "${keyName}"? Any services using this key will lose access immediately.`)) return;
    await db.from('api_keys').update({ status: 'revoked' }).eq('id', keyId);
    await db.from('settings_audit_log').insert({ org_name: orgName, actor: 'Current User', action: 'REVOKED', target: `api_keys: ${keyName}`, ip: 'N/A' });
    fetchKeys();
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Key "${keyName}" revoked.` }));
  };

  const handleCreate = async () => {
    if (!newKey.name.trim()) return;
    const keyVal = generateKey(newKey.scope === 'read-only' ? 'fw_ro' : 'fw_live');
    await db.from('api_keys').insert({
      org_name: orgName, name: newKey.name, key_value: keyVal,
      scope: newKey.scope, expires_at: newKey.expires_at, status: 'active', last_used: 'Never'
    });
    await db.from('settings_audit_log').insert({ org_name: orgName, actor: 'Current User', action: 'CREATED', target: `api_keys: ${newKey.name}`, ip: 'N/A' });
    setNewKey({ name: '', scope: 'read-write', expires_at: 'Never' });
    setShowCreate(false);
    fetchKeys();
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'New API key created.' }));
  };

  const maskKey = (k) => k ? k.slice(0, 10) + '••••••••••••••••' + k.slice(-4) : '—';

  const inputStyle = { background: '#09090b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box' };

  return (
    <div ref={ref} style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <Key size={22} color="#0A84FF" />
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>API & Credentials</h1>
          </div>
          <p style={{ color: '#52525b', fontSize: 14, margin: 0 }}>Manage access keys for the FyreWall API. Treat these like passwords — never expose them publicly.</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          style={{ background: '#0A84FF', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}
        >
          <Plus size={16} /> Create New Key
        </button>
      </div>

      {/* Create Key Form */}
      {showCreate && (
        <div style={{ background: '#111113', border: '1px solid rgba(10,132,255,0.3)', borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 20 }}>Create New API Key</div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 16, alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ color: '#a1a1aa', fontSize: 13 }}>Key Name</label>
              <input style={inputStyle} placeholder="e.g., SIEM Integration Key" value={newKey.name} onChange={e => setNewKey(k => ({ ...k, name: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ color: '#a1a1aa', fontSize: 13 }}>Scope</label>
              <select style={{ ...inputStyle, cursor: 'pointer' }} value={newKey.scope} onChange={e => setNewKey(k => ({ ...k, scope: e.target.value }))}>
                {SCOPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ color: '#a1a1aa', fontSize: 13 }}>Expiry</label>
              <select style={{ ...inputStyle, cursor: 'pointer' }} value={newKey.expires_at} onChange={e => setNewKey(k => ({ ...k, expires_at: e.target.value }))}>
                {EXPIRY.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <button onClick={handleCreate} style={{ background: '#10b981', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', height: 42 }}>
              Generate
            </button>
          </div>
        </div>
      )}

      {/* Keys Table */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: '#fff', fontSize: 15, fontWeight: 600 }}>Active Keys</div>
          <div style={{ color: '#52525b', fontSize: 13 }}>{keys.filter(k => k.status === 'active').length} active / {keys.length} total</div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {['NAME', 'KEY', 'SCOPE', 'EXPIRES', 'LAST USED', 'STATUS', 'ACTIONS'].map(h => (
                <th key={h} style={{ padding: '12px 20px', color: '#52525b', fontSize: 11, fontWeight: 600, textAlign: 'left', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keys.map(key => (
              <tr key={key.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', opacity: key.status === 'revoked' ? 0.5 : 1 }}>
                <td style={{ padding: '14px 20px', color: '#e4e4e7', fontSize: 14, fontWeight: 500 }}>{key.name}</td>
                <td style={{ padding: '14px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <code style={{ color: '#a1a1aa', fontSize: 12, fontFamily: 'monospace', background: 'rgba(255,255,255,0.04)', padding: '4px 8px', borderRadius: 4 }}>
                      {revealed[key.id] ? key.key_value : maskKey(key.key_value)}
                    </code>
                    <button onClick={() => setRevealed(r => ({ ...r, [key.id]: !r[key.id] }))} style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer', padding: 2 }}>
                      {revealed[key.id] ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    <button onClick={() => handleCopy(key.id, key.key_value)} style={{ background: 'none', border: 'none', color: copied === key.id ? '#10b981' : '#71717a', cursor: 'pointer', padding: 2 }}>
                      {copied === key.id ? <Check size={13} /> : <Copy size={13} />}
                    </button>
                  </div>
                </td>
                <td style={{ padding: '14px 20px' }}><ScopeBadge scope={key.scope} /></td>
                <td style={{ padding: '14px 20px', color: '#71717a', fontSize: 13 }}>{key.expires_at}</td>
                <td style={{ padding: '14px 20px', color: '#71717a', fontSize: 13 }}>{key.last_used}</td>
                <td style={{ padding: '14px 20px' }}><StatusBadge status={key.status} /></td>
                <td style={{ padding: '14px 20px' }}>
                  {key.status === 'active' && (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => handleRotate(key.id)} disabled={rotating === key.id} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#a1a1aa', padding: '6px 10px', borderRadius: 6, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <RefreshCw size={12} className={rotating === key.id ? 'spin' : ''} /> Rotate
                      </button>
                      <button onClick={() => handleRevoke(key.id, key.name)} style={{ background: 'rgba(239,68,68,0.1)', border: 'none', color: '#ef4444', padding: '6px 10px', borderRadius: 6, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Trash2 size={12} /> Revoke
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ background: 'rgba(168,85,247,0.07)', border: '1px solid rgba(168,85,247,0.2)', borderRadius: 12, padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
        <Shield size={18} color="#a855f7" />
        <div style={{ color: '#a1a1aa', fontSize: 13, lineHeight: 1.5 }}>
          <strong style={{ color: '#e4e4e7' }}>Security Reminder:</strong> Store API keys in environment variables, never in source code. Rotate keys every 90 days and revoke any that may have been exposed.
        </div>
      </div>
      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default ApiKeySettings;
