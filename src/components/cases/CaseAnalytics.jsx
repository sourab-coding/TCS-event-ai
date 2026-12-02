import React, { useState } from 'react';
import { Activity, Clock, ShieldCheck, BarChart2, TrendingDown, Users, Download, Zap } from 'lucide-react';

export default function CaseAnalytics() {
  const [timeframe, setTimeframe] = useState('7d');

  const stats = [
    { label: 'Total Cases Analyzed', value: '142', change: '+12% vs last period', icon: BarChart2, color: '#3b82f6' },
    { label: 'Mean Time to Detect (MTTD)', value: '2.1m', change: '-34% faster', icon: Clock, color: '#34d399' },
    { label: 'Mean Time to Respond (MTTR)', value: '8.4m', change: '-48% reduction', icon: TrendingDown, color: '#34d399' },
    { label: 'SOAR Auto-Resolution Rate', value: '68.2%', change: '+18% automation', icon: Zap, color: '#a855f7' },
    { label: 'False Positive Ratio', value: '3.4%', change: '-2.1% improvement', icon: ShieldCheck, color: '#10b981' }
  ];

  const tactics = [
    { name: 'Credential Access (T1110, T1003)', count: 48, percentage: 34, severity: '#ef4444' },
    { name: 'Lateral Movement (T1021, T1550)', count: 32, percentage: 22, severity: '#f97316' },
    { name: 'Defense Evasion (T1070, T1562)', count: 28, percentage: 20, severity: '#f59e0b' },
    { name: 'Initial Access (T1190, T1566)', count: 21, percentage: 15, severity: '#3b82f6' },
    { name: 'Command & Control (T1071)', count: 13, percentage: 9, severity: '#8b5cf6' }
  ];

  const analysts = [
    { name: 'Autonomous Agentic SOC', handled: 97, avgTime: '1.2m', rating: '99.8%' },
    { name: 'Sarah Chen (Tier 3 Lead)', handled: 24, avgTime: '14.5m', rating: '98.5%' },
    { name: 'Marcus Vance (SecOps)', handled: 16, avgTime: '18.2m', rating: '97.2%' },
    { name: 'Alex Rivera (Incident Response)', handled: 5, avgTime: '22.0m', rating: '99.0%' }
  ];

  const handleExport = () => {
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Exporting Executive MTTR & Investigation Analytics PDF...' }));
  };

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: '#fff', margin: '0 0 6px 0', letterSpacing: '-0.5px' }}>Investigation & SOAR Analytics</h2>
          <p style={{ color: '#a1a1aa', fontSize: 14, margin: 0 }}>Real-time metrics on incident resolution speed, playbook efficacy, and MITRE ATT&CK distribution.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            style={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, outline: 'none', cursor: 'pointer' }}
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last Quarter</option>
          </select>
          <button
            onClick={handleExport}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }}
            onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.1)'}
            onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'}
          >
            <Download size={14} /> Export Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ color: '#a1a1aa', fontSize: 12, fontWeight: 500 }}>{s.label}</span>
                <div style={{ background: `${s.color}15`, color: s.color, padding: 6, borderRadius: 6 }}>
                  <Icon size={16} />
                </div>
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: s.change.startsWith('+') && !s.label.includes('False') ? '#34d399' : (s.change.startsWith('-') && s.label.includes('False') ? '#34d399' : (s.change.startsWith('-') ? '#34d399' : '#a1a1aa')), fontWeight: 600 }}>
                {s.change}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24 }}>
        {/* Tactics Breakdown */}
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', margin: '0 0 20px 0' }}>Top Attack Vectors & Tactics (MITRE ATT&CK)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {tactics.map((t, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                  <span style={{ color: '#e4e4e7', fontWeight: 500 }}>{t.name}</span>
                  <span style={{ color: '#a1a1aa', fontWeight: 600 }}>{t.count} incidents ({t.percentage}%)</span>
                </div>
                <div style={{ width: '100%', height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: `${t.percentage}%`, height: '100%', background: t.severity, borderRadius: 3 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Resolution Breakdown */}
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="#60a5fa" /> Case Resolution by Responder
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {analysts.map((a, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.03)' }}>
                <div>
                  <div style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>{a.name}</div>
                  <div style={{ color: '#71717a', fontSize: 11, marginTop: 2 }}>Avg Time: {a.avgTime}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#60a5fa', fontSize: 13, fontWeight: 700 }}>{a.handled} cases</div>
                  <div style={{ color: '#34d399', fontSize: 11, fontWeight: 600 }}>{a.rating} quality</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
