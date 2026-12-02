import React, { useState, useEffect, useRef } from 'react';
import { Palette, Save, CheckCircle2, RefreshCw } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const ACCENTS = [
  { label: 'Blue', value: '#0A84FF' }, { label: 'Purple', value: '#a855f7' },
  { label: 'Green', value: '#10b981' }, { label: 'Orange', value: '#f97316' },
  { label: 'Red', value: '#ef4444' }, { label: 'Teal', value: '#14b8a6' },
];
const DATE_FORMATS = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];
const DENSITIES = [{ value: 'comfortable', label: 'Comfortable', desc: 'More spacing, easier to scan.' }, { value: 'compact', label: 'Compact', desc: 'Denser layout, more data visible.' }];
const TIMEZONES_DISPLAY = [{ value: 'local', label: 'Local Time', desc: 'Use your browser timezone.' }, { value: 'utc', label: 'UTC', desc: 'Standardized across all regions.' }];
const TYPOGRAPHY = [{ value: 'small', label: 'Small', desc: '12px base size' }, { value: 'default', label: 'Default', desc: '14px base size' }, { value: 'large', label: 'Large', desc: '16px base size' }];
const MOTION_PREFS = [{ value: 'full', label: 'Full Animations', desc: 'All transitions and effects' }, { value: 'reduced', label: 'Reduced Motion', desc: 'Minimal animations for accessibility' }];

