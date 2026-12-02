import React from 'react';
import AuditLogSettings from './settings/AuditLogSettings';
import { History } from 'lucide-react';

const PlatformHistory = () => {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', animation: 'slideUpFade 0.6s ease both' }}>
      <div style={{ marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', margin: '0 0 8px', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <History size={32} color="#0A84FF" />
          Platform History
        </h1>
        <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400, margin: 0 }}>
          Recorded changes in the local workspace.
        </p>
      </div>
      
      <div style={{ flex: 1, minHeight: 0 }}>
        <AuditLogSettings orgName="FyreWall Demo" />
      </div>
    </div>
  );
};

export default PlatformHistory;
