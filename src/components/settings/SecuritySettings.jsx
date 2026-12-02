import React, { useState, useEffect, useRef } from 'react';
import { Shield, Save, CheckCircle2, RefreshCw, Lock, AlertTriangle, Clock } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const Toggle = ({ checked, onChange, label, desc }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
    <div>
      <div style={{ color: '#e4e4e7', fontSize: 14, fontWeight: 500 }}>{label}</div>
      {desc && <div style={{ color: '#52525b', fontSize: 12, marginTop: 2 }}>{desc}</div>}
    </div>
    <div onClick={() => onChange(!checked)} style={{ width: 44, height: 24, borderRadius: 12, cursor: 'pointer', background: checked ? '#0A84FF' : '#27272a', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: 3, left: checked ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
    </div>
  </div>
);

const inputStyle = { background: '#09090b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box' };

const SESSION_OPTIONS = [15, 30, 60, 240, 480];

const SecuritySettings = ({ orgName }) => {
  const ref = useRef(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ mfa_enforced: false, session_timeout_mins: 60, ip_allowlist: '', sso_provider_url: '', sso_entity_id: '', pwd_min_length: 12, pwd_require_symbols: true, pwd_expiration_days: 90 });

  useEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    const fetch = async () => {
      const { data } = await db.from('workspace_settings').select('mfa_enforced,session_timeout_mins,ip_allowlist,sso_provider_url,sso_entity_id,pwd_min_length,pwd_require_symbols,pwd_expiration_days').eq('org_name', orgName).single();
      if (data) setForm(f => ({ ...f, ...data }));
    };
    fetch();
  }, [orgName]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    await db.from('workspace_settings').upsert({ org_name: orgName, ...form, updated_at: new Date().toISOString() }, { onConflict: 'org_name' });
    await db.from('settings_audit_log').insert({ org_name: orgName, actor: 'Current User', action: 'UPDATED', target: 'workspace_settings.security', ip: 'N/A' });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div ref={ref} style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 800 }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <Shield size={22} color="#0A84FF" />
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>Security & Authentication</h1>
        </div>
        <p style={{ color: '#52525b', fontSize: 14, margin: 0 }}>Harden platform access with MFA enforcement, IP controls, and SSO configuration.</p>
      </div>

      {/* MFA & Session */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4 }}>Access Controls</div>
        <div style={{ color: '#52525b', fontSize: 13, marginBottom: 16 }}>Manage authentication requirements for all workspace members.</div>
        <Toggle checked={!!form.mfa_enforced} onChange={v => set('mfa_enforced', v)} label="Enforce MFA for all members" desc="Any user without MFA enrolled will be blocked from signing in." />
        <div style={{ paddingTop: 16 }}>
          <div style={{ color: '#a1a1aa', fontSize: 13, fontWeight: 500, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={14} /> Session Timeout</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {SESSION_OPTIONS.map(mins => (
              <button key={mins} onClick={() => set('session_timeout_mins', mins)} style={{ flex: 1, padding: '10px 0', borderRadius: 8, border: `1px solid ${form.session_timeout_mins === mins ? '#0A84FF' : 'rgba(255,255,255,0.08)'}`, background: form.session_timeout_mins === mins ? 'rgba(10,132,255,0.12)' : '#09090b', color: form.session_timeout_mins === mins ? '#0A84FF' : '#71717a', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>
                {mins >= 60 ? `${mins / 60}h` : `${mins}m`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Password Policy */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4 }}>Password Policy</div>
        <div style={{ color: '#52525b', fontSize: 13, marginBottom: 16 }}>Enforce strict password requirements for local accounts.</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ color: '#a1a1aa', fontSize: 13 }}>Minimum Length</label>
            <input type="number" style={inputStyle} value={form.pwd_min_length || 12} onChange={e => set('pwd_min_length', e.target.value)} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ color: '#a1a1aa', fontSize: 13 }}>Password Expiration (Days)</label>
            <input type="number" style={inputStyle} value={form.pwd_expiration_days || 90} onChange={e => set('pwd_expiration_days', e.target.value)} />
          </div>
        </div>
        <Toggle checked={!!form.pwd_require_symbols} onChange={v => set('pwd_require_symbols', v)} label="Require Symbols & Numbers" desc="Passwords must contain at least one special character and number." />
      </div>

      {/* IP Allowlist */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}><Lock size={16} /> IP Allowlisting</div>
        <div style={{ color: '#52525b', fontSize: 13, marginBottom: 16 }}>Restrict platform access to specific IP ranges. Leave blank to allow all IPs.</div>
        <textarea
          value={form.ip_allowlist || ''}
          onChange={e => set('ip_allowlist', e.target.value)}
          placeholder={'103.21.44.0/24\n10.0.0.0/8\n192.168.1.100'}
          style={{ ...inputStyle, minHeight: 100, resize: 'vertical', fontFamily: 'monospace', fontSize: 13, lineHeight: 1.6 }}
        />
        <div style={{ color: '#52525b', fontSize: 12, marginTop: 8 }}>Enter one CIDR range or IP per line. Changes take effect immediately upon save.</div>
      </div>

      {/* SSO */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4 }}>Single Sign-On (SSO)</div>
        <div style={{ color: '#52525b', fontSize: 13, marginBottom: 16 }}>Configure SAML 2.0 or OIDC federation with your identity provider.</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ color: '#a1a1aa', fontSize: 13 }}>Provider URL / OIDC Issuer</label>
            <input style={inputStyle} placeholder="https://accounts.google.com" value={form.sso_provider_url || ''} onChange={e => set('sso_provider_url', e.target.value)} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ color: '#a1a1aa', fontSize: 13 }}>Entity ID / Client ID</label>
            <input style={inputStyle} placeholder="fyrewall-prod" value={form.sso_entity_id || ''} onChange={e => set('sso_entity_id', e.target.value)} />
          </div>
        </div>
        <div style={{ marginTop: 16, background: 'rgba(10,132,255,0.07)', border: '1px solid rgba(10,132,255,0.2)', borderRadius: 8, padding: 12, color: '#0A84FF', fontSize: 12 }}>
          💡 After configuring SSO, contact support@fyrewall.io to activate it for your workspace.
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
        <button onClick={handleSave} disabled={saving} style={{ background: saved ? '#10b981' : '#0A84FF', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.3s' }}>
          {saved ? <><CheckCircle2 size={16} /> Saved!</> : saving ? <><RefreshCw size={16} className="spin" /> Saving...</> : <><Save size={16} /> Save Changes</>}
        </button>
      </div>
      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default SecuritySettings;
