import React, { useState, useEffect } from 'react';
import { db } from '../../localData';
import { BookOpen, Plus, Zap, Shield, ToggleLeft, ToggleRight } from 'lucide-react';

const FALLBACK_PLAYBOOKS = [
  {
    id: 'pb-01',
    name: 'Auto-Block High Confidence External Attackers',
    description: 'Pushes perimeter firewall drops when AI confidence exceeds 95% and threat matches known exploit attempts.',
    trigger_condition: { metric: 'confidence_score', operator: '>=', value: 0.95 },
    action_webhook_url: 'https://api.fyrewall.local/webhooks/block-ip',
    requires_approval: false,
    is_active: true
  },
  {
    id: 'pb-02',
    name: 'Ransomware Endpoint Rapid Quarantine',
    description: 'Immediately cuts network adapter connection via EDR connector upon canary honeyfile modification detection.',
    trigger_condition: { event: 'RANSOMWARE_CANARY_ALERT', severity: 'CRITICAL' },
    action_webhook_url: 'https://api.fyrewall.local/webhooks/isolate-host',
    requires_approval: false,
    is_active: true
  },
  {
    id: 'pb-03',
    name: 'Privileged Credential Revocation & Password Reset',
    description: 'Revokes Active Directory Kerberos TGT and forces password reset for accounts exhibiting abnormal lateral hops.',
    trigger_condition: { tactic: 'CREDENTIAL_DUMPING', confidence_score: 0.90 },
    action_webhook_url: 'https://api.fyrewall.local/webhooks/revoke-iam',
    requires_approval: true,
    is_active: true
  }
];

const PlaybookEngine = ({ orgName }) => {
  const [playbooks, setPlaybooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlaybooks();
  }, [orgName]);

  const fetchPlaybooks = async () => {
    try {
      const { data, error } = await db
        .from('agent_playbooks')
        .select('*')
        .eq('org_name', orgName)
        .order('created_at', { ascending: false });
        
      if (error || !data || data.length === 0) {
        setPlaybooks(FALLBACK_PLAYBOOKS);
      } else {
        setPlaybooks(data);
      }
    } catch (err) {
      console.error('Error fetching playbooks:', err);
      setPlaybooks(FALLBACK_PLAYBOOKS);
    } finally {
      setLoading(false);
    }
  };

  const togglePlaybook = async (id, currentStatus) => {
    try {
      await db
        .from('agent_playbooks')
        .update({ is_active: !currentStatus })
        .eq('id', id);
    } catch (err) {
      console.warn('Error toggling playbook in DB:', err);
    }
    setPlaybooks(playbooks.map(p => p.id === id ? { ...p, is_active: !currentStatus } : p));
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Playbook ${!currentStatus ? 'activated' : 'deactivated'}.` }));
  };

  const handleCreatePlaybook = async () => {
    const newPlaybook = {
      id: `pb-${Date.now()}`,
      org_name: orgName,
      name: `Custom Automated Response Playbook #${playbooks.length + 1}`,
      description: 'Custom trigger configured for zero-day defense and automated SOAR webhook dispatch.',
      trigger_condition: { metric: 'confidence_score', operator: '>=', value: 0.90 },
      action_webhook_url: 'https://api.fyrewall.local/webhooks/custom-remediation',
      requires_approval: false,
      is_active: true
    };
    try {
      await db.from('agent_playbooks').insert(newPlaybook);
    } catch (err) {
      console.warn('Error inserting playbook into DB:', err);
    }
    setPlaybooks(prev => [newPlaybook, ...prev]);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'New playbook created and activated!' }));
  };

  if (loading) return <div style={{ color: '#98989D' }}>Loading Playbook Engine...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.6s ease both' }}>
      <div>
        <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Agentic Mitigation</h1>
        <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400 }}>Autonomous SOC threat analysis and playbook execution.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 8px 0', color: '#fff', display: 'flex', alignItems: 'center', gap: 12 }}>
            <BookOpen size={20} color="#0A84FF" /> Playbook Engine
          </h2>
          <p style={{ color: '#98989D', margin: 0, fontSize: 14 }}>Define the exact Webhooks and Triggers the AI uses to execute mitigations.</p>
        </div>
        <button 
          onClick={handleCreatePlaybook}
          style={{
            background: '#0A84FF', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8,
            fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', transition: '0.2s'
          }}
          onMouseOver={e => e.currentTarget.style.background = '#0071E3'}
          onMouseOut={e => e.currentTarget.style.background = '#0A84FF'}
        >
          <Plus size={16} /> Create Playbook
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {playbooks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', background: 'rgba(28, 28, 30, 0.4)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.04)' }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(10, 132, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto' }}>
              <Zap size={32} color="#0A84FF" />
            </div>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No Playbooks Configured</h3>
            <p style={{ color: '#98989D', fontSize: 14 }}>Create your first playbook to wire the AI to your internal tools (n8n, APIs).</p>
          </div>
        ) : (
          playbooks.map(pb => (
            <div key={pb.id} style={{
              background: 'rgba(28, 28, 30, 0.4)', border: '1px solid rgba(255,255,255,0.04)',
              borderRadius: 12, padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Shield size={18} color="#0A84FF" />
                  <span style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>{pb.name}</span>
                  {pb.requires_approval && (
                    <span style={{ background: 'rgba(255, 159, 10, 0.1)', color: '#FF9F0A', fontSize: 11, padding: '2px 8px', borderRadius: 12, fontWeight: 700 }}>
                      Requires Approval
                    </span>
                  )}
                </div>
                <div style={{ color: '#98989D', fontSize: 14 }}>{pb.description}</div>
                <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                  <div style={{ color: '#98989D', fontSize: 12 }}>
                    Trigger: <code style={{ background: '#09090b', padding: '2px 6px', borderRadius: 4, color: '#D1D1D6' }}>{JSON.stringify(pb.trigger_condition)}</code>
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <button onClick={() => togglePlaybook(pb.id, pb.is_active)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  {pb.is_active ? <ToggleRight size={36} color="#30D158" /> : <ToggleLeft size={36} color="#98989D" />}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PlaybookEngine;
