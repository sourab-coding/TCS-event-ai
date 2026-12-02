-- ==========================================
-- DASHBOARD METRICS SCHEMA
-- Stores dashboard posture metrics
-- ==========================================

CREATE TABLE IF NOT EXISTS posture_metrics (
  org_name TEXT PRIMARY KEY,
  overall_score INTEGER NOT NULL,
  metrics JSONB NOT NULL,
  breakdown JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);