const AppearanceSettings = ({ orgName }) => {
  const ref = useRef(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    accent_color: '#0A84FF',
    sidebar_density: 'comfortable',
    date_format: 'DD/MM/YYYY',
    tz_display: 'local',
    typography: 'default',
    motion: 'full',
    theme: 'dark'
  });

  useEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    const fetch = async () => {
      const { data } = await db.from('workspace_settings').select('accent_color,sidebar_density,date_format').eq('org_name', orgName).single();
      if (data) setForm(f => ({ ...f, ...data }));
    };
    fetch();
    // Apply stored preferences from localStorage instantly
    const storedAccent = localStorage.getItem('fw_accent');
    const storedTheme = localStorage.getItem('fw_theme');
    if (storedAccent) setForm(f => ({ ...f, accent_color: storedAccent }));
    if (storedTheme) setForm(f => ({ ...f, theme: storedTheme }));
  }, [orgName]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const applyAccent = (color) => {
    set('accent_color', color);
    localStorage.setItem('fw_accent', color);
  };

  const handleSave = async () => {
    setSaving(true);
    await db.from('workspace_settings').upsert({ org_name: orgName, accent_color: form.accent_color, sidebar_density: form.sidebar_density, date_format: form.date_format, updated_at: new Date().toISOString() }, { onConflict: 'org_name' });
    localStorage.setItem('fw_accent', form.accent_color);
    localStorage.setItem('fw_density', form.sidebar_density);
    localStorage.setItem('fw_date_format', form.date_format);
    localStorage.setItem('fw_theme', form.theme);
    window.dispatchEvent(new CustomEvent('theme-changed', { detail: form.theme }));
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div ref={ref} style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 800 }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <Palette size={22} color="#0A84FF" />
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>Appearance</h1>
        </div>
        <p style={{ color: '#52525b', fontSize: 14, margin: 0 }}>Personalize your FyreWall dashboard experience.</p>
      </div>

      {/* Theme */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Theme</div>
        <div style={{ display: 'flex', gap: 20 }}>
          {/* Dark Mode */}
          <div onClick={() => set('theme', 'dark')} style={{ flex: 1, position: 'relative', cursor: 'pointer', group: 'true' }}>
            <div style={{ height: 120, background: '#09090b', border: `2px solid ${form.theme === 'dark' ? '#0A84FF' : 'transparent'}`, borderRadius: 12, padding: 12, display: 'flex', gap: 8, overflow: 'hidden', transition: 'border-color 0.2s' }}>
              {/* Mini Sidebar */}
              <div style={{ width: 40, height: '100%', background: '#111113', borderRadius: 6, border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: 6, padding: 6, boxSizing: 'border-box' }}>
                <div style={{ width: '100%', height: 12, background: 'rgba(255,255,255,0.1)', borderRadius: 4 }} />
                <div style={{ width: '100%', height: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 4 }} />
                <div style={{ width: '100%', height: 8, background: 'rgba(10,132,255,0.2)', borderRadius: 4 }} />
                <div style={{ width: '100%', height: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 4 }} />
              </div>
              {/* Mini Content Area */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ width: '100%', height: 16, background: '#111113', borderRadius: 6, border: '1px solid rgba(255,255,255,0.05)' }} />
                <div style={{ display: 'flex', gap: 6 }}>
                  <div style={{ flex: 2, height: 40, background: 'rgba(10,132,255,0.1)', borderRadius: 6, border: '1px solid rgba(10,132,255,0.2)' }} />
                  <div style={{ flex: 1, height: 40, background: '#111113', borderRadius: 6, border: '1px solid rgba(255,255,255,0.05)' }} />
                </div>
                <div style={{ width: '100%', flex: 1, background: '#111113', borderRadius: 6, border: '1px solid rgba(255,255,255,0.05)' }} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12 }}>
              <div style={{ width: 16, height: 16, borderRadius: '50%', border: form.theme === 'dark' ? 'none' : '2px solid #52525b', background: form.theme === 'dark' ? '#0A84FF' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {form.theme === 'dark' && <CheckCircle2 size={12} color="#fff" strokeWidth={3} />}
              </div>
              <span style={{ fontSize: 13, fontWeight: 600, color: form.theme === 'dark' ? '#fff' : '#a1a1aa' }}>Dark Mode</span>
            </div>
          </div>

          {/* Light Mode */}
          <div onClick={() => set('theme', 'light')} style={{ flex: 1, position: 'relative', cursor: 'pointer' }}>
            <div style={{ height: 120, background: '#f4f4f5', border: `2px solid ${form.theme === 'light' ? '#0A84FF' : 'transparent'}`, borderRadius: 12, padding: 12, display: 'flex', gap: 8, overflow: 'hidden', position: 'relative', transition: 'border-color 0.2s' }}>
              
              {/* Mini Sidebar */}
              <div style={{ width: 40, height: '100%', background: '#ffffff', borderRadius: 6, border: '1px solid rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: 6, padding: 6, boxSizing: 'border-box' }}>
                <div style={{ width: '100%', height: 12, background: 'rgba(0,0,0,0.1)', borderRadius: 4 }} />
                <div style={{ width: '100%', height: 8, background: 'rgba(0,0,0,0.05)', borderRadius: 4 }} />
                <div style={{ width: '100%', height: 8, background: 'rgba(10,132,255,0.2)', borderRadius: 4 }} />
                <div style={{ width: '100%', height: 8, background: 'rgba(0,0,0,0.05)', borderRadius: 4 }} />
              </div>
              {/* Mini Content Area */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ width: '100%', height: 16, background: '#ffffff', borderRadius: 6, border: '1px solid rgba(0,0,0,0.05)' }} />
                <div style={{ display: 'flex', gap: 6 }}>
                  <div style={{ flex: 2, height: 40, background: 'rgba(10,132,255,0.1)', borderRadius: 6, border: '1px solid rgba(10,132,255,0.2)' }} />
                  <div style={{ flex: 1, height: 40, background: '#ffffff', borderRadius: 6, border: '1px solid rgba(0,0,0,0.05)' }} />
                </div>
                <div style={{ width: '100%', flex: 1, background: '#ffffff', borderRadius: 6, border: '1px solid rgba(0,0,0,0.05)' }} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12 }}>
              <div style={{ width: 16, height: 16, borderRadius: '50%', border: form.theme === 'light' ? 'none' : '2px solid #52525b', background: form.theme === 'light' ? '#0A84FF' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {form.theme === 'light' && <CheckCircle2 size={12} color="#fff" strokeWidth={3} />}
              </div>
              <span style={{ fontSize: 13, fontWeight: 600, color: form.theme === 'light' ? '#fff' : '#a1a1aa' }}>Light Mode</span>
            </div>
          </div>
        </div>
      </div>

      {/* Accent Color */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4 }}>Accent Color</div>
        <div style={{ color: '#52525b', fontSize: 13, marginBottom: 20 }}>Applied to active nav items, buttons, and highlights across the platform.</div>
        <div style={{ display: 'flex', gap: 12 }}>
          {ACCENTS.map(a => (
            <div key={a.value} onClick={() => applyAccent(a.value)} style={{ flex: 1, padding: '20px 0', borderRadius: 12, background: `${a.value}20`, border: `2px solid ${form.accent_color === a.value ? a.value : 'transparent'}`, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, transition: 'all 0.2s' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: a.value }} />
              <div style={{ fontSize: 12, color: form.accent_color === a.value ? '#fff' : '#71717a', fontWeight: form.accent_color === a.value ? 600 : 400 }}>{a.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Density */}
      <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Sidebar Density</div>
        <div style={{ display: 'flex', gap: 16 }}>
          {DENSITIES.map(d => (
            <div key={d.value} onClick={() => set('sidebar_density', d.value)} style={{ flex: 1, padding: 16, borderRadius: 12, border: `1px solid ${form.sidebar_density === d.value ? '#0A84FF' : 'rgba(255,255,255,0.06)'}`, background: form.sidebar_density === d.value ? 'rgba(10,132,255,0.08)' : '#09090b', cursor: 'pointer', transition: 'all 0.2s' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: form.sidebar_density === d.value ? '#0A84FF' : '#e4e4e7', marginBottom: 4 }}>{d.label}</div>
              <div style={{ fontSize: 12, color: '#52525b' }}>{d.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Date Format & Timezone */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Date Format</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {DATE_FORMATS.map(fmt => (
              <button key={fmt} onClick={() => set('date_format', fmt)} style={{ width: '100%', padding: '10px 16px', borderRadius: 8, border: `1px solid ${form.date_format === fmt ? '#0A84FF' : 'rgba(255,255,255,0.08)'}`, background: form.date_format === fmt ? 'rgba(10,132,255,0.12)' : '#09090b', color: form.date_format === fmt ? '#0A84FF' : '#71717a', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'monospace', transition: 'all 0.2s', textAlign: 'left' }}>
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Timezone Display</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {TIMEZONES_DISPLAY.map(tz => (
              <div key={tz.value} onClick={() => set('tz_display', tz.value)} style={{ padding: '12px 16px', borderRadius: 8, border: `1px solid ${form.tz_display === tz.value ? '#0A84FF' : 'rgba(255,255,255,0.08)'}`, background: form.tz_display === tz.value ? 'rgba(10,132,255,0.12)' : '#09090b', cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: form.tz_display === tz.value ? '#0A84FF' : '#e4e4e7', marginBottom: 2 }}>{tz.label}</div>
                <div style={{ fontSize: 12, color: '#71717a' }}>{tz.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Typography & Motion */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Typography</div>
          <div style={{ display: 'flex', gap: 12 }}>
            {TYPOGRAPHY.map(t => (
              <div key={t.value} onClick={() => set('typography', t.value)} style={{ flex: 1, padding: '16px 12px', borderRadius: 12, border: `1px solid ${form.typography === t.value ? '#0A84FF' : 'rgba(255,255,255,0.06)'}`, background: form.typography === t.value ? 'rgba(10,132,255,0.08)' : '#09090b', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}>
                <div style={{ fontSize: t.value === 'small' ? 12 : t.value === 'large' ? 16 : 14, fontWeight: 600, color: form.typography === t.value ? '#0A84FF' : '#e4e4e7', marginBottom: 4 }}>Aa</div>
                <div style={{ fontSize: 11, color: '#52525b' }}>{t.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Motion Preferences</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {MOTION_PREFS.map(m => (
              <div key={m.value} onClick={() => set('motion', m.value)} style={{ padding: '12px 16px', borderRadius: 8, border: `1px solid ${form.motion === m.value ? '#0A84FF' : 'rgba(255,255,255,0.08)'}`, background: form.motion === m.value ? 'rgba(10,132,255,0.12)' : '#09090b', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: form.motion === m.value ? '#0A84FF' : '#e4e4e7', marginBottom: 2 }}>{m.label}</div>
                  <div style={{ fontSize: 11, color: '#71717a' }}>{m.desc}</div>
                </div>
                <div style={{ width: 16, height: 16, borderRadius: '50%', border: `4px solid ${form.motion === m.value ? '#0A84FF' : '#3f3f46'}`, background: form.motion === m.value ? '#fff' : 'transparent' }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
        <button onClick={handleSave} disabled={saving} style={{ background: saved ? '#10b981' : form.accent_color, color: '#fff', border: 'none', padding: '10px 24px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.3s' }}>
          {saved ? <><CheckCircle2 size={16} /> Saved!</> : saving ? <><RefreshCw size={16} className="spin" /> Saving...</> : <><Save size={16} /> Save Changes</>}
        </button>
      </div>
      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default AppearanceSettings;
