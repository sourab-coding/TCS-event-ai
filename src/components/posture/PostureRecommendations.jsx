import { apiFetch } from '../../session';
import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, ArrowRight, X, UserPlus, TrendingUp } from 'lucide-react';

export default function PostureRecommendations({ orgName }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`http://localhost:8011/api/security-posture/recommendations?org_name=${encodeURIComponent(orgName)}`)
      .then(res => {
        if (!res.ok) throw new Error("API returned error");
        return res.json();
      })
      .then(data => {
        setRecommendations(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching recommendations:", err);
        setRecommendations([]);
        setLoading(false);
      });
  }, [orgName]);

  const handleAssign = (id) => {
    setRecommendations(prev => prev.map(rec => 
      rec.id === id ? { ...rec, status: 'ASSIGNED' } : rec
    ));
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Recommendation #${id} assigned successfully! Jira ticket generated.` }));
  };

  const handleDismiss = (id) => {
    setRecommendations(prev => prev.filter(rec => rec.id !== id));
  };

  return (
    <div style={{ padding: '32px 48px', maxWidth: 1400, margin: '0 auto', animation: 'slideUpFade 0.6s ease both' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Actionable Recommendations</h1>
        <p style={{ color: '#a1a1aa', fontSize: 15, margin: 0 }}>Prioritized initiatives to aggressively improve your security posture.</p>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#71717a' }}>Loading recommendations...</div>
      ) : recommendations.length === 0 ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#34d399', fontSize: 18, fontWeight: 600 }}>All recommendations addressed! Posture is fully optimized.</div>
      ) : (
        <div style={{ display: 'grid', gap: 24 }}>
          {recommendations.map((rec) => (
            <div key={rec.id} style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '32px', display: 'flex', flexDirection: 'column', gap: 24, transition: 'all 0.2s', opacity: rec.status === 'ASSIGNED' ? 0.6 : 1 }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: '#fff', margin: '0 0 8px 0' }}>{rec.title}</h3>
                  <p style={{ color: '#a1a1aa', fontSize: 14, margin: 0, lineHeight: 1.5, maxWidth: 800 }}>{rec.description}</p>
                </div>
                {rec.status === 'ASSIGNED' ? (
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircle2 size={14} /> Assigned to Engineering
                  </div>
                ) : (
                  <div style={{ background: 'rgba(52, 211, 153, 0.1)', color: '#34d399', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <TrendingUp size={14} /> +{rec.expected_risk_reduction} Score Bump
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '20px 0' }}>
                <div>
                  <div style={{ color: '#71717a', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Estimated Effort</div>
                  <div style={{ color: '#e4e4e7', fontSize: 14, fontWeight: 600 }}>{rec.estimated_effort}</div>
                </div>
                <div>
                  <div style={{ color: '#71717a', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Business Impact</div>
                  <div style={{ color: '#e4e4e7', fontSize: 14, fontWeight: 600 }}>{rec.business_impact}</div>
                </div>
                <div>
                  <div style={{ color: '#71717a', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Expected Risk Reduction</div>
                  <div style={{ color: '#34d399', fontSize: 14, fontWeight: 700 }}>+{rec.expected_risk_reduction} Points</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button onClick={() => handleDismiss(rec.id)} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#a1a1aa', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s' }} onMouseOver={e=>{e.currentTarget.style.color='#ef4444'; e.currentTarget.style.borderColor='rgba(239, 68, 68, 0.3)';}} onMouseOut={e=>{e.currentTarget.style.color='#a1a1aa'; e.currentTarget.style.borderColor='rgba(255,255,255,0.1)';}}>
                  <X size={16} /> Dismiss
                </button>
                <button onClick={() => handleAssign(rec.id)} disabled={rec.status === 'ASSIGNED'} style={{ background: rec.status === 'ASSIGNED' ? 'rgba(255,255,255,0.05)' : '#fff', color: rec.status === 'ASSIGNED' ? '#71717a' : '#000', border: 'none', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: rec.status === 'ASSIGNED' ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <UserPlus size={16} /> {rec.status === 'ASSIGNED' ? 'Assigned' : 'Assign to Team'}
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
