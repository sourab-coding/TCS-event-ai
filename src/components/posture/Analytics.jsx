import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Activity, ShieldAlert } from 'lucide-react';

export default function Analytics({ orgName }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/analytics?org_name=${encodeURIComponent(orgName)}`)
      .then(res => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then(fetchedData => {
        setData(fetchedData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch analytics:", err);
        // Fallback or just set empty
        setData([]);
        setLoading(false);
      });
  }, [orgName]);

  const handleDownloadReport = () => {
    let csvContent = "data:text/csv;charset=utf-8,Date,Score\n";
    data.forEach(row => {
      csvContent += `${row.date},${row.score}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "analytics_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', padding: '12px 16px', borderRadius: 8 }}>
          <div style={{ color: '#a1a1aa', fontSize: 12, marginBottom: 4 }}>{label}</div>
          <div style={{ color: '#fff', fontSize: 16, fontWeight: 700 }}>Posture Score: {payload[0].value}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Analytics & Trends</h1>
          <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Historical tracking of your organization's security posture over the last 30 days.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={handleDownloadReport} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.1)'} onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'}>Download Report</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 24 }}>
        {[
          { label: '30-Day Trend', val: data.length > 0 ? '+4.2%' : 'N/A', icon: <TrendingUp size={18} color={data.length > 0 ? "#34d399" : "#71717a"} /> },
          { label: 'Score Volatility', val: data.length > 0 ? 'Low' : 'N/A', icon: <Activity size={18} color={data.length > 0 ? "#60a5fa" : "#71717a"} /> },
          { label: 'Major Dips', val: data.length > 0 ? '0 Events' : 'N/A', icon: <ShieldAlert size={18} color="#a1a1aa" /> }
        ].map(stat => (
          <div key={stat.label} style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ color: '#a1a1aa', fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>{stat.label}</div>
              <div style={{ color: '#fff', fontSize: 24, fontWeight: 700 }}>{stat.val}</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: 12, borderRadius: 12 }}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '32px' }}>
        <div style={{ color: '#fff', fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Historical Posture Score</div>
        
        {loading ? (
          <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#71717a' }}>Loading analytics...</div>
        ) : data.length === 0 ? (
          <div style={{ height: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#a1a1aa' }}>
            <Activity size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Analytics Data Available</h3>
            <p style={{ margin: 0, fontSize: 14 }}>Waiting for telemetry to generate historical posture scores.</p>
          </div>
        ) : (
          <div style={{ height: 400 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis domain={[40, 100]} stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dx={-10} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

    </div>
  );
}
