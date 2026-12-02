import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Cloud, Search, ArrowRight, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function ConfigurationDrift({ orgName }) {
  const [driftEvents, setDriftEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/drift?org_name=${encodeURIComponent(orgName)}`)
      .then(res => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then(fetchedData => {
        setDriftEvents(fetchedData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch drift events:", err);
        setDriftEvents([]);
        setLoading(false);
      });
  }, [orgName]);

  const handleEnforceBaseline = async () => {
    try {
      const res = await apiFetch(`http://localhost:8011/api/security-posture/drift/enforce`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ org_name: orgName })
      });
      if (!res.ok) throw new Error("API error");
      const result = await res.json();
      if (result.drift_events) {
        setDriftEvents(result.drift_events);
      } else {
        // Optimistic local update if API returns success without data
        const reverted = driftEvents.map(event => {
          if (!event.is_approved) {
            return {
              ...event,
              current_state: event.previous_state,
              is_approved: true,
              change_actor: 'SYSTEM_ENFORCER'
            };
          }
          return event;
        });
        setDriftEvents(reverted);
      }
      window.dispatchEvent(new CustomEvent('show-toast', { detail: "Baseline successfully enforced! All configuration drifts have been reverted." }));
    } catch (err) {
      console.error(err);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: "Failed to enforce baseline: " + (err.message || "Unknown error") }));
    }
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Configuration Drift</h1>
          <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Detect and revert unapproved configuration changes across your environment.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} color="#71717a" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input type="text" placeholder="Search assets or keys..." style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 12px 8px 36px', borderRadius: 8, fontSize: 13, outline: 'none', width: 240 }} />
          </div>
          <button onClick={handleEnforceBaseline} style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(59, 130, 246, 0.2)'} onMouseOut={e=>e.currentTarget.style.background='rgba(59, 130, 246, 0.1)'}>Enforce Baseline</button>
        </div>
      </div>

      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, overflow: 'hidden' }}>
        
        {/* Table Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 3fr 1fr 1fr', gap: 16, padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#71717a', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          <div>Asset</div>
          <div>Configuration Key</div>
          <div>State Drift</div>
          <div>Change Actor</div>
          <div>Status</div>
        </div>

        {/* Table Body */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading drift events...</div>
        ) : driftEvents.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>No drift detected. Environments are compliant.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {driftEvents.map((event, idx) => (
              <div key={event.id} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 3fr 1fr 1fr', gap: 16, padding: '20px 24px', borderBottom: idx === driftEvents.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)', alignItems: 'center' }}>
                
                <div style={{ color: '#e4e4e7', fontSize: 14, fontWeight: 500, fontFamily: '"JetBrains Mono", monospace' }}>
                  {event.asset_id}
                </div>
                
                <div style={{ color: '#a1a1aa', fontSize: 13, wordBreak: 'break-all' }}>
                  {event.config_key}
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: '"JetBrains Mono", monospace', fontSize: 13 }}>
                  <div style={{ background: 'rgba(161, 161, 170, 0.1)', color: '#a1a1aa', padding: '4px 8px', borderRadius: 4, textDecoration: 'line-through' }}>
                    {event.previous_state}
                  </div>
                  <ArrowRight size={14} color="#71717a" />
                  <div style={{ background: event.is_approved ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: event.is_approved ? '#10b981' : '#ef4444', padding: '4px 8px', borderRadius: 4 }}>
                    {event.current_state}
                  </div>
                </div>
                
                <div style={{ color: '#e4e4e7', fontSize: 13 }}>
                  {event.change_actor}
                  <div style={{ color: '#71717a', fontSize: 11, marginTop: 4 }}>{new Date(event.changed_at).toLocaleDateString()}</div>
                </div>
                
                <div>
                  {event.is_approved ? (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#10b981', fontSize: 12, fontWeight: 600 }}>
                      <CheckCircle2 size={14} /> Approved
                    </div>
                  ) : (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#ef4444', fontSize: 12, fontWeight: 600 }}>
                      <ShieldAlert size={14} /> Unapproved
                    </div>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
