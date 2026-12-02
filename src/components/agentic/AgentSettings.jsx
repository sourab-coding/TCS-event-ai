import React, { useState, useEffect } from 'react';
import { db } from '../../localData';
import { Settings, Shield, ShieldAlert, Cpu, CheckCircle2 } from 'lucide-react';
import gsap from 'gsap';

const AgentSettings = ({ orgName }) => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedTick, setSavedTick] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, [orgName]);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      let { data, error } = await db.from('agent_config').select('*').eq('org_name', orgName).single();
      
      if (error && error.code === 'ROW_COUNT') {
        // Create if not exists
        const { data: newConf, error: insertErr } = await db
          .from('agent_config')
          .upsert({ org_name: orgName })
          .select()
          .single();
        if (insertErr) throw insertErr;
        data = newConf;
      } else if (error) {
        throw error;
      }
      
      setConfig(data);
    } catch (err) {
      console.error('Error fetching agent config:', err);
      // Provide a default config so the UI does not crash/hang if the table doesn't exist
      setConfig({
        org_name: orgName,
        autonomy_level: 1,
        llm_provider: 'nvidia',
        model_name: 'nvidia/nemotron-3.5-super-vl-120b-a12b'
      });
      window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Warning: Database table missing. Using defaults.' }));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await db
        .from('agent_config')
        .upsert({
          org_name: orgName,
          autonomy_level: config.autonomy_level,
          llm_provider: config.llm_provider,
          model_name: config.model_name
        });
        
      if (error) throw error;
      
      setSavedTick(true);
      setTimeout(() => setSavedTick(false), 2000);
    } catch (err) {
      console.error('Error saving config:', err);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Error saving config to database.' }));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ color: '#98989D' }}>Loading Agent Settings...</div>;
  if (!config) return <div style={{ color: '#FF453A' }}>Failed to load configuration.</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, animation: 'slideUpFade 0.6s ease both' }}>
      
      <div>
        <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Agentic Mitigation</h1>
        <p style={{ color: '#98989D', fontSize: 15, fontWeight: 400 }}>Autonomous SOC threat analysis and playbook execution.</p>
      </div>

      <div style={{ marginTop: 8 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 8px 0', color: '#fff' }}>Agent Autonomy & Intelligence</h2>
        <p style={{ color: '#98989D', margin: 0, fontSize: 14 }}>Configure the intelligence provider and strict behavioral guardrails for your FyreWall Agent.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        
        {/* LEFT: Autonomy & Advanced Guardrails */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div style={{ 
            background: 'rgba(28, 28, 30, 0.4)', border: '1px solid rgba(255, 255, 255, 0.04)',
            borderRadius: 16, padding: 32
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <Shield size={24} color="#0A84FF" />
              <h3 style={{ margin: 0, fontSize: 18, color: '#fff', fontWeight: 600 }}>Autonomy Level</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Level 1 */}
              <div 
                onClick={() => setConfig({...config, autonomy_level: 1})}
                style={{
                  padding: 20, borderRadius: 12, border: '1px solid',
                  borderColor: config.autonomy_level === 1 ? '#0A84FF' : 'rgba(255,255,255,0.06)',
                  background: config.autonomy_level === 1 ? 'rgba(10, 132, 255, 0.1)' : 'rgba(255,255,255,0.02)',
                  cursor: 'pointer', transition: 'all 0.2s', display: 'flex', gap: 16, alignItems: 'flex-start'
                }}>
                <div style={{ flexShrink: 0, width: 24, height: 24, borderRadius: '50%', border: '2px solid', borderColor: config.autonomy_level === 1 ? '#0A84FF' : '#98989D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {config.autonomy_level === 1 && <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#0A84FF' }} />}
                </div>
                <div>
                  <div style={{ color: '#fff', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Level 1: Copilot (Manual Approval)</div>
                  <div style={{ color: '#98989D', fontSize: 13, lineHeight: 1.5 }}>The AI will only suggest playbooks and mitigate threats. All actions require a human SOC manager to explicitly click "Approve". Highly recommended for new deployments.</div>
                </div>
              </div>

              {/* Level 2 */}
              <div 
                onClick={() => setConfig({...config, autonomy_level: 2})}
                style={{
                  padding: 20, borderRadius: 12, border: '1px solid',
                  borderColor: config.autonomy_level === 2 ? '#FF9F0A' : 'rgba(255,255,255,0.06)',
                  background: config.autonomy_level === 2 ? 'rgba(255, 159, 10, 0.1)' : 'rgba(255,255,255,0.02)',
                  cursor: 'pointer', transition: 'all 0.2s', display: 'flex', gap: 16, alignItems: 'flex-start'
                }}>
                <div style={{ flexShrink: 0, width: 24, height: 24, borderRadius: '50%', border: '2px solid', borderColor: config.autonomy_level === 2 ? '#FF9F0A' : '#98989D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {config.autonomy_level === 2 && <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#FF9F0A' }} />}
                </div>
                <div>
                  <div style={{ color: '#fff', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Level 2: Guarded Autonomy</div>
                  <div style={{ color: '#98989D', fontSize: 13, lineHeight: 1.5 }}>The AI will automatically execute low-risk actions (e.g., blocking IPs, quarantining endpoints). Destructive or high-impact actions (e.g., suspending AD accounts, shutting down subnets) require human approval.</div>
                </div>
              </div>

              {/* Level 3 */}
              <div 
                onClick={() => setConfig({...config, autonomy_level: 3})}
                style={{
                  padding: 20, borderRadius: 12, border: '1px solid',
                  borderColor: config.autonomy_level === 3 ? '#FF453A' : 'rgba(255,255,255,0.06)',
                  background: config.autonomy_level === 3 ? 'rgba(255, 69, 58, 0.1)' : 'rgba(255,255,255,0.02)',
                  cursor: 'pointer', transition: 'all 0.2s', display: 'flex', gap: 16, alignItems: 'flex-start'
                }}>
                <div style={{ flexShrink: 0, width: 24, height: 24, borderRadius: '50%', border: '2px solid', borderColor: config.autonomy_level === 3 ? '#FF453A' : '#98989D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {config.autonomy_level === 3 && <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#FF453A' }} />}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <ShieldAlert size={16} color="#FF453A" />
                    <div style={{ color: '#fff', fontWeight: 600, fontSize: 15 }}>Level 3: Full Autonomous (No Guardrails)</div>
                  </div>
                  <div style={{ color: '#98989D', fontSize: 13, lineHeight: 1.5 }}>The AI has total control to execute any playbook instantly without human intervention. Use only in high-maturity environments.</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ 
            background: 'rgba(28, 28, 30, 0.4)', border: '1px solid rgba(255, 255, 255, 0.04)',
            borderRadius: 16, padding: 32
          }}>
            <h3 style={{ margin: '0 0 24px 0', fontSize: 16, color: '#fff', fontWeight: 600 }}>Behavioral Guardrails</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600 }}>Max Actions Per Hour</label>
                  <span style={{ color: '#0A84FF', fontSize: 14, fontWeight: 700, fontFamily: '"SF Mono", monospace' }}>{config.max_auto_actions_per_hour || 50}</span>
                </div>
                <input 
                  type="range" min="1" max="500" 
                  value={config.max_auto_actions_per_hour || 50}
                  onChange={(e) => setConfig({...config, max_auto_actions_per_hour: parseInt(e.target.value)})}
                  style={{ width: '100%', accentColor: '#0A84FF' }}
                />
                <p style={{ color: '#636366', fontSize: 12, margin: '8px 0 0 0' }}>Failsafe: If the AI exceeds this rate, it forcefully reverts to Level 1 Copilot mode to prevent automation loops.</p>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <label style={{ color: '#98989D', fontSize: 13, fontWeight: 600 }}>Minimum Confidence Threshold</label>
                  <span style={{ color: '#30D158', fontSize: 14, fontWeight: 700, fontFamily: '"SF Mono", monospace' }}>85%</span>
                </div>
                <input 
                  type="range" min="50" max="99" 
                  value={85}
                  disabled
                  style={{ width: '100%', accentColor: '#30D158', opacity: 0.5 }}
                />
                <p style={{ color: '#636366', fontSize: 12, margin: '8px 0 0 0' }}>The AI will only execute playbooks automatically if its internal confidence score exceeds this threshold.</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: LLM Settings & Save */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div style={{ 
            background: 'rgba(28, 28, 30, 0.4)', border: '1px solid rgba(255, 255, 255, 0.04)',
            borderRadius: 16, padding: 24
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Cpu size={20} color="#30D158" />
                <h3 style={{ margin: 0, fontSize: 16, color: '#fff', fontWeight: 600 }}>Intelligence Engine</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(48, 209, 88, 0.1)', padding: '4px 8px', borderRadius: 20 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#30D158', boxShadow: '0 0 8px #30D158' }} />
                <span style={{ color: '#30D158', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Connected</span>
              </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', color: '#98989D', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 8 }}>LLM Provider</label>
                <select 
                  value={config.llm_provider}
                  onChange={(e) => {
                    const provider = e.target.value;
                    const defaultModel = provider === 'nvidia' 
                      ? 'nvidia/nemotron-3.5-super-vl-120b-a12b' 
                      : provider === 'ollama' ? 'llama3' : 'gpt-4o';
                    setConfig({...config, llm_provider: provider, model_name: defaultModel});
                  }}
                  style={{
                    width: '100%', background: '#09090b', border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff', padding: '12px 16px', borderRadius: 8, fontSize: 14, outline: 'none'
                  }}
                >
                  <option value="nvidia">NVIDIA NIM (Nemotron 3.5 Super VL 120B)</option>
                  <option value="openai">OpenAI (Cloud / State-of-the-art)</option>
                  <option value="ollama">Ollama (Local / High Privacy)</option>
                  <option value="anthropic">Anthropic (Cloud / Analysis)</option>
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', color: '#98989D', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', marginBottom: 8 }}>Model Name</label>
                <input 
                  type="text"
                  value={config.model_name}
                  onChange={(e) => setConfig({...config, model_name: e.target.value})}
                  style={{
                    width: '100%', background: '#09090b', border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff', padding: '12px 16px', borderRadius: 8, fontSize: 14, outline: 'none'
                  }}
                />
              </div>
            </div>
          </div>
          
          <button 
            onClick={handleSave}
            disabled={saving}
            style={{
              background: savedTick ? 'rgba(48, 209, 88, 0.15)' : '#0A84FF',
              color: savedTick ? '#30D158' : '#fff',
              border: savedTick ? '1px solid rgba(48, 209, 88, 0.3)' : 'none',
              padding: '16px', borderRadius: 12, fontSize: 15, fontWeight: 600,
              cursor: saving ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}
          >
            {savedTick ? <><CheckCircle2 size={18} /> Configuration Saved</> : (saving ? 'Saving...' : 'Save Agent Configuration')}
          </button>
          
        </div>
      </div>
    </div>
  );
};

export default AgentSettings;
