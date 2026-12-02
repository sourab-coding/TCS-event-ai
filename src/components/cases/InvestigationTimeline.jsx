import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { Clock, Activity, ShieldAlert, Zap, Edit3, Send, CheckCircle2 } from 'lucide-react';

const InvestigationTimeline = ({ caseId }) => {
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (caseId) fetchTimeline();
    
    const handleRefresh = () => fetchTimeline();
    window.addEventListener('refresh-timeline', handleRefresh);
    return () => window.removeEventListener('refresh-timeline', handleRefresh);
  }, [caseId]);

  const fetchTimeline = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`http://localhost:8011/api/cases/${caseId}/timeline`);
      if (res.ok) {
        setTimeline(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const addNote = async () => {
    if (!note.trim()) return;
    try {
      const res = await apiFetch(`http://localhost:8011/api/cases/${caseId}/timeline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'Analyst Note',
          event_description: note,
          author: 'SOC Analyst',
          metadata: {}
        })
      });
      if (res.ok) {
        setNote('');
        fetchTimeline();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'Alert': return <ShieldAlert size={14} color="#ef4444" />;
      case 'System Action': return <Zap size={14} color="#0A84FF" />;
      case 'Analyst Note': return <Edit3 size={14} color="#eab308" />;
      case 'Resolution': return <CheckCircle2 size={14} color="#10b981" />;
      default: return <Activity size={14} color="#a1a1aa" />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      
      {/* Add Note Bar */}
      <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, display: 'flex', gap: 12 }}>
        <input 
          type="text"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Add an investigation note or update..."
          style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: 14 }}
          onKeyDown={e => e.key === 'Enter' && addNote()}
        />
        <button 
          onClick={addNote}
          style={{ background: 'rgba(10,132,255,0.1)', border: '1px solid rgba(10,132,255,0.2)', color: '#0A84FF', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
        >
          <Send size={14} /> Post
        </button>
      </div>

      {loading ? (
        <div style={{ color: '#a1a1aa', padding: 20 }}>Loading timeline...</div>
      ) : timeline.length === 0 ? (
        <div style={{ color: '#a1a1aa', padding: 40, textAlign: 'center', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: 12 }}>
          No timeline events yet. Add a note to start the investigation audit trail.
        </div>
      ) : (
        <div style={{ position: 'relative', paddingLeft: 20 }}>
          {/* Vertical Line */}
          <div style={{ position: 'absolute', top: 16, bottom: 0, left: 27, width: 2, background: 'rgba(255,255,255,0.05)' }} />
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {timeline.map((event, idx) => (
              <div key={event.id || idx} style={{ display: 'flex', gap: 16, position: 'relative' }}>
                <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#121214', border: '2px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 4, zIndex: 1 }}>
                  {/* Dot */}
                </div>
                
                <div style={{ flex: 1, background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {getEventIcon(event.event_type)}
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{event.event_type}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#a1a1aa' }}>
                      <Clock size={12} /> {new Date(event.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ fontSize: 14, color: '#e4e4e7', lineHeight: 1.5 }}>
                    {event.event_description}
                  </div>
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: 11, color: '#71717a' }}>
                    Author: {event.author}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default InvestigationTimeline;
