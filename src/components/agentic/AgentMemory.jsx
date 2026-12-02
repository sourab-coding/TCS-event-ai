import React, { useState } from 'react';
import { Database, Search, History, Plus, ShieldCheck, CheckCircle2, Trash2, Cpu, Filter, Zap, Tag } from 'lucide-react';

const INITIAL_MEMORIES = [
  {
    id: 'mem-1',
    category: 'BASELINE',
    entity: 'prod-customer-db.internal',
    title: 'Nightly PostgreSQL Backup Routine Baseline',
    detail: 'Automated backup script invoking pg_dumpall over internal socket at 02:00 UTC under service account svc_backup. Normal I/O spike of 850 MB/s expected.',
    confidence: 99.4,
    created_at: '2026-10-10T02:00:00Z',
    hits_saved: 42,
    is_active: true
  },
  {
    id: 'mem-2',
    category: 'SUPPRESSION',
    entity: '10.0.4.88 (Ansible Runner)',
    title: 'Internal Subnet Port Audit Scanner',
    detail: 'Routine weekly network discovery scan initiated by platform automation across VPC 10.0.0.0/16 on TCP ports 22, 80, 443, 8080. Suppressed to eliminate SIEM noise.',
    confidence: 98.2,
    created_at: '2026-10-08T14:30:00Z',
    hits_saved: 128,
    is_active: true
  },
  {
    id: 'mem-3',
    category: 'FEEDBACK',
    entity: 'tailscale-jumpbox-01',
    title: 'Analyst-Verified Developer SSH Maintenance Window',
    detail: 'Confirmed authorized maintenance connection via WireGuard VPN during change request CR-8821. Analyst overridden threat classification to BENIGN.',
    confidence: 96.0,
    created_at: '2026-10-11T18:15:00Z',
    hits_saved: 14,
    is_active: true
  },
  {
    id: 'mem-4',
    category: 'BASELINE',
    entity: 'k8s-ingress-gateway.prod',
    title: 'Flash Sale HTTP/2 Traffic Burst Profile',
    detail: 'Load balancer handles legitimate traffic spikes up to 18,000 RPS without DDoS mitigation trigger when origin geo matches domestic consumer CDN cache.',
    confidence: 94.7,
    created_at: '2026-10-05T09:00:00Z',
    hits_saved: 67,
    is_active: true
  },
  {
    id: 'mem-5',
    category: 'SUPPRESSION',
    entity: 'datadog-synthetics-agent',
    title: 'External Global API Health Check Pings',
    detail: 'Continuous health check probes hitting /v1/healthz from Datadog edge locations every 30 seconds. Excluded from brute-force access tracking.',
    confidence: 99.9,
    created_at: '2026-10-01T12:00:00Z',
    hits_saved: 2450,
    is_active: true
  }
];

