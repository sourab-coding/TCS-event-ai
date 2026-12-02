-- ==========================================
-- AUTONOMOUS SOC ARCHITECTURE SCHEMA UPGRADE
-- ==========================================

-- 2. INVESTIGATIONS TABLE (Hypothesis-Driven SOC Loop)
CREATE TABLE IF NOT EXISTS public.investigations (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    org_name VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'ACTIVE', -- ACTIVE, VERIFYING, RESOLVED, ESCALATED
    hypotheses JSONB DEFAULT '[]'::jsonb, -- Array of strings/objects
    evidence_collected JSONB DEFAULT '[]'::jsonb, -- Array of telemetry hits
    root_cause_analysis TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);
ALTER TABLE public.investigations DISABLE ROW LEVEL SECURITY;

-- 3. LINK ALERTS TO INVESTIGATIONS
ALTER TABLE public.security_alerts 
ADD COLUMN IF NOT EXISTS investigation_id UUID REFERENCES public.investigations(id) ON DELETE CASCADE;

-- 4. LINK MITIGATION ACTIONS TO INVESTIGATIONS
ALTER TABLE public.mitigation_actions 
ADD COLUMN IF NOT EXISTS investigation_id UUID REFERENCES public.investigations(id) ON DELETE CASCADE;
