import React, { useState, useEffect, useRef } from 'react';
import { Building2, Save, RefreshCw, CheckCircle2 } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const timezones = ['Asia/Kolkata', 'UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Frankfurt', 'Asia/Singapore', 'Australia/Sydney'];
const regions = [
  { value: 'ap-south-1', label: 'Asia Pacific — Mumbai (ap-south-1)' },
  { value: 'us-east-1', label: 'US East — N. Virginia (us-east-1)' },
  { value: 'eu-central-1', label: 'Europe — Frankfurt (eu-central-1)' },
  { value: 'ap-southeast-1', label: 'Asia Pacific — Singapore (ap-southeast-1)' },
  { value: 'us-west-2', label: 'US West — Oregon (us-west-2)' },
];
const retentionOptions = [30, 60, 90, 180, 365];

const Section = ({ title, desc, children }) => (
  <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
    <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ color: '#fff', fontSize: 15, fontWeight: 600 }}>{title}</div>
      {desc && <div style={{ color: '#52525b', fontSize: 13, marginTop: 4 }}>{desc}</div>}
    </div>
    <div style={{ padding: 24 }}>{children}</div>
  </div>
);

const Field = ({ label, hint, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <label style={{ color: '#a1a1aa', fontSize: 13, fontWeight: 500 }}>{label}</label>
    {children}
    {hint && <div style={{ color: '#52525b', fontSize: 12 }}>{hint}</div>}
  </div>
);

const inputStyle = {
  background: '#09090b', border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 8, padding: '10px 14px', color: '#fff', fontSize: 14,
  outline: 'none', width: '100%', boxSizing: 'border-box', transition: 'border-color 0.2s'
};

const WorkspaceSettings = ({ orgName, region }) => {
  const ref = useRef(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    timezone: 'Asia/Kolkata',
    region: region || 'ap-south-1',
    data_retention_days: 90,
  });


  useEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    const fetch = async () => {
      const { data } = await db.from('workspace_settings').select('*').eq('org_name', orgName).single();
      if (data) setForm(f => ({ ...f, ...data }));
      
    };
    fetch();
  }, [orgName]);

  const handleSave = async () => {
    setSaving(true);
    await db.from('workspace_settings').upsert({
      org_name: orgName, ...form, updated_at: new Date().toISOString()
    }, { onConflict: 'org_name' });
    await db.from('settings_audit_log').insert({
      org_name: orgName, actor: 'Current User', action: 'UPDATED',
      target: 'workspace_settings', ip: 'N/A'
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div ref={ref} style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 800 }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <Building2 size={22} color="#0A84FF" />
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>Workspace Settings</h1>
        </div>
        <p style={{ color: '#52525b', fontSize: 14, margin: 0 }}>Configure regional preferences and event retention.</p>
      </div>

      <Section title="Infrastructure & Region" desc="Regional preferences for this workspace.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <Field label="Primary Region" hint="Region label for this workspace.">
            <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.region || ''} onChange={e => set('region', e.target.value)}>
              {regions.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </Field>
          <Field label="Timezone" hint="Used for scheduling, calendar events, and log timestamps.">
            <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.timezone || ''} onChange={e => set('timezone', e.target.value)}>
              {timezones.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
        </div>
      </Section>

      <Section title="Data Retention Policy" desc="Control how long raw telemetry and log data is retained in the platform.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {retentionOptions.map(days => (
              <button
                key={days}
                onClick={() => set('data_retention_days', days)}
                style={{
                  flex: 1, padding: '12px 0', borderRadius: 10,
                  border: `1px solid ${form.data_retention_days === days ? '#0A84FF' : 'rgba(255,255,255,0.08)'}`,
                  background: form.data_retention_days === days ? 'rgba(10,132,255,0.12)' : '#09090b',
                  color: form.data_retention_days === days ? '#0A84FF' : '#71717a',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                {days}d
              </button>
            ))}
          </div>
          <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, padding: '12px 16px', color: '#fbbf24', fontSize: 13 }}>
            ⚠️ Reducing retention will permanently delete older events. This cannot be undone.
          </div>
        </div>
      </Section>

      {/* Save Bar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, padding: '16px 0', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            background: saved ? '#10b981' : '#0A84FF', color: '#fff', border: 'none',
            padding: '10px 24px', borderRadius: 8, fontSize: 14, fontWeight: 600,
            cursor: saving ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.3s'
          }}
        >
          {saved ? <><CheckCircle2 size={16} /> Saved!</> : saving ? <><RefreshCw size={16} className="spin" /> Saving...</> : <><Save size={16} /> Save Changes</>}
        </button>
      </div>
      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default WorkspaceSettings;