const AgentMemory = ({ orgName = 'FyreWall Demo' }) => {
  const [memories, setMemories] = useState(INITIAL_MEMORIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [isAdding, setIsAdding] = useState(false);
  const [newMemory, setNewMemory] = useState({
    entity: '',
    title: '',
    detail: '',
    category: 'BASELINE'
  });

  const filteredMemories = memories.filter(item => {
    const matchesCat = activeCategory === 'ALL' || item.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || 
      item.entity.toLowerCase().includes(q) || 
      item.title.toLowerCase().includes(q) || 
      item.detail.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const handleToggle = (id) => {
    setMemories(prev => prev.map(m => m.id === id ? { ...m, is_active: !m.is_active } : m));
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Agent memory state updated.' }));
  };

  const handleDelete = (id) => {
    setMemories(prev => prev.filter(m => m.id !== id));
    window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Memory entry purged from AI bank.' }));
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newMemory.entity || !newMemory.title) return;

    const entry = {
      id: `mem-${Date.now()}`,
      category: newMemory.category,
      entity: newMemory.entity,
      title: newMemory.title,
      detail: newMemory.detail || 'Manual baseline documented by SOC analyst.',
      confidence: 95.0,
      created_at: new Date().toISOString(),
      hits_saved: 0,
      is_active: true
    };

    setMemories([entry, ...memories]);
    setIsAdding(false);
    setNewMemory({ entity: '', title: '', detail: '', category: 'BASELINE' });
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Learned memory saved for ${entry.entity}!` }));
  };

  const totalHits = memories.reduce((acc, curr) => acc + (curr.hits_saved || 0), 0);
  const baselineCount = memories.filter(m => m.category === 'BASELINE').length;
  const suppressionCount = memories.filter(m => m.category === 'SUPPRESSION').length;

  return (
    <div style={{ color: '#fff', animation: 'fadeIn 0.3s' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Database size={24} color="#0A84FF" /> Agent Memory Bank
          </h1>
          <p style={{ color: '#a1a1aa', margin: '4px 0 0', fontSize: 14 }}>
            Historical episodic and semantic baselines used by the AI agent to suppress false positives and preserve verified entity context.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          style={{
            background: '#0A84FF', color: '#fff', border: 'none', padding: '10px 18px',
            borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.2s'
          }}
          onMouseOver={e => e.currentTarget.style.background = '#0070DF'}
          onMouseOut={e => e.currentTarget.style.background = '#0A84FF'}
        >
          <Plus size={16} /> Add Memory Rule
        </button>
      </div>

      {/* Top Metrics Banner */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 18 }}>
          <div style={{ color: '#71717a', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>Total Memories</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#fff' }}>{memories.length}</div>
          <div style={{ color: '#30D158', fontSize: 12, marginTop: 4 }}>Preserved across agent reboots</div>
        </div>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 18 }}>
          <div style={{ color: '#71717a', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>Entity Baselines</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#0A84FF' }}>{baselineCount}</div>
          <div style={{ color: '#a1a1aa', fontSize: 12, marginTop: 4 }}>Normal behavior profiles</div>
        </div>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 18 }}>
          <div style={{ color: '#71717a', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>Suppression Rules</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#FF9F0A' }}>{suppressionCount}</div>
          <div style={{ color: '#a1a1aa', fontSize: 12, marginTop: 4 }}>Noise reduction active</div>
        </div>
        <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 18 }}>
          <div style={{ color: '#71717a', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>Alerts Suppressed</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#30D158' }}>{totalHits.toLocaleString()}</div>
          <div style={{ color: '#a1a1aa', fontSize: 12, marginTop: 4 }}>Hours of triage saved</div>
        </div>
      </div>

      {/* Inline Form to Add Memory Rule */}
      {isAdding && (
        <form onSubmit={handleAddSubmit} style={{ background: '#18181b', border: '1px solid rgba(10, 132, 255, 0.3)', borderRadius: 12, padding: 20, marginBottom: 24, animation: 'fadeIn 0.2s' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: 16, fontWeight: 700, color: '#fff' }}>Teach Agent New Entity Baseline / Suppression Rule</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 6 }}>Entity Identifier (Hostname, IP, Service)</label>
              <input
                type="text"
                placeholder="e.g. prod-auth-gateway.internal"
                value={newMemory.entity}
                onChange={e => setNewMemory({ ...newMemory, entity: e.target.value })}
                required
                style={{ width: '100%', background: '#09090b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px 14px', borderRadius: 8, fontSize: 13, outline: 'none' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 6 }}>Memory Type</label>
              <select
                value={newMemory.category}
                onChange={e => setNewMemory({ ...newMemory, category: e.target.value })}
                style={{ width: '100%', background: '#09090b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px 14px', borderRadius: 8, fontSize: 13, outline: 'none' }}
              >
                <option value="BASELINE">Baseline Pattern</option>
                <option value="SUPPRESSION">Noise Suppression</option>
                <option value="FEEDBACK">Analyst Feedback</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 6 }}>Rule Summary</label>
              <input
                type="text"
                placeholder="e.g. Authorized Nightly Database Backup Cron"
                value={newMemory.title}
                onChange={e => setNewMemory({ ...newMemory, title: e.target.value })}
                required
                style={{ width: '100%', background: '#09090b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px 14px', borderRadius: 8, fontSize: 13, outline: 'none' }}
              />
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 6 }}>Context Details (Reasoning & Operational Scope)</label>
            <textarea
              rows={2}
              placeholder="Explain why this behavior is expected and under which conditions the AI should bypass triage..."
              value={newMemory.detail}
              onChange={e => setNewMemory({ ...newMemory, detail: e.target.value })}
              style={{ width: '100%', background: '#09090b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px 14px', borderRadius: 8, fontSize: 13, outline: 'none', resize: 'vertical' }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#a1a1aa', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{ background: '#30D158', border: 'none', color: '#000', padding: '8px 20px', borderRadius: 8, fontWeight: 700, cursor: 'pointer', fontSize: 13 }}
            >
              Commit to AI Memory
            </button>
          </div>
        </form>
      )}

      {/* Main Container */}
      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 24 }}>
        {/* Search & Category Filter */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 14px', borderRadius: 8, flex: 1 }}>
            <Search size={16} color="#71717a" />
            <input
              type="text"
              placeholder="Search memories by entity, IP, keywords..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', fontSize: 14, width: '100%' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 6, background: 'rgba(0,0,0,0.3)', padding: 4, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)' }}>
            {['ALL', 'BASELINE', 'SUPPRESSION', 'FEEDBACK'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  background: activeCategory === cat ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: activeCategory === cat ? '#fff' : '#71717a',
                  border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                  cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Memory List */}
        {filteredMemories.length === 0 ? (
          <div style={{ padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <History size={48} color="#71717a" style={{ opacity: 0.3, marginBottom: 16 }} />
            <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>No Matching Memories Found</h3>
            <p style={{ color: '#a1a1aa', textAlign: 'center', maxWidth: 400, fontSize: 14 }}>
              Try adjusting your search criteria or add a new baseline for your monitored hosts.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredMemories.map(item => {
              const catColor = item.category === 'BASELINE' ? '#0A84FF' : (item.category === 'SUPPRESSION' ? '#FF9F0A' : '#30D158');
              return (
                <div
                  key={item.id}
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    borderRadius: 10,
                    padding: 18,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 16,
                    opacity: item.is_active ? 1 : 0.6,
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <span style={{ background: `${catColor}15`, color: catColor, border: `1px solid ${catColor}30`, fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>
                        {item.category}
                      </span>
                      <span style={{ color: '#fff', fontSize: 15, fontWeight: 700 }}>
                        {item.title}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <Tag size={13} color="#71717a" />
                      <code style={{ background: 'rgba(0,0,0,0.4)', color: '#0A84FF', padding: '2px 6px', borderRadius: 4, fontSize: 12, fontFamily: '"SF Mono", monospace' }}>
                        {item.entity}
                      </code>
                      <span style={{ color: '#71717a', fontSize: 12 }}>• Established {new Date(item.created_at).toLocaleDateString()}</span>
                    </div>

                    <p style={{ margin: 0, color: '#a1a1aa', fontSize: 13, lineHeight: 1.5 }}>
                      {item.detail}
                    </p>

                    <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 12, color: '#71717a' }}>
                      <span>AI Confidence: <strong style={{ color: '#30D158' }}>{item.confidence}%</strong></span>
                      <span>Noise Suppressed: <strong style={{ color: '#fff' }}>{item.hits_saved} incidents</strong></span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      onClick={() => handleToggle(item.id)}
                      style={{
                        background: item.is_active ? 'rgba(48,209,88,0.1)' : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${item.is_active ? 'rgba(48,209,88,0.3)' : 'rgba(255,255,255,0.1)'}`,
                        color: item.is_active ? '#30D158' : '#71717a',
                        padding: '6px 12px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer'
                      }}
                    >
                      {item.is_active ? 'ACTIVE' : 'PAUSED'}
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      style={{
                        background: 'transparent', border: 'none', color: '#71717a',
                        padding: 6, borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center'
                      }}
                      title="Delete memory"
                      onMouseOver={e => e.currentTarget.style.color = '#FF453A'}
                      onMouseOut={e => e.currentTarget.style.color = '#71717a'}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentMemory;
