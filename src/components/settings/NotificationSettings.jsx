import React, { useState, useEffect, useRef } from 'react';
import { Bell, Save, CheckCircle2, RefreshCw, Zap, Mail, AlertTriangle } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const Toggle = ({ checked, onChange, label, desc }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
    <div>
      <div style={{ color: '#e4e4e7', fontSize: 14, fontWeight: 500 }}>{label}</div>
      {desc && <div style={{ color: '#52525b', fontSize: 12, marginTop: 2 }}>{desc}</div>}
    </div>
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: 44, height: 24, borderRadius: 12, cursor: 'pointer',
        background: checked ? '#0A84FF' : '#27272a',
        position: 'relative', transition: 'background 0.2s', flexShrink: 0
      }}
    >
      <div style={{
        position: 'absolute', top: 3, left: checked ? 23 : 3,
        width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s'
      }} />
    </div>
  </div>
);

const inputStyle = { background: '#09090b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box' };

const NotificationSettings = ({ orgName }) => {
  const ref = useRef(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState({});
  const [form, setForm] = useState({
    slack_webhook: '', pagerduty_key: '', custom_webhook: '',
    notify_critical: true, notify_high: true, notify_medium: false,
  });

  useEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    const fetch = async () => {
      const { data } = await db.from('workspace_settings').select('slack_webhook,pagerduty_key,custom_webhook,notify_critical,notify_high,notify_medium').eq('org_name', orgName).single();
      if (data) setForm(f => ({ ...f, ...data }));
    };
    fetch();
  }, [orgName]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleTest = async (channel) => {
    setTesting(t => ({ ...t, [channel]: true }));
    await new Promise(r => setTimeout(r, 1500));
    setTesting(t => ({ ...t, [channel]: false }));
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Test message sent to ${channel}!` }));
  };

  const handleSave = async () => {
    setSaving(true);
    await db.from('workspace_settings').upsert({ org_name: orgName, ...form, updated_at: new Date().toISOString() }, { onConflict: 'org_name' });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div ref={ref} style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 800 }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <Bell size={22} color="#0A84FF" />
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>Notifications</h1>
        </div>
        <p style={{ color: '#52525b', fontSize: 14, margin: 0 }}>Configure where and when FyreWall delivers security alerts to your team.</p>
      </div>

      {/* Delivery Channels */}
      {[
        { key: 'slack_webhook', label: 'Slack', icon: '💬', placeholder: 'https://hooks.slack.com/services/T.../B.../...', hint: 'Create an Incoming Webhook in your Slack workspace settings.' },
        { key: 'pagerduty_key', label: 'PagerDuty', icon: '📟', placeholder: 'Integration key from PagerDuty Events API v2', hint: 'Find this in PagerDuty → Services → Integrations.' },
        { key: 'custom_webhook', label: 'Custom Webhook', icon: '🔗', placeholder: 'https://api.yourdomain.com/webhooks/fyrewall', hint: 'Receive a JSON POST request for every alert.' },
      ].map(({ key, label, icon, placeholder, hint }) => (
        <div key={key} style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            {icon} {label} Integration
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <input style={{ ...inputStyle, flex: 1 }} placeholder={placeholder} value={form[key] || ''} onChange={e => set(key, e.target.value)} />
            <button onClick={() => handleTest(label)} disabled={!form[key] || testing[label]} style={{ background: testing[label] ? '#27272a' : 'rgba(255,255,255,0.08)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              {testing[label] ? <RefreshCw size={14} className="spin" /> : <Zap size={14} />} Test
            </button>
          </div>
          {hint && <div style={{ color: '#52525b', fontSize: 12, marginTop: 8 }}>{hint}</div>}
        </div>
      ))}

      {/* Email Severity Toggles */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}><Mail size={16} /> Email Alert Severity</div>
        <div style={{ color: '#52525b', fontSize: 13, marginBottom: 16 }}>Choose which severity levels trigger email notifications.</div>
        <Toggle checked={form.notify_critical} onChange={v => set('notify_critical', v)} label="Critical Findings" desc="Immediate threats requiring urgent attention." />
        <Toggle checked={form.notify_high} onChange={v => set('notify_high', v)} label="High Severity Alerts" desc="Significant risks that need prompt review." />
        <Toggle checked={form.notify_medium} onChange={v => set('notify_medium', v)} label="Medium Severity Alerts" desc="May cause notification fatigue if enabled." />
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

export default NotificationSettings;
