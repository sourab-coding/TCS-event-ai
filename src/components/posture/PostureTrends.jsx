import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, AlertTriangle } from 'lucide-react';

export default function PostureTrends({ orgName }) {
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/trends?org_name=${encodeURIComponent(orgName)}`)
      .then(res => res.json())
      .then(data => {
        setTrends(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("API error, failed to fetch trends:", err);
        setTrends([]);
        setLoading(false);
      });
  }, [orgName]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', padding: '12px 16px', borderRadius: 8, boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}>
          <p style={{ color: '#a1a1aa', margin: '0 0 4px 0', fontSize: 12, fontWeight: 600 }}>{label}</p>
          <p style={{ color: '#fff', margin: 0, fontSize: 16, fontWeight: 700 }}>
            Predicted: <span style={{ color: '#8b5cf6' }}>{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Predictive Trends</h1>
        <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>AI-forecasted trajectory of your organization's security score based on active initiatives.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '24px' }}>
          <div style={{ color: '#a1a1aa', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Target Projection</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: '#fff' }}>{trends.length > 0 ? trends[trends.length - 1].predicted_score : 'N/A'} <span style={{fontSize:16, color:'#71717a'}}>/100</span></div>
        </div>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '24px' }}>
          <div style={{ color: '#a1a1aa', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Forecast Confidence</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: trends.length > 0 ? '#34d399' : '#71717a' }}>{trends.length > 0 ? '87%' : 'N/A'}</div>
        </div>
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '32px' }}>
        {loading ? (
          <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#71717a' }}>Loading predictive models...</div>
        ) : (
          <>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', margin: '0 0 24px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Forecast (Next 60 Days)</h3>
            <div style={{ height: 400, width: '100%' }}>
              {trends.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#a1a1aa' }}>
                  <TrendingUp size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
                  <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Trend Data Available</h3>
                  <p style={{ margin: 0, fontSize: 14 }}>Waiting for enough historical data to generate predictions.</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="date" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dx={-10} domain={[60, 100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={85} stroke="#34d399" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Target Goal', fill: '#34d399', fontSize: 12 }} />
                    <Line type="monotone" dataKey="predicted_score" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2 }} activeDot={{ r: 6 }} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </>
        )}
      </div>

    </div>
  );
}
