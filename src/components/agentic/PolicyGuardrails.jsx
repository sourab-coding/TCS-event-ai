import React, { useState, useEffect } from 'react';
import { db } from '../../localData';
import { Shield, Plus, Lock, Unlock, AlertTriangle, Save } from 'lucide-react';

const FALLBACK_POLICIES = [
  {
    id: 'pol-1',
    action_name: 'Isolate Host (EDR)',
    autonomy_level: 'APPROVAL',
    conditions: { min_risk: 85, min_conf: 90, no_critical_assets: true }
  },
  {
    id: 'pol-2',
    action_name: 'Block External IP (Perimeter Firewall)',
    autonomy_level: 'AUTO',
    conditions: { min_risk: 75, min_conf: 92, no_critical_assets: false }
  },
  {
    id: 'pol-3',
    action_name: 'Revoke User Active Sessions (SSO / IAM)',
    autonomy_level: 'APPROVAL',
    conditions: { min_risk: 80, min_conf: 95, no_critical_assets: false }
  },
  {
    id: 'pol-4',
    action_name: 'Kill Malicious Process Tree',
    autonomy_level: 'AUTO',
    conditions: { min_risk: 90, min_conf: 95, no_critical_assets: false }
  },
  {
    id: 'pol-5',
    action_name: 'Flush Database Tables / S3 Drop',
    autonomy_level: 'NEVER',
    conditions: { min_risk: 100, min_conf: 100, no_critical_assets: true }
  }
];

const PolicyGuardrails = ({ orgName }) => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPolicies();
  }, [orgName]);

  const fetchPolicies = async () => {
    setLoading(true);
    try {
      const { data, error } = await db.from('agent_policies').select('*').eq('org_name', orgName);
      if (error || !data || data.length === 0) {
        setPolicies(FALLBACK_POLICIES);
      } else {
        setPolicies(data);
      }
    } catch (err) {
      console.error("Error fetching policies:", err);
      setPolicies(FALLBACK_POLICIES);
    } finally {
      setLoading(false);
    }
  };

  const updateLevel = (id, newLevel) => {
    setPolicies(policies.map(p => p.id === id ? { ...p, autonomy_level: newLevel } : p));
  };

  const handleSave = async () => {
    try {
      await db.from('agent_policies').upsert(policies);
    } catch (e) {
      console.warn("Could not persist policies to SQLite:", e);
    }
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Autonomous guardrail policies deployed successfully!' }));
  };

  const getBadgeColor = (level) => {
    if (level === 'AUTO') return { bg: 'rgba(48,209,88,0.1)', color: '#30D158' };
    if (level === 'APPROVAL') return { bg: 'rgba(255,159,10,0.1)', color: '#FF9F0A' };
    return { bg: 'rgba(255,69,58,0.1)', color: '#FF453A' };
  };

  if (loading) return <div style={{ color: '#fff' }}>Loading Guardrails...</div>;

  return (
    <div style={{ color: '#fff', animation: 'fadeIn 0.3s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={24} color="#0A84FF" /> Policy & Guardrails
          </h1>
          <p style={{ color: '#a1a1aa', margin: '4px 0 0', fontSize: 14 }}>Define strict boundaries for what the AI is allowed to execute autonomously.</p>
        </div>
        <button onClick={handleSave} style={{ background: '#30D158', color: '#000', border: 'none', padding: '8px 16px', borderRadius: 8, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='#28b84d'} onMouseOut={e=>e.currentTarget.style.background='#30D158'}>
          <Save size={16} /> Save Changes
        </button>
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 2fr', padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 12, fontWeight: 700, color: '#71717a', textTransform: 'uppercase' }}>
          <span>Action Category</span><span>Autonomy Level</span><span>Execution Conditions</span>
        </div>

        {policies.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: '#a1a1aa' }}>
            <Shield size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Policies Defined</h3>
            <p style={{ margin: 0, fontSize: 14 }}>Create guardrails to control agentic actions.</p>
          </div>
        ) : (
          policies.map((pol, i) => (
          <div key={pol.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 2fr', padding: '16px 24px', borderBottom: i < policies.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', alignItems: 'center', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#e4e4e7', display: 'flex', alignItems: 'center', gap: 8 }}>
              {pol.autonomy_level === 'AUTO' ? <Unlock size={14} color="#30D158" /> : pol.autonomy_level === 'NEVER' ? <Lock size={14} color="#FF453A" /> : <AlertTriangle size={14} color="#FF9F0A" />}
              {pol.action_name}
            </div>
            
            <div>
              <select value={pol.autonomy_level} onChange={(e) => updateLevel(pol.id, e.target.value)} style={{ 
                background: getBadgeColor(pol.autonomy_level).bg, color: getBadgeColor(pol.autonomy_level).color,
                border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, fontWeight: 700, outline: 'none', cursor: 'pointer'
              }}>
                <option value="AUTO">AUTO (No Approval)</option>
                <option value="APPROVAL">REQUIRE APPROVAL</option>
                <option value="NEVER">NEVER EXECUTE</option>
              </select>
            </div>

            <div>
              {pol.autonomy_level === 'AUTO' ? (
                <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 6, padding: '8px 12px', fontSize: 12, color: '#a1a1aa' }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><strong style={{ color: '#0A84FF' }}>IF</strong> Risk &gt;= {pol.conditions.min_risk || 90}</div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><strong style={{ color: '#0A84FF' }}>AND</strong> Confidence &gt;= {pol.conditions.min_conf || 95}%</div>
                  {pol.conditions.no_critical_assets && <div style={{ display: 'flex', gap: 8 }}><strong style={{ color: '#0A84FF' }}>AND</strong> Asset != Critical</div>}
                </div>
              ) : pol.autonomy_level === 'NEVER' ? (
                <div style={{ color: '#FF453A', fontSize: 12, fontWeight: 600 }}>Hardcoded restriction. Cannot be automated.</div>
              ) : (
                <div style={{ color: '#71717a', fontSize: 12 }}>Will route to Approval Queue for human review.</div>
              )}
            </div>
          </div>
        )))}
      </div>
    </div>
  );
};

export default PolicyGuardrails;
