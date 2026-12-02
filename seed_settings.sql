-- Settings Module Schema

CREATE TABLE IF NOT EXISTS workspace_settings (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  org_name TEXT UNIQUE,
  display_name TEXT,
  industry TEXT DEFAULT 'Technology',
  timezone TEXT DEFAULT 'Asia/Kolkata',
  region TEXT DEFAULT 'ap-south-1',
  data_retention_days INTEGER DEFAULT 90,
  accent_color TEXT DEFAULT '#0A84FF',
  sidebar_density TEXT DEFAULT 'comfortable',
  date_format TEXT DEFAULT 'DD/MM/YYYY',
  mfa_enforced BOOLEAN DEFAULT false,
  session_timeout_mins INTEGER DEFAULT 60,
  ip_allowlist TEXT DEFAULT '',
  slack_webhook TEXT DEFAULT '',
  pagerduty_key TEXT DEFAULT '',
  notify_critical BOOLEAN DEFAULT true,
  notify_high BOOLEAN DEFAULT true,
  notify_medium BOOLEAN DEFAULT false,
  telemetry_consent BOOLEAN DEFAULT true,
  gdpr_anonymize BOOLEAN DEFAULT false,
  sso_provider_url TEXT DEFAULT '',
  sso_entity_id TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  org_name TEXT,
  name TEXT,
  key_value TEXT,
  scope TEXT DEFAULT 'read-write',
  expires_at TEXT DEFAULT 'Never',
  last_used TEXT DEFAULT 'Never',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notification_rules (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  org_name TEXT,
  name TEXT,
  condition TEXT,
  threshold INTEGER DEFAULT 1,
  channel TEXT DEFAULT 'email',
  active BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS settings_audit_log (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  org_name TEXT,
  actor TEXT,
  action TEXT,
  target TEXT,
  ip TEXT DEFAULT '0.0.0.0',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Seed Data
INSERT INTO workspace_settings (id, org_name, display_name, industry, timezone, region, data_retention_days, accent_color, mfa_enforced, session_timeout_mins)
VALUES ('ws-fyrewall-demo', 'FyreWall Demo', 'FyreWall Demo', 'Cybersecurity', 'Asia/Kolkata', 'ap-south-1', 90, '#0A84FF', false, 60)
ON CONFLICT (org_name) DO NOTHING;

INSERT INTO api_keys (id, org_name, name, key_value, scope, expires_at, last_used, status) VALUES
('key-001', 'FyreWall Demo', 'Production SIEM Key', 'fw_live_abc123xyz789', 'read-write', 'Never', '2 hours ago', 'active'),
('key-002', 'FyreWall Demo', 'Audit Read-Only Key', 'fw_ro_def456uvw012', 'read-only', 'Dec 31, 2026', '5 days ago', 'active'),
('key-003', 'FyreWall Demo', 'CI/CD Pipeline Key', 'fw_live_ghi789rst345', 'read-write', 'Oct 01, 2026', 'Never', 'revoked')
ON CONFLICT (id) DO NOTHING;


INSERT INTO notification_rules (id, org_name, name, condition, threshold, channel, active) VALUES
('nr-001', 'FyreWall Demo', 'Critical Spike Alert', 'alerts_per_hour > N', 10, 'slack', true),
('nr-002', 'FyreWall Demo', 'Compliance Drift Alert', 'compliance_score < N', 80, 'email', true),
('nr-003', 'FyreWall Demo', 'Failed Login Burst', 'failed_logins > N', 5, 'pagerduty', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO settings_audit_log (id, org_name, actor, action, target, ip) VALUES
('log-001', 'FyreWall Demo', 'alex@fyrewall.io', 'UPDATED', 'workspace_settings.mfa_enforced', '103.21.44.12'),
('log-002', 'FyreWall Demo', 'alex@fyrewall.io', 'CREATED', 'api_keys: Production SIEM Key', '103.21.44.12'),
('log-004', 'FyreWall Demo', 'alex@fyrewall.io', 'REVOKED', 'api_keys: CI/CD Pipeline Key', '103.21.44.12'),
('log-005', 'FyreWall Demo', 'System', 'LOGIN', 'priya@fyrewall.io', '49.36.120.5')
ON CONFLICT (id) DO NOTHING;
