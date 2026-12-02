import React, { useState, useEffect, useRef } from 'react';
import { Database, Save, CheckCircle2, RefreshCw, Download, Trash2, AlertTriangle } from 'lucide-react';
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

const DataPrivacySettings = ({ orgName }) => {
  const ref = useRef(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [form, setForm] = useState({ gdpr_anonymize: false, telemetry_consent: true });

  useEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    const fetch = async () => {
      const { data } = await db.from('workspace_settings').select('gdpr_anonymize,telemetry_consent').eq('org_name', orgName).single();
      if (data) setForm(f => ({ ...f, ...data }));
    };
    fetch();
  }, [orgName]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    await db.from('workspace_settings').upsert({ org_name: orgName, ...form, updated_at: new Date().toISOString() }, { onConflict: 'org_name' });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 3000);
  };

  const handleExport = async () => {
    setExporting(true);
    const [{ data: ws }, { data: keys }, { data: logs }] = await Promise.all([
      db.from('workspace_settings').select('*').eq('org_name', orgName),
      db.from('api_keys').select('id,name,scope,expires_at,status,created_at').eq('org_name', orgName),
      db.from('settings_audit_log').select('*').eq('org_name', orgName),
    ]);
    const blob = new Blob([JSON.stringify({ workspace: ws, api_keys: keys, audit_log: logs }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${orgName.replace(/\s+/g, '_')}_data_export_${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Data export downloaded successfully.' }));
  };


  return (
    <div ref={ref} style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 800 }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <Database size={22} color="#0A84FF" />
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>Data & Privacy</h1>
        </div>
        <p style={{ color: '#52525b', fontSize: 14, margin: 0 }}>Control your data pipeline and compliance preferences.</p>
      </div>

      {/* Privacy Toggles */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Privacy Controls</div>
        <Toggle checked={!!form.gdpr_anonymize} onChange={v => set('gdpr_anonymize', v)} label="GDPR — Anonymize PII Fields" desc="Automatically anonymize usernames, emails, and IPs in telemetry logs before storage." />
        <Toggle checked={!!form.telemetry_consent} onChange={v => set('telemetry_consent', v)} label="Telemetry & Analytics Consent" desc="Share anonymized usage data with the FyreWall product team to improve the platform." />
        <div style={{ paddingTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={handleSave} disabled={saving} style={{ background: saved ? '#10b981' : '#0A84FF', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.3s' }}>
            {saved ? <><CheckCircle2 size={16} /> Saved!</> : saving ? <><RefreshCw size={16} className="spin" /> Saving...</> : <><Save size={16} /> Save</>}
          </button>
        </div>
      </div>

      {/* Data Residency */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Data Residency</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          {[['Storage', 'Local SQLite'], ['Location', 'This computer']].map(([label, val]) => (
            <div key={label} style={{ background: '#09090b', borderRadius: 10, padding: 16 }}>
              <div style={{ color: '#52525b', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
              <div style={{ color: '#10b981', fontSize: 14, fontWeight: 600 }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Export */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4 }}>Export Your Data</div>
        <div style={{ color: '#52525b', fontSize: 13, marginBottom: 16 }}>Download a complete JSON export of all workspace data including settings, API keys, and audit logs.</div>
        <button onClick={handleExport} disabled={exporting} style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 24px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          {exporting ? <><RefreshCw size={16} className="spin" /> Preparing...</> : <><Download size={16} /> Export All Data</>}
        </button>
      </div>

      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default DataPrivacySettings;
