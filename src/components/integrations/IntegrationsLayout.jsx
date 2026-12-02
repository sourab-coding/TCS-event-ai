import React from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import ConnectPage from './ConnectPage';
import Webhooks from './Webhooks';
import ActivityLog from './ActivityLog';

const IntegrationsLayout = ({ orgName, apiKey }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { name: 'Connect', path: '/dashboard/integrations' },
    { name: 'Webhooks', path: '/dashboard/integrations/webhooks' },
    { name: 'Activity Log', path: '/dashboard/integrations/logs' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{
        display: 'flex', gap: 8, padding: '4px', background: 'rgba(28, 28, 30, 0.5)',
        backdropFilter: 'blur(20px)', borderRadius: 12, marginBottom: 24, width: 'fit-content',
        border: '1px solid rgba(255, 255, 255, 0.04)', animation: 'slideUpFade 0.6s ease both'
      }}>
        {tabs.map((tab) => {
          const active = location.pathname === tab.path ||
            (tab.path !== '/dashboard/integrations' && location.pathname.startsWith(tab.path));
          const isDefault = tab.path === '/dashboard/integrations' && location.pathname === '/dashboard/integrations';

          return (
            <button
              key={tab.name}
              onClick={() => navigate(tab.path)}
              style={{
                background: (active || isDefault) ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                color: (active || isDefault) ? '#fff' : '#98989D',
                border: 'none',
                padding: '8px 16px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: (active || isDefault) ? 600 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: (active || isDefault) ? '0 2px 8px rgba(0,0,0,0.2)' : 'none'
              }}
            >
              {tab.name}
            </button>
          );
        })}
      </div>

      <div>
        <Routes>
          <Route path="/" element={<ConnectPage orgName={orgName} />} />
          <Route path="/webhooks" element={<Webhooks orgName={orgName} />} />
          <Route path="/logs" element={<ActivityLog orgName={orgName} />} />
        </Routes>
      </div>
    </div>
  );
};

export default IntegrationsLayout;
