CREATE TABLE IF NOT EXISTS public.security_alerts (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    target_criticality VARCHAR(20),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    status VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'MITIGATED', 'FALSE_POSITIVE')),
    rule_description TEXT,
    wazuh_rule_level INTEGER,
    wazuh_rule_id VARCHAR(50),
    ioc_type VARCHAR(50),
    ioc_value TEXT,
    ioc_verdict VARCHAR(20),
    mitre_tactic VARCHAR(100),
    mitre_tactic_id VARCHAR(50),
    mitre_technique VARCHAR(100),
    mitre_technique_id VARCHAR(50),
    source_ip VARCHAR(50),
    geo_city VARCHAR(100),
    geo_country VARCHAR(100),
    agent_name VARCHAR(100),
    agent_os VARCHAR(100),
    destination_ip VARCHAR(50),
    log_source VARCHAR(100),
    raw_log TEXT,
    ai_confidence DECIMAL,
    ai_action TEXT,
    responded_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.security_alerts DISABLE ROW LEVEL SECURITY;

ALTER TABLE public.security_alerts ADD COLUMN IF NOT EXISTS incident_id UUID REFERENCES public.security_incidents(id);

-- =============================================
-- INTEGRATIONS CONSOLE SCHEMA
-- =============================================

CREATE TABLE IF NOT EXISTS public.api_keys (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    key_name VARCHAR(100) NOT NULL,
    api_key TEXT NOT NULL,
    key_prefix VARCHAR(20) NOT NULL,
    scopes JSONB DEFAULT '["alerts:write", "alerts:read"]'::jsonb,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED', 'EXPIRED')),
    last_used_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.api_keys DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.webhooks (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    endpoint_url TEXT NOT NULL,
    secret TEXT NOT NULL,
    events JSONB DEFAULT '["alert.created"]'::jsonb,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'FAILED')),
    last_triggered_at TIMESTAMP WITH TIME ZONE,
    failure_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.webhooks DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.integration_logs (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    event_type VARCHAR(50) NOT NULL,
    source VARCHAR(100),
    api_key_id UUID REFERENCES public.api_keys(id),
    status_code INTEGER,
    details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.integration_logs DISABLE ROW LEVEL SECURITY;

-- =============================================
-- AGENTIC MITIGATION SCHEMA
-- =============================================

CREATE TABLE IF NOT EXISTS public.agent_config (
    org_name VARCHAR(255) PRIMARY KEY,
    autonomy_level INTEGER DEFAULT 1 CHECK (autonomy_level BETWEEN 1 AND 3),
    llm_provider VARCHAR(50) DEFAULT 'ollama',
    model_name VARCHAR(100) DEFAULT 'llama3',
    max_auto_actions_per_hour INTEGER DEFAULT 50,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.agent_config DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.mitigation_actions (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255),
    incident_id UUID REFERENCES public.security_incidents(id),
    action_type VARCHAR(50),
    target_entity VARCHAR(255),
    proposed_by VARCHAR(100) DEFAULT 'Agent-Llama3',
    confidence_score DECIMAL,
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'EXECUTED', 'FAILED', 'ROLLED_BACK')),
    execution_log TEXT,
    mitre_tactic TEXT,
    mitre_technique TEXT,
    detailed_analysis JSONB,
    remediation_playbook JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    executed_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.mitigation_actions DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.agent_playbooks (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255),
    name VARCHAR(100),
    description TEXT,
    trigger_condition JSONB,
    action_webhook_url TEXT,
    requires_approval BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.agent_playbooks DISABLE ROW LEVEL SECURITY;

-- ==========================================
-- ADVANCED SOC FEATURES (INCIDENTS, INTEL, RULES)
-- ==========================================

