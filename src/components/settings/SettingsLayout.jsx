import React from 'react';
import { NavLink, Routes, Route, Navigate } from 'react-router-dom';
import { Building2, Key, Bell, Shield, Palette, Database, FileText } from 'lucide-react';
import WorkspaceSettings from './WorkspaceSettings';
import ApiKeySettings from './ApiKeySettings';

import NotificationSettings from './NotificationSettings';
import SecuritySettings from './SecuritySettings';
import AppearanceSettings from './AppearanceSettings';
import DataPrivacySettings from './DataPrivacySettings';
import AuditLogSettings from './AuditLogSettings';

const BASE = '/dashboard/settings';

const settingsNav = [
  { id: 'workspace', path: `${BASE}/workspace`, label: 'Workspace', icon: Building2, desc: 'Region, timezone & retention' },
  { id: 'api-keys',      path: `${BASE}/api-keys`,      label: 'API & Credentials', icon: Key,       desc: 'Manage platform access keys' },
  { id: 'notifications', path: `${BASE}/notifications`, label: 'Notifications',     icon: Bell,      desc: 'Alerts & delivery channels' },
  { id: 'security',      path: `${BASE}/security`,      label: 'Security',          icon: Shield,    desc: 'Auth, MFA & access controls' },
  { id: 'appearance',    path: `${BASE}/appearance`,    label: 'Appearance',        icon: Palette,   desc: 'Theme & display preferences' },
  { id: 'data',          path: `${BASE}/data`,          label: 'Data & Privacy',    icon: Database,  desc: 'Retention, exports & GDPR' },
  { id: 'audit-log',     path: `${BASE}/audit-log`,     label: 'Audit Log',         icon: FileText,  desc: 'Immutable change history' },
];

const SettingsLayout = ({ orgName, region, apiKey }) => {
  

  return (
    <div style={{ display: 'flex', height: '100%', gap: 0, overflow: 'hidden' }}>
      <style>{`
        .settings-nav-link {
          display: flex; align-items: center; gap: 14px;
          padding: 12px 16px; border-radius: 10px; cursor: pointer;
          text-decoration: none; transition: all 0.2s; border: 1px solid transparent;
        }
        .settings-nav-link:hover { background: rgba(255,255,255,0.04); }
        .settings-nav-link.active {
          background: rgba(255,255,255,0.07);
          border-color: rgba(255,255,255,0.08);
        }
        .settings-nav-link.active .snl-label { color: #fff; }
        .settings-nav-link.active .snl-icon { color: #0A84FF; }
        .snl-label { color: #a1a1aa; font-size: 14px; font-weight: 500; transition: color 0.2s; }
        .snl-desc { color: #52525b; font-size: 11px; margin-top: 2px; }
        .snl-icon { color: #52525b; transition: color 0.2s; flex-shrink: 0; }
        .settings-content { flex: 1; overflow-y: auto; scrollbar-width: none; }
        .settings-content::-webkit-scrollbar { display: none; }
      `}</style>

      {/* Left Sidebar */}
      <div style={{
        width: 260, flexShrink: 0,
        borderRight: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', flexDirection: 'column',
        padding: '8px 12px', gap: 2, overflowY: 'auto'
      }}>
        <div style={{ padding: '8px 8px 16px 8px' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#fff', letterSpacing: '-0.5px' }}>Settings</div>
          <div style={{ fontSize: 12, color: '#52525b', marginTop: 2 }}>{orgName}</div>
        </div>

        {settingsNav.map(({ path, label, icon: Icon, desc, id }) => (
          <NavLink
            key={id}
            to={path}
            className={({ isActive }) => `settings-nav-link${isActive ? ' active' : ''}`}
          >
            <Icon size={17} className="snl-icon" />
            <div>
              <div className="snl-label">{label}</div>
              <div className="snl-desc">{desc}</div>
            </div>
          </NavLink>
        ))}

      </div>

      {/* Content Area */}
      <div className="settings-content" style={{ padding: '0 0 40px 0' }}>
        <Routes>
          <Route index element={<Navigate to="workspace" replace />} />
          <Route path="workspace" element={<WorkspaceSettings orgName={orgName} region={region} />} />
          <Route path="api-keys"        element={<ApiKeySettings orgName={orgName} apiKey={apiKey} />} />
          <Route path="notifications"   element={<NotificationSettings orgName={orgName} />} />
          <Route path="security"        element={<SecuritySettings orgName={orgName} />} />
          <Route path="appearance"      element={<AppearanceSettings orgName={orgName} />} />
          <Route path="data"            element={<DataPrivacySettings orgName={orgName} />} />
          <Route path="audit-log"       element={<AuditLogSettings orgName={orgName} />} />
        </Routes>
      </div>
    </div>
  );
};

export default SettingsLayout;
