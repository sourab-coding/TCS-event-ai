import { apiFetch } from '../../session';
import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, Copy, XCircle, Zap, Key, ShieldCheck, RefreshCw, Lock, Unlock, AlertTriangle } from 'lucide-react';
import gsap from 'gsap';
import { db } from '../../localData';

/* ── Crypto key generator ──────────────────────────── */
const generateRawKey = () => {
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return 'fw_live_' + Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
};

/* ── Language definitions ──────────────────────────── */
const LANGUAGES = [
  { id: 'browser', label: 'Browser (JS)', icon: '🌐' },
  { id: 'curl', label: 'cURL', icon: '>' },
  { id: 'nodejs', label: 'Node.js', icon: 'JS' },
  { id: 'python', label: 'Python', icon: 'PY' },
  { id: 'go', label: 'Go', icon: 'GO' },
  { id: 'java', label: 'Java', icon: 'JV' }
];

/* ── SDK snippet generator ─────────────────────────── */
const generateSnippet = (lang, endpoint, orgName) => {
  switch (lang) {
    case 'browser':
      return `<!-- 1. Include the FyreWall SDK in your <head> -->
<script src="/fyrewall.js"></script>

<!-- 2. Initialize the SDK to automatically detect threats -->
<script>
  window.onload = () => {
    if (window.FyreWall) {
      FyreWall.init({
        endpoint: "\${FYREWALL_ENDPOINT}",
        apiKey: "\${FYREWALL_API_KEY}",
        orgName: "${orgName}",
        autoDetect: true, // Automatically catches XSS, Bots, and Clickjacking
        debug: true       // Enable console logging for testing
      });
    }
  };
</script>`;
    case 'curl':
      return `curl -X POST "$FYREWALL_ENDPOINT" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: $FYREWALL_API_KEY" \\
  -d '{
    "type": "<THREAT_TYPE>",
    "severity": "<SEVERITY_LEVEL>",
    "source_ip": "<SOURCE_IP>",
    "rule_description": "<DESCRIPTION>",
    "agent_name": "<AGENT_NAME>"
  }'`;
    case 'nodejs':
      return `import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const client = axios.create({
  baseURL: process.env.FYREWALL_ENDPOINT,
  headers: { 'X-API-Key': process.env.FYREWALL_API_KEY }
});

// Report a threat — call this anywhere in your application
export const reportThreat = async (payload) => {
  try {
    const { data } = await client.post('/', payload);
    console.log('✅ Alert dispatched to FyreWall SOC');
    return data;
  } catch (err) {
    console.error('❌ SOC unreachable:', err.message);
    throw err;
  }
};

// Example usage:
// reportThreat({
//   type: 'sql_injection',
//   severity: 'CRITICAL',
//   source_ip: '192.168.1.100',
//   agent_name: 'WEB-FRONTEND',
//   rule_description: 'Suspicious SQL payload in login form'
// });`;
    case 'python':
      return `import os
import requests
from dotenv import load_dotenv

load_dotenv()

ENDPOINT = os.getenv("FYREWALL_ENDPOINT")
API_KEY  = os.getenv("FYREWALL_API_KEY")

def report_threat(payload: dict) -> dict:
    """Send a security event to FyreWall SOC."""
    headers = {
        "Content-Type": "application/json",
        "X-API-Key": API_KEY
    }
    try:
        r = requests.post(ENDPOINT, json=payload, headers=headers)
        r.raise_for_status()
        print(f"✅ Alert dispatched: {r.status_code}")
        return r.json()
    except requests.exceptions.RequestException as e:
        print(f"❌ SOC unreachable: {e}")
        raise

# Example usage:
# report_threat({
#     "type": "sql_injection",
#     "severity": "CRITICAL",
#     "source_ip": "192.168.1.100",
#     "agent_name": "WEB-FRONTEND",
#     "rule_description": "Suspicious SQL payload in login form"
# })`;
    case 'go':
      return `package fyrewall

import (
    "bytes"
    "encoding/json"
    "fmt"
    "net/http"
    "os"
)

// ReportThreat sends a security event to FyreWall SOC.
func ReportThreat(payload map[string]interface{}) error {
    endpoint := os.Getenv("FYREWALL_ENDPOINT")
    apiKey   := os.Getenv("FYREWALL_API_KEY")

    body, err := json.Marshal(payload)
    if err != nil {
        return fmt.Errorf("marshal error: %w", err)
    }

    req, _ := http.NewRequest("POST", endpoint, bytes.NewBuffer(body))
    req.Header.Set("Content-Type", "application/json")
    req.Header.Set("X-API-Key", apiKey)

    resp, err := http.DefaultClient.Do(req)
    if err != nil {
        return fmt.Errorf("SOC unreachable: %w", err)
    }
    defer resp.Body.Close()

    if resp.StatusCode >= 400 {
        return fmt.Errorf("SOC returned %d", resp.StatusCode)
    }
    fmt.Printf("✅ Alert dispatched: %d\\n", resp.StatusCode)
    return nil
}`;
    case 'java':
      return `import java.net.http.*;
import java.net.URI;

public class FyreWallClient {

    private static final String ENDPOINT =
        System.getenv("FYREWALL_ENDPOINT");
    private static final String API_KEY =
        System.getenv("FYREWALL_API_KEY");

    public static void reportThreat(String json) throws Exception {
        HttpRequest req = HttpRequest.newBuilder()
            .uri(URI.create(ENDPOINT))
            .header("Content-Type", "application/json")
            .header("X-API-Key", API_KEY)
            .POST(HttpRequest.BodyPublishers.ofString(json))
            .build();

        HttpResponse<String> res = HttpClient.newHttpClient()
            .send(req, HttpResponse.BodyHandlers.ofString());

        System.out.println("✅ Alert dispatched: " + res.statusCode());
    }
}`;
    default:
      return '// Select a language';
  }
};

