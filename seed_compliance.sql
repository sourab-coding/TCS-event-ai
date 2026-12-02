-- Compliance Module Schema

-- 1. Evidence Sources
CREATE TABLE IF NOT EXISTS compliance_findings (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    title TEXT,
    severity TEXT,
    status TEXT,
    age TEXT,
    frameworks JSONB,
    affected INTEGER,
    description TEXT,
    recommendation TEXT
);

-- 1b. Evidence Sources
CREATE TABLE IF NOT EXISTS compliance_evidence_sources (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    name TEXT,
    type TEXT,
    status TEXT,
    lastSync TEXT,
    controlsMapped INTEGER,
    volume TEXT
);

-- 2. Recent Artifacts
CREATE TABLE IF NOT EXISTS compliance_artifacts (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    name TEXT,
    source TEXT,
    time TEXT,
    type TEXT,
    size TEXT
);

-- 3. Remediation Tasks
CREATE TABLE IF NOT EXISTS compliance_remediations (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    title TEXT,
    finding TEXT,
    status TEXT,
    impact TEXT,
    timeEstimate TEXT,
    type TEXT
);

-- 4. AI Analysis Stream
CREATE TABLE IF NOT EXISTS compliance_intelligence (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    time TEXT,
    target TEXT,
    event TEXT,
    status TEXT,
    risk TEXT,
    frameworks JSONB
);

-- 5. Unified Technical Controls
CREATE TABLE IF NOT EXISTS compliance_unified_controls (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    name TEXT,
    description TEXT,
    nist TEXT,
    cis TEXT,
    soc2 TEXT,
    iso TEXT
);

-- 6. Audit Center
CREATE TABLE IF NOT EXISTS compliance_upcoming_audits (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    name TEXT,
    auditor TEXT,
    date TEXT,
    readiness INTEGER,
    status TEXT
);

CREATE TABLE IF NOT EXISTS compliance_evidence_packages (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    name TEXT,
    size TEXT,
    type TEXT,
    date TEXT
);

CREATE TABLE IF NOT EXISTS compliance_auditor_requests (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    text TEXT,
    status TEXT,
    assignee TEXT
);

-- 7. Policies
CREATE TABLE IF NOT EXISTS compliance_policies (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    title TEXT,
    category TEXT,
    version TEXT,
    status TEXT,
    owner TEXT,
    nextReview TEXT,
    ackRate INTEGER
);

-- 8. Exceptions
CREATE TABLE IF NOT EXISTS compliance_exceptions (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    control TEXT,
    asset TEXT,
    requester TEXT,
    status TEXT,
    expires TEXT,
    risk TEXT,
    reason TEXT
);

-- 9. Compliance Calendar
CREATE TABLE IF NOT EXISTS compliance_calendar (
    id TEXT PRIMARY KEY,
    org_name TEXT,
    month TEXT,
    items JSONB
);

