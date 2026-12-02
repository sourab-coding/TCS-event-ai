-- 1. Create Core Cases Table
CREATE TABLE soc_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name text NOT NULL,
  case_number text NOT NULL,
  title text NOT NULL,
  description text,
  type text NOT NULL,
  severity text NOT NULL CHECK (severity IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFORMATIONAL')),
  status text NOT NULL CHECK (status IN ('Triaged', 'Investigating', 'Containment', 'Eradication', 'Recovery', 'Monitoring', 'Resolved', 'Closed', 'False Positive')),
  owner text,
  team text,
  risk_score integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  closed_at timestamp with time zone,
  sla_deadline timestamp with time zone,
  mitre_technique text
);

-- 2. Create Case Timeline (Audit Log)
CREATE TABLE soc_case_timeline (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid REFERENCES soc_cases(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  event_description text NOT NULL,
  author text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  metadata jsonb
);

-- 3. Create Case Evidence Locker
CREATE TABLE soc_case_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid REFERENCES soc_cases(id) ON DELETE CASCADE,
  evidence_type text NOT NULL,
  content text NOT NULL,
  hash text,
  collected_by text NOT NULL,
  collected_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create SOAR Playbooks
CREATE TABLE soc_playbooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name text NOT NULL,
  name text NOT NULL,
  description text,
  category text,
  steps jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Case Tasks
CREATE TABLE soc_case_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid REFERENCES soc_cases(id) ON DELETE CASCADE,
  title text NOT NULL,
  owner text,
  status text NOT NULL CHECK (status IN ('Pending', 'In Progress', 'Complete')),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Set up Row Level Security (RLS)
ALTER TABLE soc_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE soc_case_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE soc_case_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE soc_playbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE soc_case_tasks ENABLE ROW LEVEL SECURITY;

-- Create Policies for open access (adjust if you need tighter RLS in production)
CREATE POLICY "Enable all access for authenticated users" ON soc_cases FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for authenticated users" ON soc_case_timeline FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for authenticated users" ON soc_case_evidence FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for authenticated users" ON soc_playbooks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for authenticated users" ON soc_case_tasks FOR ALL USING (true) WITH CHECK (true);
