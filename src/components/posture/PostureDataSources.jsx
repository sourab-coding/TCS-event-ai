import React from 'react';

export default function PostureDataSources({ orgName }) {
  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Posture DataSources</h1>
        <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Module in active development. Data connection pending.</p>
      </div>
      <div style={{ padding: 40, background: '#121214', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', color: '#71717a' }}>
        No data found for PostureDataSources. Run DB seed or connect to live telemetry.
      </div>
    </div>
  );
}