/* ══════════════════════════════════════════════════════
   CONNECT PAGE — Unified .env + SDK + Test
   ══════════════════════════════════════════════════════ */
const ConnectPage = ({ orgName }) => {
  const [activeLang, setActiveLang] = useState('browser');
  const [copied, setCopied] = useState(false);
  const [envCopied, setEnvCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [activeKey, setActiveKey] = useState(null);
  const [loadingKey, setLoadingKey] = useState(true);
  const [keyVisible, setKeyVisible] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const codeRef = useRef(null);
  const containerRef = useRef(null);
  const zapRef1 = useRef(null);
  const zapRef2 = useRef(null);
  const endpoint = 'http://localhost:8011/api/v1/ingest';

  /* ── Auto-provision: fetch or create API key ────── */
  useEffect(() => {
    const provisionKey = async () => {
      try {
        const { data, error } = await db
          .from('api_keys')
          .select('*')
          .eq('org_name', orgName)
          .eq('status', 'ACTIVE')
          .order('created_at', { ascending: false })
          .limit(1);

        if (error) throw error;

        if (data && data.length > 0) {
          setActiveKey(data[0]);
        } else {
          const rawKey = generateRawKey();
          const prefix = rawKey.substring(0, 14) + '...';
          const { data: newKey, error: insertErr } = await db
            .from('api_keys')
            .insert([{
              org_name: orgName,
              key_name: 'Default Production Key',
              api_key: rawKey,
              key_prefix: prefix,
              scopes: ['alerts:write', 'alerts:read', 'incidents:read', 'incidents:write', 'rules:read'],
              status: 'ACTIVE'
            }])
            .select()
            .single();

          if (insertErr) throw insertErr;

          await db.from('integration_logs').insert([{
            org_name: orgName,
            event_type: 'KEY_CREATED',
            source: 'Auto-Provisioner',
            api_key_id: newKey.id,
            status_code: 201,
            details: 'Default production API key auto-provisioned for new organization.'
          }]);

          setActiveKey(newKey);
        }
      } catch (err) {
        console.error('Key provisioning error (Database table likely missing):', err);
        const rawKey = generateRawKey();
        setActiveKey({
          id: 'fallback_key',
          org_name: orgName,
          key_name: 'Auto-Generated Key (Local)',
          api_key: rawKey,
          key_prefix: rawKey.substring(0, 14) + '...',
          scopes: ['alerts:write', 'alerts:read', 'incidents:read', 'incidents:write', 'rules:read'],
          status: 'ACTIVE'
        });
      } finally {
        setLoadingKey(false);
      }
    };
    provisionKey();
  }, [orgName]);

  /* ── GSAP animations ──────────────────────────────── */
  useEffect(() => {
    if (!loadingKey && containerRef.current) {
      gsap.fromTo(containerRef.current.children,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out' }
      );
    }
  }, [loadingKey]);

  useEffect(() => {
    if (codeRef.current) {
      gsap.fromTo(codeRef.current,
        { opacity: 0, x: 12 },
        { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out' }
      );
    }
  }, [activeLang]);

  // Test Connection Pulsing Animation
  useEffect(() => {
    const targets = [zapRef1.current, zapRef2.current].filter(Boolean);
    if (testing) {
      gsap.to(targets, {
        opacity: 0.3,
        scale: 0.8,
        yoyo: true,
        repeat: -1,
        duration: 0.3,
        ease: 'power1.inOut'
      });
    } else {
      gsap.killTweensOf(targets);
      gsap.to(targets, {
        opacity: 1,
        scale: 1,
        duration: 0.2
      });
    }
  }, [testing]);

  /* ── Regenerate key ───────────────────────────────── */
  const handleRegenerate = async () => {
    if (!activeKey) return;
    setRegenerating(true);
    
    const rawKey = generateRawKey();
    const prefix = rawKey.substring(0, 14) + '...';
    
    try {
      if (activeKey.id === 'fallback_key') {
        // Handle local fallback rotation
        setTimeout(() => {
          setActiveKey({
            ...activeKey,
            api_key: rawKey,
            key_prefix: prefix
          });
          setKeyVisible(true);
          setRegenerating(false);
          window.dispatchEvent(new CustomEvent('show-toast', { detail: 'API key rotated locally.' }));
        }, 500);
        return;
      }

      // Revoke old key in DB
      await db.from('api_keys').update({ status: 'REVOKED' }).eq('id', activeKey.id);

      // Create new key
      const rawKey = generateRawKey();
      const prefix = rawKey.substring(0, 14) + '...';
      const { data: newKey, error } = await db
        .from('api_keys')
        .insert([{
          org_name: orgName,
          key_name: 'Production Key (Rotated)',
          api_key: rawKey,
          key_prefix: prefix,
          scopes: activeKey.scopes,
          status: 'ACTIVE'
        }])
        .select()
        .single();

      if (error) throw error;

      await db.from('integration_logs').insert([{
        org_name: orgName,
        event_type: 'KEY_CREATED',
        source: 'Key Rotation',
        api_key_id: newKey.id,
        status_code: 201,
        details: 'API key rotated. Previous key revoked.'
      }]);

      setActiveKey(newKey);
      setKeyVisible(true);
      window.dispatchEvent(new CustomEvent('show-toast', { detail: 'API key rotated. Old key revoked.' }));
    } catch (err) {
      window.dispatchEvent(new CustomEvent('show-toast', { detail: `Error: ${err.message}` }));
    } finally {
      setRegenerating(false);
    }
  };

  /* ── Connection test ──────────────────────────────── */
  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);
    const startTime = performance.now();
    try {
      // Test the ACTUAL FastAPI ingest endpoint
      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': activeKey ? activeKey.api_key : 'test_key'
        },
        body: JSON.stringify({ type: 'ping', severity: 'LOW' }),
      });
      const latency = Math.round(performance.now() - startTime);
      
      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      setTestResult({ success: true, latency, message: 'FyreWall API reachable' });
      await db.from('integration_logs').insert([{
        org_name: orgName,
        event_type: 'API_CALL',
        source: 'Connection Test',
        status_code: res.status,
        details: `Connection verified. Latency: ${latency}ms`
      }]);
    } catch (err) {
      const latency = Math.round(performance.now() - startTime);
      setTestResult({ success: false, latency, message: 'Backend unreachable (is it running?)' });
    } finally {
      setTesting(false);
    }
  };

  /* ── Copy helpers ─────────────────────────────────── */
  const envBlock = activeKey
    ? `# ─── FyreWall SOC Configuration ───
# Org:  ${orgName}
# Date: ${new Date().toISOString().split('T')[0]}

FYREWALL_ENDPOINT="${endpoint}"
FYREWALL_API_KEY="${activeKey.api_key}"
FYREWALL_ORG="${orgName}"`
    : '# Loading credentials...';

  const handleCopyEnv = () => {
    navigator.clipboard.writeText(envBlock);
    setEnvCopied(true);
    setTimeout(() => setEnvCopied(false), 2500);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: '.env configuration copied!' }));
  };

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(generateSnippet(activeLang, endpoint, orgName));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* ── Loading state ────────────────────────────────── */
  if (loadingKey) {
    return (
      <div style={{ padding: 80, textAlign: 'center', color: '#98989D', animation: 'slideUpFade 0.6s ease both' }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(10, 132, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <Key size={24} color="#0A84FF" />
        </div>
        Provisioning secure credentials...
      </div>
    );
  }

  /* ── Render ───────────────────────────────────────── */
  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40 }}>

      {/* ─── HEADER ────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 34, fontWeight: 700, color: '#fff', marginBottom: 4, letterSpacing: '-0.5px' }}>Connect Your Application</h1>
          <p style={{ color: '#98989D', fontSize: 15 }}>Paste this configuration into your project to start streaming security events to FyreWall.</p>
        </div>
        <button onClick={testConnection} disabled={testing}
          style={{
            background: testing ? 'rgba(255,255,255,0.05)' : 'rgba(48, 209, 88, 0.1)',
            color: testing ? '#98989D' : '#30D158',
            border: '1px solid ' + (testing ? 'rgba(255,255,255,0.1)' : 'rgba(48, 209, 88, 0.2)'),
            padding: '10px 20px', borderRadius: 8, fontWeight: 600, cursor: testing ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s', whiteSpace: 'nowrap'
          }}>
          <Zap size={14} /> {testing ? 'Testing...' : 'Test Connection'}
        </button>
      </div>

      {/* ─── TEST RESULT ───────────────────────────── */}
      {testResult && (
        <div style={{
          background: testResult.success ? 'rgba(48, 209, 88, 0.05)' : 'rgba(255, 69, 58, 0.05)',
          border: '1px solid ' + (testResult.success ? 'rgba(48, 209, 88, 0.2)' : 'rgba(255, 69, 58, 0.2)'),
          borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12,
          animation: 'slideUpFade 0.3s ease both'
        }}>
          {testResult.success ? <CheckCircle2 size={18} color="#30D158" /> : <XCircle size={18} color="#FF453A" />}
          <span style={{ color: testResult.success ? '#30D158' : '#FF453A', fontWeight: 600, fontSize: 14 }}>
            {testResult.success ? 'Connection Successful' : 'Connection Failed'}
          </span>
          <span style={{ color: '#98989D', fontSize: 13 }}>— {testResult.message} ({testResult.latency}ms)</span>
        </div>
      )}

      {/* ─── TWO COLUMN LAYOUT ─────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        
        {/* LEFT COLUMN: Credentials, .env, SDK, Customization */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* SECTION 1: API Credentials */}
          <div style={{
            background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, overflow: 'hidden'
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(10, 132, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShieldCheck size={18} color="#0A84FF" />
                </div>
                <div>
                  <div style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>API Credentials</div>
                  <div style={{ color: '#98989D', fontSize: 13 }}>Use these explicitly or via the .env block below</div>
                </div>
              </div>
              <button onClick={testConnection} disabled={testing}
                style={{
                  background: testing ? 'rgba(255,255,255,0.05)' : 'rgba(48, 209, 88, 0.1)',
                  color: testing ? '#98989D' : '#30D158',
                  border: '1px solid ' + (testing ? 'rgba(255,255,255,0.1)' : 'rgba(48, 209, 88, 0.2)'),
                  padding: '8px 16px', borderRadius: 8, fontWeight: 600, cursor: testing ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s', fontSize: 13
                }}>
                <div ref={zapRef1} style={{ display: 'flex' }}><Zap size={14} /></div>
                {testing ? 'Testing...' : 'Test Connection'}
              </button>
            </div>
            
            <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Endpoint */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ color: '#98989D', fontSize: 12, fontWeight: 600, textTransform: 'uppercase' }}>Ingest Endpoint URL</div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <code style={{ flex: 1, background: '#09090b', padding: '12px 16px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', color: '#0A84FF', fontSize: 14, fontFamily: '"SF Mono", monospace' }}>
                    {endpoint}
                  </code>
                  <button onClick={() => { navigator.clipboard.writeText(endpoint); window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Endpoint copied!' })); }}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '0 16px', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Copy size={14} /> Copy
                  </button>
                </div>
              </div>
              
              {/* API Key */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ color: '#98989D', fontSize: 12, fontWeight: 600, textTransform: 'uppercase' }}>Secret API Key</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: '#30D158', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#30D158' }}/> Active
                    </span>
                    <button onClick={handleRegenerate} disabled={regenerating} title="Invalidate this key and issue a new one immediately"
                      style={{ background: 'none', border: 'none', color: '#FF9F0A', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                      <RefreshCw size={12} /> {regenerating ? 'Rotating...' : 'Rotate Key'}
                    </button>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ flex: 1, background: '#09090b', padding: '12px 16px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <code style={{ color: '#D1D1D6', fontSize: 14, fontFamily: '"SF Mono", monospace' }}>
                      {keyVisible ? activeKey?.api_key : activeKey?.key_prefix + '••••••••••••••••••••'}
                    </code>
                    <button onClick={() => setKeyVisible(!keyVisible)} style={{ background: 'none', border: 'none', color: '#0A84FF', cursor: 'pointer' }}>
                      {keyVisible ? <Lock size={14} /> : <Unlock size={14} />}
                    </button>
                  </div>
                  <button onClick={() => { navigator.clipboard.writeText(activeKey?.api_key); window.dispatchEvent(new CustomEvent('show-toast', { detail: 'API Key copied!' })); }}
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '0 16px', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Copy size={14} /> Copy
                  </button>
                </div>
              </div>
            </div>
            
            {/* Test Result Display */}
            {testResult && (
              <div style={{
                background: testResult.success ? 'rgba(48, 209, 88, 0.05)' : 'rgba(255, 69, 58, 0.05)',
                borderTop: '1px solid ' + (testResult.success ? 'rgba(48, 209, 88, 0.1)' : 'rgba(255, 69, 58, 0.1)'),
                padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 12,
                animation: 'slideUpFade 0.3s ease both'
              }}>
                {testResult.success ? <CheckCircle2 size={18} color="#30D158" /> : <XCircle size={18} color="#FF453A" />}
                <span style={{ color: testResult.success ? '#30D158' : '#FF453A', fontWeight: 600, fontSize: 14 }}>
                  {testResult.success ? 'Connection Successful' : 'Connection Failed'}
                </span>
                <span style={{ color: '#98989D', fontSize: 13 }}>— {testResult.message} ({testResult.latency}ms)</span>
              </div>
            )}
          </div>

          {/* SECTION 2: .env Configuration Block */}
          <div style={{
            background: 'rgba(28, 28, 30, 0.5)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, overflow: 'hidden'
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(48, 209, 88, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Key size={16} color="#30D158" />
                </div>
                <div style={{ color: '#fff', fontSize: 15, fontWeight: 600 }}>.env Configuration</div>
              </div>
              <button onClick={handleCopyEnv}
                style={{
                  background: envCopied ? 'rgba(48, 209, 88, 0.15)' : '#0A84FF',
                  color: envCopied ? '#30D158' : '#fff',
                  border: 'none', padding: '8px 16px', borderRadius: 8, fontWeight: 600,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.3s', fontSize: 13
                }}>
                {envCopied ? <><CheckCircle2 size={14} /> Copied!</> : <><Copy size={14} /> Copy Block</>}
              </button>
            </div>
            <pre style={{ margin: 0, background: '#09090b', padding: '20px 24px', fontSize: 13, color: '#30D158', fontFamily: '"SF Mono", "JetBrains Mono", monospace', lineHeight: 1.6, overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
{envBlock}
            </pre>
          </div>

          {/* SECTION 3: SDK Code Blocks */}
          <div style={{
            background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, overflow: 'hidden'
          }}>
            <div style={{
              display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '0 8px',
              alignItems: 'center'
            }}>
              <div style={{ color: '#98989D', fontSize: 13, fontWeight: 600, padding: '14px 16px', textTransform: 'uppercase', letterSpacing: '0.5px', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
                SDK Snippets
              </div>
              {LANGUAGES.map((lang) => (
                <button key={lang.id} onClick={() => setActiveLang(lang.id)}
                  style={{
                    background: 'transparent', color: activeLang === lang.id ? '#0A84FF' : '#98989D',
                    border: 'none', borderBottom: activeLang === lang.id ? '2px solid #0A84FF' : '2px solid transparent',
                    padding: '14px 20px', fontSize: 14, fontWeight: activeLang === lang.id ? 600 : 500,
                    cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8
                  }}>
                  <span style={{ background: activeLang === lang.id ? 'rgba(10, 132, 255, 0.15)' : 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700, fontFamily: '"SF Mono", monospace' }}>{lang.icon}</span>
                  {lang.label}
                </button>
              ))}
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', padding: '0 12px' }}>
                <button onClick={handleCopySnippet}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', padding: '6px 12px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13 }}>
                  {copied ? <CheckCircle2 size={14} color="#34d399" /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy Snippet'}
                </button>
              </div>
            </div>
            <div ref={codeRef}>
              <pre style={{ margin: 0, background: '#09090b', padding: 24, fontSize: 13, color: '#e4e4e7', fontFamily: '"SF Mono", "JetBrains Mono", monospace', lineHeight: 1.6, overflowX: 'auto', minHeight: 280 }}>
                {generateSnippet(activeLang, endpoint, orgName)}
              </pre>
            </div>
          </div>

          {/* SECTION 4: Advanced Configuration */}
          <div style={{
            background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 24
          }}>
            <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600, margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={18} color="#FF9F0A"/> Advanced Customization
            </h3>
            <p style={{ color: '#98989D', fontSize: 14, marginBottom: 24, lineHeight: 1.5 }}>
              Fine-tune how your application communicates with FyreWall. Adjust payload mapping, enable strict rate-limiting for high-volume pipelines, and configure exponential backoff retries.
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Option 1 */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>Payload Mapping</div>
                  <div style={{ width: 36, height: 20, background: '#30D158', borderRadius: 10, position: 'relative' }}>
                    <div style={{ width: 16, height: 16, background: '#fff', borderRadius: '50%', position: 'absolute', right: 2, top: 2 }}/>
                  </div>
                </div>
                <div style={{ color: '#98989D', fontSize: 12 }}>Automatically map generic log fields to SIEM fields.</div>
              </div>
              {/* Option 2 */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>Exponential Backoff</div>
                  <div style={{ width: 36, height: 20, background: '#30D158', borderRadius: 10, position: 'relative' }}>
                    <div style={{ width: 16, height: 16, background: '#fff', borderRadius: '50%', position: 'absolute', right: 2, top: 2 }}/>
                  </div>
                </div>
                <div style={{ color: '#98989D', fontSize: 12 }}>Retry failed API calls up to 5 times to ensure delivery.</div>
              </div>
              {/* Option 3 */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>Rate Limiting (Throttle)</div>
                  <div style={{ width: 36, height: 20, background: 'rgba(255,255,255,0.1)', borderRadius: 10, position: 'relative' }}>
                    <div style={{ width: 16, height: 16, background: '#98989D', borderRadius: '50%', position: 'absolute', left: 2, top: 2 }}/>
                  </div>
                </div>
                <div style={{ color: '#98989D', fontSize: 12 }}>Throttle outbound requests to max 1,000/sec to prevent flooding.</div>
              </div>
              {/* Option 4 */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>Batching (50ms)</div>
                  <div style={{ width: 36, height: 20, background: 'rgba(255,255,255,0.1)', borderRadius: 10, position: 'relative' }}>
                    <div style={{ width: 16, height: 16, background: '#98989D', borderRadius: '50%', position: 'absolute', left: 2, top: 2 }}/>
                  </div>
                </div>
                <div style={{ color: '#98989D', fontSize: 12 }}>Group high-frequency events into single bulk payloads.</div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: How It Works & Instructions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Instructions Block */}
          <div style={{
            background: 'rgba(28, 28, 30, 0.4)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: 16, padding: 24
          }}>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: '0 0 24px 0' }}>Quick Start</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {[
                { num: '1', title: 'Choose Environment', desc: 'Select "Browser (JS)" for client-side protection or a backend language for internal telemetry.' },
                { num: '2', title: 'Get Credentials', desc: 'Copy the URL and API Key from the top section, or use the convenient .env block.' },
                { num: '3', title: 'Embed the SDK', desc: 'Paste the SDK code into your application. If using the Browser SDK, it will automatically detect threats like XSS and Bots instantly.' },
                { num: '4', title: 'Verify Connection', desc: 'Trigger a threat (or click "Test Connection"). Green means you are live and securely streaming to FyreWall!' }
              ].map((step) => (
                <div key={step.num} style={{ display: 'flex', gap: 16 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', background: 'rgba(10, 132, 255, 0.1)',
                    color: '#0A84FF', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700, fontFamily: '"SF Mono", monospace', flexShrink: 0
                  }}>{step.num}</div>
                  <div>
                    <div style={{ color: '#fff', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{step.title}</div>
                    <div style={{ color: '#98989D', fontSize: 13, lineHeight: 1.5 }}>{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Rotation Explainer Block */}
          <div style={{
            background: 'rgba(255, 159, 10, 0.05)', border: '1px solid rgba(255, 159, 10, 0.2)',
            borderRadius: 16, padding: 20
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#FF9F0A', fontWeight: 600, marginBottom: 12 }}>
              <AlertTriangle size={16} /> What is Key Rotation?
            </div>
            <p style={{ color: '#98989D', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
              <strong>Rotating a key</strong> permanently invalidates your current API key and instantly generates a new one. 
              Use this feature immediately if your `.env` file is accidentally exposed to GitHub or if you suspect a breach. 
              Once rotated, any application using the old key will instantly lose access.
            </p>
          </div>
          
          {/* Customization Explainer Block */}
          <div style={{
            background: 'rgba(48, 209, 88, 0.05)', border: '1px solid rgba(48, 209, 88, 0.2)',
            borderRadius: 16, padding: 20
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#30D158', fontWeight: 600, marginBottom: 12 }}>
              <Zap size={16} /> Pro Customization
            </div>
            <p style={{ color: '#98989D', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
              Use the <strong>Advanced Customization</strong> panel on the left to handle massive traffic. 
              Enable <em>Exponential Backoff</em> to prevent data loss during network blips, or toggle <em>Batching</em> to group hundreds of rapid logs into a single high-performance payload.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ConnectPage;