-- Insert Mock Data
INSERT INTO compliance_findings (id, org_name, title, severity, status, age, frameworks, affected, description, recommendation) VALUES
('FND-2041', 'FyreWall Demo', 'S3 Buckets Missing Default Encryption', 'Critical', 'Open', '2 days', '["NIST PR.DS-1", "SOC 2 CC6.1"]', 3, 'Three production AWS S3 buckets were detected without default AES-256 encryption enabled.', 'Enable default encryption on the affected buckets using AWS KMS managed keys.'),
('FND-2042', 'FyreWall Demo', 'Admin Accounts Lacking MFA', 'High', 'Open', '5 days', '["CIS 6.3", "ISO 27001 A.9.4.2"]', 2, 'Two users with active Global Administrator privileges in Azure AD have not enrolled in MFA.', 'Force MFA registration via Conditional Access policy.'),
('FND-2045', 'FyreWall Demo', 'Wazuh Agent Offline on Core DB', 'High', 'In Progress', '12 hours', '["NIST DE.CM-1"]', 1, 'The endpoint telemetry agent has stopped communicating with the management server.', 'Restart the wazuh-agent service on the host.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_evidence_sources (id, org_name, name, type, status, lastSync, controlsMapped, volume) VALUES
('aws_config', 'FyreWall Demo', 'AWS Config', 'Cloud Posture', 'Healthy', '2 mins ago', 45, '1.2 GB/day'),
('wazuh', 'FyreWall Demo', 'Wazuh HIDS', 'Endpoint Agent', 'Healthy', 'Just now', 62, '8.4 GB/day'),
('okta', 'FyreWall Demo', 'Okta SSO', 'Identity Provider', 'Healthy', '5 mins ago', 18, '400 MB/day')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_artifacts (id, org_name, name, source, time, type, size) VALUES
('art-102', 'FyreWall Demo', 'IAM User Access Review', 'Okta SSO', '10:45 AM', 'JSON Extract', '24 KB'),
('art-103', 'FyreWall Demo', 'S3 Bucket Public Access Block', 'AWS Config', '09:30 AM', 'API Response', '12 KB')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_remediations (id, org_name, title, finding, status, impact, timeEstimate, type) VALUES
('REM-892', 'FyreWall Demo', 'Enable S3 Default Encryption', 'FND-2041', 'Pending Approval', 'Medium', '~2 mins', 'AWS Lambda'),
('REM-893', 'FyreWall Demo', 'Enforce MFA for Admins', 'FND-2042', 'Completed', 'High', 'Done', 'Okta API')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_intelligence (id, org_name, time, target, event, status, risk, frameworks) VALUES
('ANL-001', 'FyreWall Demo', 'Just now', 'vpc-0a1b2c3d', 'Security Group Modification', 'Violation Detected', 'High', '["CIS 4.3"]'),
('ANL-002', 'FyreWall Demo', '10 mins ago', 'i-0abcd1234', 'OS Patch Installation', 'Compliant', 'None', '["NIST PR.IP-12"]')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_unified_controls (id, org_name, name, description, nist, cis, soc2, iso) VALUES
('UTC-01', 'FyreWall Demo', 'Data at Rest Encryption', 'Ensure all persistent data storage is encrypted using AES-256 or equivalent.', 'PR.DS-1', 'v8.3.1', 'CC6.1', 'A.8.2.3'),
('UTC-02', 'FyreWall Demo', 'MFA Enforcement', 'Require multi-factor authentication for all interactive access.', 'PR.AC-7', 'v8.6.3', 'CC6.3', 'A.9.4.2')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_upcoming_audits (id, org_name, name, auditor, date, readiness, status) VALUES
('AUD-24-01', 'FyreWall Demo', 'SOC 2 Type II Annual Audit', 'Ernst & Young', 'Oct 15, 2026', 92, 'On Track')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_evidence_packages (id, org_name, name, size, type, date) VALUES
('PKG-101', 'FyreWall Demo', 'Q3 Access Review Logs', '24.5 MB', 'ZIP Archive', 'Generated 2 hours ago')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_auditor_requests (id, org_name, text, status, assignee) VALUES
('REQ-55', 'FyreWall Demo', 'Provide evidence of quarterly vulnerability scans for Q1 and Q2.', 'Fulfilled', 'Security Team')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_policies (id, org_name, title, category, version, status, owner, nextReview, ackRate) VALUES
('POL-01', 'FyreWall Demo', 'Information Security Policy', 'Infrastructure', 'v2.4', 'Active', 'CISO', 'Oct 15, 2026', 98),
('POL-02', 'FyreWall Demo', 'Data Classification Policy', 'Data Privacy', 'v1.2', 'Needs Review', 'Data Privacy Officer', 'Past Due', 100)
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_exceptions (id, org_name, control, asset, requester, status, expires, risk, reason) VALUES
('EXC-881', 'FyreWall Demo', 'CIS 4.3 (Open SSH)', 'Legacy Mainframe (vpc-x99)', 'Alex M. (IT Ops)', 'Approved', 'Dec 31, 2026', 'High', 'Vendor requires port 22 access for legacy sync. Compensating control: IP Allowlist.'),
('EXC-882', 'FyreWall Demo', 'NIST PR.AC-7 (MFA)', 'Service Account (svc_backup)', 'Jane D. (DBA)', 'Pending', 'N/A', 'Medium', 'Automated backup script cannot complete interactive MFA challenge.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO compliance_calendar (id, org_name, month, items) VALUES
('EVT-101', 'FyreWall Demo', 'October 2026', '[{"name": "Annual Penetration Test", "date": "Oct 01 - Oct 14", "owner": "Red Team", "status": "Upcoming", "type": "Assessment"}, {"name": "SOC 2 Type II Audit Window", "date": "Oct 15 - Nov 15", "owner": "Compliance Dept", "status": "Upcoming", "type": "Audit"}, {"name": "Q3 IAM Access Review", "date": "Oct 31", "owner": "Identity Team", "status": "Upcoming", "type": "Review"}]'),
('EVT-102', 'FyreWall Demo', 'September 2026', '[{"name": "Monthly Vulnerability Scan", "date": "Sep 28", "owner": "SecOps", "status": "Overdue", "type": "Scan"}, {"name": "Policy Annual Refresh", "date": "Sep 15", "owner": "CISO", "status": "Completed", "type": "Governance"}]'),
('EVT-103', 'FyreWall Demo', 'August 2026', '[{"name": "Tabletop Exercise (Ransomware)", "date": "Aug 20", "owner": "Incident Response", "status": "Completed", "type": "Exercise"}, {"name": "Q2 Access Review", "date": "Aug 05", "owner": "Identity Team", "status": "Completed", "type": "Review"}]')
ON CONFLICT (id) DO NOTHING;
