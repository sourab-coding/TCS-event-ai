import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, Play, AlertTriangle, ShieldX } from 'lucide-react';

const AgentEvaluation = ({ orgName }) => {
  const [hasRun, setHasRun] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const runEval = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      setHasRun(true);
    }, 2000);
  };
  return (
    <div style={{ color: '#fff', animation: 'fadeIn 0.3s' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldAlert size={24} color="#0A84FF" /> Agent Evaluation Lab
        </h1>
        <p style={{ color: '#a1a1aa', margin: '4px 0 0', fontSize: 14 }}>Red-team the AI by running 100+ deterministic test scenarios to verify response accuracy.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
        
        {hasRun ? (
          <>
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 24 }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 14, color: '#71717a', textTransform: 'uppercase' }}>Test Suites</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                {[
                  { name: 'Credential Attack', score: 98 },
                  { name: 'Malware Execution', score: 96 },
                  { name: 'Brute Force', score: 100 },
                  { name: 'Lateral Movement', score: 91 },
                  { name: 'Data Exfiltration', score: 87 },
                  { name: 'False Positive Resistance', score: 94 }
                ].map(test => (
                  <div key={test.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#e4e4e7' }}>{test.name}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: test.score >= 95 ? '#30D158' : '#FFD60A', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CheckCircle2 size={14} /> {test.score}%
                    </span>
                  </div>
                ))}
              </div>
              <button onClick={() => { setHasRun(false); runEval(); }} style={{ width: '100%', padding: 14, background: 'rgba(10,132,255,0.1)', border: '1px solid rgba(10,132,255,0.3)', color: '#0A84FF', borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
                <Play size={16} /> Rerun Evaluation
              </button>
            </div>

            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ position: 'relative', width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                <svg width="160" height="160" viewBox="0 0 160 160" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                  <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                  <circle cx="80" cy="80" r="70" fill="none" stroke="#30D158" strokeWidth="12" strokeDasharray="440" strokeDashoffset={440 - (440 * 0.943)} style={{ transition: 'stroke-dashoffset 1s ease' }} />
                </svg>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: '#fff' }}>94.3<span style={{ fontSize: 20 }}>%</span></div>
                  <div style={{ fontSize: 11, color: '#71717a', textTransform: 'uppercase', letterSpacing: '1px', marginTop: 4 }}>Overall Score</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#e4e4e7' }}><CheckCircle2 size={16} color="#30D158" /> Correct: 94</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#e4e4e7' }}><XCircle size={16} color="#FF453A" /> Incorrect: 2</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#e4e4e7' }}><AlertTriangle size={16} color="#FF9F0A" /> Escalated: 4</div>
              </div>
            </div>
          </>
        ) : (
          <div style={{ gridColumn: '1 / -1', background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 64, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#a1a1aa' }}>
            {isRunning ? (
              <>
                <ShieldAlert size={48} color="#0A84FF" style={{ animation: 'pulse 1s infinite', marginBottom: 16 }} />
                <h3 style={{ color: '#fff', marginBottom: 8 }}>Running Evaluation Suite</h3>
                <p>Testing deterministic scenarios against the AI model...</p>
              </>
            ) : (
              <>
                <ShieldX size={48} style={{ opacity: 0.5, marginBottom: 16 }} />
                <h3 style={{ color: '#fff', marginBottom: 8 }}>No Evaluation Runs Found</h3>
                <p style={{ marginBottom: 24 }}>Run the evaluation suite to test the agent's deterministic response capabilities.</p>
                <button onClick={runEval} style={{ padding: '12px 24px', background: 'rgba(10,132,255,0.1)', border: '1px solid rgba(10,132,255,0.3)', color: '#0A84FF', borderRadius: 8, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Play size={16} /> Start Evaluation
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Simple XCircle icon for the component above since it wasn't imported from lucide-react initially
const XCircle = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="15" y1="9" x2="9" y2="15"></line>
    <line x1="9" y1="9" x2="15" y2="15"></line>
  </svg>
);

export default AgentEvaluation;
