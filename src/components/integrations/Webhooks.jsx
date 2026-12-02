import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Plus, Trash2, Pause, Play, Zap, Globe, CheckCircle2, XCircle } from 'lucide-react';
import gsap from 'gsap';
import { db } from '../../localData';

const AVAILABLE_EVENTS = [
  { id: 'alert.created', label: 'Alert Created', desc: 'Fires when a new security alert is ingested.' },
  { id: 'alert.mitigated', label: 'Alert Mitigated', desc: 'Fires when an alert is marked as mitigated.' },
  { id: 'incident.created', label: 'Incident Created', desc: 'Fires when a new incident is correlated.' },
  { id: 'incident.resolved', label: 'Incident Resolved', desc: 'Fires when an incident is closed or contained.' },
  { id: 'rule.triggered', label: 'Rule Triggered', desc: 'Fires when a detection rule matches new telemetry.' }
];

const generateHmacSecret = () => {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return 'whsec_' + Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
};

const Webhooks = ({ orgName }) => {
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [revealedSecret, setRevealedSecret] = useState(null);
  const [creating, setCreating] = useState(false);
  const [testingId, setTestingId] = useState(null);
  const [testResults, setTestResults] = useState({});
  const [formData, setFormData] = useState({ endpoint_url: '', events: ['alert.created'] });
  const containerRef = useRef(null);

  useEffect(() => {
    fetchWebhooks();
  }, [orgName]);

  useEffect(() => {
    if (!loading && containerRef.current) {
      gsap.fromTo(containerRef.current.children,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power3.out' }
      );
    }
  }, [loading]);

  const fetchWebhooks = async () => {
    try {
      const { data, error } = await db
        .from('webhooks')
        .select('*')
        .eq('org_name', orgName)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setWebhooks(data || []);
    } catch (err) {
      console.error('Error fetching webhooks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const secret = generateHmacSecret();
      const payload = {
        org_name: orgName,
        endpoint_url: formData.endpoint_url,
        secret: secret,
        events: formData.events,
        status: 'ACTIVE',
        failure_count: 0
      };

      const { data, error } = await db.from('webhooks').insert([payload]).select().single();
      if (error) throw error;

      await db.from('integration_logs').insert([{
        org_name: orgName,
        event_type: 'WEBHOOK_CREATED',
        source: 'Dashboard',
        status_code: 201,
        details: `Webhook "${formData.endpoint_url}" registered for events: ${formData.events.join(', ')}`
      }]);

      setRevealedSecret(secret);
      setWebhooks([data, ...webhooks]);
      setShowCreate(false);
      setFormData({ endpoint_url: '', events: ['alert.created'] });

      window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Webhook registered successfully.' }));
    } catch (err) {
      console.error(err);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Error: ${err.message}` }));
    } finally {
      setCreating(false);
    }
  };

  const toggleEvent = (eventId) => {
    setFormData(prev => ({
      ...prev,
      events: prev.events.includes(eventId)
        ? prev.events.filter(e => e !== eventId)
        : [...prev.events, eventId]
    }));
  };

  const handleDelete = async (wh) => {
    try {
      const { error } = await db.from('webhooks').delete().eq('id', wh.id);
      if (error) throw error;
      setWebhooks(webhooks.filter(w => w.id !== wh.id));
      window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Webhook deleted.' }));
    } catch (err) {
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Error: ${err.message}` }));
    }
  };

  const handleTogglePause = async (wh) => {
    const newStatus = wh.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      const { error } = await db.from('webhooks').update({ status: newStatus }).eq('id', wh.id);
      if (error) throw error;
      setWebhooks(webhooks.map(w => w.id === wh.id ? { ...w, status: newStatus } : w));
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Webhook ${newStatus.toLowerCase()}.` }));
    } catch (err) {
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Error: ${err.message}` }));
    }
  };

  const handleTestWebhook = async (wh) => {
    setTestingId(wh.id);
    const startTime = performance.now();
    try {
      const response = await fetch(wh.endpoint_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'test.ping',
          timestamp: new Date().toISOString(),
          payload: { message: 'FyreWall webhook test delivery', org: orgName }
        }),
        mode: 'no-cors'
      });
      const latency = Math.round(performance.now() - startTime);
      setTestResults({ ...testResults, [wh.id]: { success: true, latency } });

      await db.from('integration_logs').insert([{
        org_name: orgName,
        event_type: 'WEBHOOK_DELIVERY',
        source: wh.endpoint_url,
        status_code: 200,
        details: `Test event delivered to ${wh.endpoint_url} (${latency}ms)`
      }]);
    } catch (err) {
      const latency = Math.round(performance.now() - startTime);
      setTestResults({ ...testResults, [wh.id]: { success: false, latency, message: err.message } });
    } finally {
      setTestingId(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'ACTIVE': return { bg: 'rgba(48, 209, 88, 0.1)', color: '#30D158' };
      case 'PAUSED': return { bg: 'rgba(255, 159, 10, 0.1)', color: '#FF9F0A' };
      case 'FAILED': return { bg: 'rgba(255, 69, 58, 0.1)', color: '#FF453A' };
      default: return { bg: 'rgba(152, 152, 157, 0.1)', color: '#98989D' };
    }
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40 }}>
      {/* HMAC Secret Reveal */}
      {revealedSecret && (
        <div style={{
          background: 'rgba(255, 159, 10, 0.05)', border: '1px solid rgba(255, 159, 10, 0.2)',
          borderRadius: 16, padding: 32, animation: 'slideUpFade 0.5s ease both'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: '#FF9F0A', fontSize: 16, fontWeight: 600 }}>
            <ShieldCheck size={18} /> Webhook Signing Secret — Copy It Now
          </div>
          <p style={{ color: '#FF453A', fontSize: 13, fontWeight: 500, marginBottom: 12 }}>
            ⚠ This secret is shown once. Use it to verify the X-FyreWall-Signature header on incoming requests.
          </p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <code style={{
              flex: 1, background: 'rgba(0,0,0,0.4)', padding: '14px 16px', borderRadius: 8,
              fontSize: 13, color: '#FF9F0A', fontFamily: '"SF Mono", monospace',
              border: '1px solid rgba(255, 159, 10, 0.2)', wordBreak: 'break-all'
            }}>
              {revealedSecret}
            </code>
            <button onClick={() => { navigator.clipboard.writeText(revealedSecret); window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Secret copied!' })); }}
              style={{ background: '#FF9F0A', color: '#000', border: 'none', padding: '12px 20px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
              Copy Secret
            </button>
          </div>
          <button onClick={() => setRevealedSecret(null)}
            style={{ marginTop: 12, background: 'transparent', color: '#98989D', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
            Dismiss — I have saved the secret
          </button>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Webhooks</h1>
          <p style={{ color: '#98989D', fontSize: 15 }}>Register outbound endpoints to receive real-time security event delivery.</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)}
          style={{
            background: '#0A84FF', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8,
            fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
          }}
          onMouseOver={(e) => e.currentTarget.style.background = '#0070DF'}
          onMouseOut={(e) => e.currentTarget.style.background = '#0A84FF'}>
          <Plus size={16} /> Add Webhook
        </button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <div style={{
          background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 32,
          animation: 'slideUpFade 0.4s ease both'
        }}>
          <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 24px 0' }}>Register Webhook Endpoint</h3>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600, textTransform: 'uppercase' }}>Endpoint URL</label>
              <input type="url" value={formData.endpoint_url} onChange={(e) => setFormData({ ...formData, endpoint_url: e.target.value })}
                placeholder="https://your-app.com/api/fyrewall-webhook"
                style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 16px', borderRadius: 8, fontSize: 14, fontFamily: '"SF Mono", monospace' }}
                required />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600, textTransform: 'uppercase' }}>Subscribe to Events</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
                {AVAILABLE_EVENTS.map(evt => (
                  <div key={evt.id} onClick={() => toggleEvent(evt.id)}
                    style={{
                      background: formData.events.includes(evt.id) ? 'rgba(10, 132, 255, 0.1)' : 'rgba(255,255,255,0.03)',
                      border: formData.events.includes(evt.id) ? '1px solid rgba(10, 132, 255, 0.3)' : '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 8, padding: '12px', cursor: 'pointer', transition: 'all 0.2s'
                    }}>
                    <div style={{ color: formData.events.includes(evt.id) ? '#0A84FF' : '#D1D1D6', fontSize: 13, fontWeight: 600 }}>{evt.label}</div>
                    <div style={{ color: '#98989D', fontSize: 11, marginTop: 4 }}>{evt.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button type="button" onClick={() => setShowCreate(false)}
                style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '10px 20px', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button type="submit" disabled={creating}
                style={{ background: '#0A84FF', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 600, cursor: creating ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Globe size={14} /> {creating ? 'Registering...' : 'Register Endpoint'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Webhook List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#98989D' }}>Loading webhooks...</div>
        ) : webhooks.length === 0 ? (
          <div style={{
            background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16,
            padding: 60, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center'
          }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(10, 132, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Globe size={32} color="#0A84FF" />
            </div>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No Webhooks</h3>
            <p style={{ color: '#98989D', fontSize: 14 }}>Register an endpoint to receive real-time event delivery.</p>
          </div>
        ) : (
          webhooks.map((wh) => {
            const ss = getStatusStyle(wh.status);
            const result = testResults[wh.id];
            return (
              <div key={wh.id} style={{
                background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 24
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ background: ss.bg, color: ss.color, padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>{wh.status}</span>
                    <code style={{ color: '#fff', fontSize: 14, fontFamily: '"SF Mono", monospace' }}>{wh.endpoint_url}</code>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => handleTestWebhook(wh)} disabled={testingId === wh.id}
                      style={{ background: 'rgba(48, 209, 88, 0.1)', color: '#30D158', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Zap size={12} /> {testingId === wh.id ? 'Sending...' : 'Test'}
                    </button>
                    <button onClick={() => handleTogglePause(wh)}
                      style={{ background: 'rgba(255,255,255,0.05)', color: '#D1D1D6', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                      {wh.status === 'ACTIVE' ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Resume</>}
                    </button>
                    <button onClick={() => handleDelete(wh)}
                      style={{ background: 'rgba(255, 69, 58, 0.1)', color: '#FF453A', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  {(wh.events || []).map(ev => (
                    <span key={ev} style={{ background: 'rgba(255,255,255,0.05)', color: '#D1D1D6', padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 500 }}>{ev}</span>
                  ))}
                </div>

                {result && (
                  <div style={{
                    marginTop: 12, padding: '10px 14px', borderRadius: 8,
                    background: result.success ? 'rgba(48, 209, 88, 0.05)' : 'rgba(255, 69, 58, 0.05)',
                    border: '1px solid ' + (result.success ? 'rgba(48, 209, 88, 0.15)' : 'rgba(255, 69, 58, 0.15)'),
                    display: 'flex', alignItems: 'center', gap: 8, fontSize: 13
                  }}>
                    {result.success ? <CheckCircle2 size={14} color="#30D158" /> : <XCircle size={14} color="#FF453A" />}
                    <span style={{ color: result.success ? '#30D158' : '#FF453A', fontWeight: 600 }}>
                      {result.success ? `Delivered (${result.latency}ms)` : `Failed: ${result.message}`}
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Webhooks;