-- Incident Management
CREATE TABLE IF NOT EXISTS public.security_incidents (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    title VARCHAR(255) NOT NULL,
    severity VARCHAR(20) CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    status VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'INVESTIGATING', 'RESOLVED', 'CLOSED')),
    priority INTEGER DEFAULT 3,
    assigned_to VARCHAR(255),
    risk_score INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.security_alerts ADD COLUMN IF NOT EXISTS incident_id UUID REFERENCES public.security_incidents(id);

-- Alert Correlation Engine
CREATE TABLE IF NOT EXISTS public.correlations (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    name VARCHAR(255) NOT NULL,
    description TEXT,
    confidence DECIMAL DEFAULT 0.0,
    time_window_seconds INTEGER DEFAULT 900,
    conditions JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.correlation_matches (
    correlation_id UUID REFERENCES public.correlations(id),
    alert_id UUID REFERENCES public.security_alerts(id),
    matched_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    PRIMARY KEY (correlation_id, alert_id)
);

-- Threat Intelligence
CREATE TABLE IF NOT EXISTS public.threat_indicators (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    type VARCHAR(50) CHECK (type IN ('IP', 'DOMAIN', 'URL', 'MD5', 'SHA1', 'SHA256', 'EMAIL', 'FILE', 'CERTIFICATE')),
    value TEXT NOT NULL,
    source VARCHAR(100),
    confidence DECIMAL DEFAULT 0.0,
    first_seen TIMESTAMP WITH TIME ZONE,
    last_seen TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.indicator_matches (
    indicator_id UUID REFERENCES public.threat_indicators(id),
    alert_id UUID REFERENCES public.security_alerts(id),
    PRIMARY KEY (indicator_id, alert_id)
);

-- Detection Rules & Tuning
CREATE TABLE IF NOT EXISTS public.detection_rules (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    external_rule_id VARCHAR(100),
    name VARCHAR(255) NOT NULL,
    severity VARCHAR(20),
    status VARCHAR(20) DEFAULT 'TESTING' CHECK (status IN ('DRAFT', 'TESTING', 'ENABLED', 'MONITORING', 'TUNING', 'DISABLED')),
    definition JSONB NOT NULL,
    version INTEGER DEFAULT 1,
    created_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.rule_metrics (
    rule_id UUID REFERENCES public.detection_rules(id) PRIMARY KEY,
    trigger_count INTEGER DEFAULT 0,
    false_positive_count INTEGER DEFAULT 0,
    last_triggered TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS public.tuning_changes (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    rule_id UUID REFERENCES public.detection_rules(id),
    old_configuration JSONB,
    new_configuration JSONB,
    simulation_result JSONB,
    approved_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- ==========================================
-- AI COMMAND CENTER & AUTONOMY GUARDRAILS
-- ==========================================

-- Decision Engine
CREATE TABLE IF NOT EXISTS public.agent_decisions (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    alert_id UUID REFERENCES public.security_alerts(id),
    threat_type VARCHAR(100),
    risk_score INTEGER,
    confidence DECIMAL,
    policy_match DECIMAL,
    evidence_quality DECIMAL,
    proposed_action VARCHAR(255),
    decision VARCHAR(20) CHECK (decision IN ('APPROVE', 'REJECT', 'ESCALATE')),
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Policy & Guardrails
CREATE TABLE IF NOT EXISTS public.agent_policies (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    action_name VARCHAR(255) NOT NULL,
    autonomy_level VARCHAR(20) CHECK (autonomy_level IN ('AUTO', 'APPROVAL', 'NEVER')),
    conditions JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Simulation Lab
CREATE TABLE IF NOT EXISTS public.agent_simulations (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    scenario_name VARCHAR(255),
    proposed_response JSONB,
    affected_assets INTEGER,
    network_impact DECIMAL,
    business_impact DECIMAL,
    threat_containment DECIMAL,
    recommendation VARCHAR(50),
    run_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Agent Memory
CREATE TABLE IF NOT EXISTS public.agent_memory (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    entity_id VARCHAR(255) NOT NULL,
    entity_type VARCHAR(50) CHECK (entity_type IN ('HOST', 'USER', 'IP', 'NETWORK')),
    known_behaviors JSONB,
    previous_incidents JSONB,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Agent Performance & Evaluation
CREATE TABLE IF NOT EXISTS public.agent_performance (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    total_decisions INTEGER DEFAULT 0,
    correct_decisions INTEGER DEFAULT 0,
    incorrect_decisions INTEGER DEFAULT 0,
    escalation_rate DECIMAL,
    human_override_rate DECIMAL,
    avg_decision_time_ms INTEGER,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.rollback_logs (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    action_id UUID REFERENCES public.mitigation_actions(id),
    original_state JSONB,
    current_state JSONB,
    affected_entities JSONB,
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED')),
    executed_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- ==========================================
-- SECURITY POSTURE SCHEMA
-- ==========================================

CREATE TABLE IF NOT EXISTS public.security_controls (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    control_key VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    description TEXT,
    severity VARCHAR(20) DEFAULT 'MEDIUM' CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.control_evaluations (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    control_id UUID REFERENCES public.security_controls(id),
    asset_id UUID,
    status VARCHAR(20) CHECK (status IN ('HEALTHY', 'WARNING', 'DEGRADED', 'FAILED', 'UNKNOWN', 'NOT_APPLICABLE')),
    score INTEGER,
    evidence_count INTEGER DEFAULT 0,
    evaluated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    metadata JSONB
);

CREATE TABLE IF NOT EXISTS public.baselines (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    name VARCHAR(255) NOT NULL,
    description TEXT,
    version VARCHAR(50) DEFAULT '1.0',
    target_os VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.baseline_rules (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    baseline_id UUID REFERENCES public.baselines(id),
    rule_key VARCHAR(100) NOT NULL,
    expected_value TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'MEDIUM',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.posture_findings (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    finding_key VARCHAR(100) NOT NULL,
    control_id UUID REFERENCES public.security_controls(id),
    asset_id UUID,
    severity VARCHAR(20) CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    risk_score INTEGER,
    status VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS', 'MITIGATED', 'ACCEPTED', 'FALSE_POSITIVE', 'EXPIRED', 'REOPENED')),
    first_detected TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    last_detected TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    owner_id VARCHAR(255),
    sla_due_at TIMESTAMP WITH TIME ZONE,
    source VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.configuration_drift (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    asset_id UUID,
    config_key VARCHAR(255) NOT NULL,
    previous_state TEXT,
    current_state TEXT,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    change_actor VARCHAR(255),
    change_source VARCHAR(100),
    is_approved BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.posture_recommendations (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    title VARCHAR(255) NOT NULL,
    description TEXT,
    expected_risk_reduction INTEGER,
    estimated_effort VARCHAR(50),
    affected_assets INTEGER,
    business_impact VARCHAR(50),
    owner VARCHAR(255),
    deadline TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.posture_scores (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    overall_score INTEGER NOT NULL,
    endpoint_score INTEGER,
    identity_score INTEGER,
    cloud_score INTEGER,
    network_score INTEGER,
    app_score INTEGER,
    data_score INTEGER,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.data_sources (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    source_name VARCHAR(255) NOT NULL,
    connection_status VARCHAR(50) DEFAULT 'HEALTHY',
    last_ingestion TIMESTAMP WITH TIME ZONE,
    data_volume INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.posture_exceptions (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    control VARCHAR(255) NOT NULL,
    reason TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'APPROVED',
    risk_accepted_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.posture_initiatives (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    name VARCHAR(255) NOT NULL,
    progress INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'IN_PROGRESS',
    owner VARCHAR(255),
    due_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.posture_policies (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) DEFAULT 'FyreWall Demo',
    name VARCHAR(255) NOT NULL,
    condition TEXT,
    penalty VARCHAR(100),
    enforcement VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

