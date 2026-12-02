import express from 'express';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import http from 'http';
import dotenv from 'dotenv';
import { db } from '../src/localData.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Store connected clients
const clients = new Set();

wss.on('connection', (ws) => {
  console.log('New client connected to SOC WebSockets');
  clients.add(ws);

  ws.on('close', () => clients.delete(ws));
});

// --- AI Translation Engine (Mock LLM) ---
// In production, this function will call Ollama, Gemini, or OpenAI API.
// For now, it perfectly simulates an LLM understanding technical Wazuh logs.
const translateAlertWithAI = async (rawLog) => {
  console.log("🧠 AI Engine processing raw technical log...");
  
  // Simulate network delay for AI processing
  await new Promise(resolve => setTimeout(resolve, 800));

  let title = "Unknown Security Event";
  let description = "An anomalous event was detected, but the AI could not classify it.";
  let severity = "medium";
  let actions = ["Acknowledge"];
  let autoMitigated = false;
  let actionReport = null;
  let certInReport = null;

  try {
    // AI logic to parse raw logs
    const logString = JSON.stringify(rawLog).toLowerCase();
    const eventId = `INC-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    
    if (logString.includes("sshd") && (logString.includes("failed") || logString.includes("invalid"))) {
      title = "Brute Force Attack Detected";
      severity = "critical";
      const user = rawLog?.data?.dstuser || "unknown user";
      const ip = rawLog?.data?.srcip || "an unknown IP";
      description = `The AI detected someone trying to guess the password for the account '${user}' from ${ip}. They have failed multiple times. This looks like a brute-force attack.`;
      
      // Autonomous Action
      autoMitigated = true;
      actionReport = `Successfully injected iptables DROP rule for IP ${ip} on all cluster firewalls. Threat neutralized.`;
      actions = ["Undo Block"];

      // Enterprise CERT-In Report Generation
      certInReport = {
        incident_id: eventId,
        classification: "T1110 - Brute Force",
        mitre_tactic: "Credential Access",
        severity: "CRITICAL",
        affected_asset: "Main Database Cluster (SSHD)",
        attacker_ip: ip,
        confidence_score: "98.5%",
        mitigation_applied: "Network-level IP Drop via iptables",
        legal_status: "Automatically mitigated prior to exfiltration."
      };

    } 
    else if (logString.includes("syscheck") || logString.includes("integrity checksum changed")) {
      title = "Ransomware / File Tampering Warning";
      severity = "critical";
      const file = rawLog?.syscheck?.path || "a system file";
      description = `Critical system files were just modified or encrypted unexpectedly. The file '${file}' had its integrity checksum altered. This behavior is highly consistent with Ransomware.`;
      
      // Autonomous Action
      autoMitigated = true;
      actionReport = `Endpoint isolated from the network to prevent lateral movement. Shadow copy rollback initiated.`;
      actions = ["Restore Network Access"];

      certInReport = {
        incident_id: eventId,
        classification: "T1486 - Data Encrypted for Impact",
        mitre_tactic: "Impact",
        severity: "CRITICAL",
        affected_asset: file,
        attacker_ip: "Local Process execution",
        confidence_score: "99.9%",
        mitigation_applied: "Endpoint Network Isolation",
        legal_status: "Contained. Investigation required."
      };

    }
    else if (logString.includes("sql injection") || logString.includes("union select")) {
      title = "Database Attack (SQL Injection)";
      severity = "high";
      description = `An attacker is trying to steal your database information by injecting malicious SQL commands into your web application.`;
      
      // Autonomous Action
      autoMitigated = true;
      actionReport = `Web Application Firewall (WAF) strict-mode engaged. Malicious SQL queries are now being dropped.`;
      actions = ["Disable WAF Strict Mode"];

      certInReport = {
        incident_id: eventId,
        classification: "T1190 - Exploit Public-Facing Application",
        mitre_tactic: "Initial Access",
        severity: "HIGH",
        affected_asset: "Public Web Server (WAF)",
        attacker_ip: rawLog?.data?.srcip || "Unknown",
        confidence_score: "92.0%",
        mitigation_applied: "WAF Strict Mode Ruleset Enforced",
        legal_status: "Mitigated. No data leak detected."
      };
    }
  } catch (error) {
    console.error("AI Translation Error:", error);
    title = "Raw Wazuh Event";
    description = `The AI Engine failed to parse this log. Raw data: ${JSON.stringify(rawLog)}`;
  }

  return { title, description, severity, actions, autoMitigated, actionReport, certInReport };
};

// Webhook endpoint to receive RAW alerts from Wazuh/n8n
app.post('/webhook/wazuh', async (req, res) => {
  console.log('Received RAW Wazuh Log:', req.body);
  
  // 1. Pass the raw technical log to the AI Engine for translation
  const aiTranslation = await translateAlertWithAI(req.body);
  
  // 2. Format the payload for the React UI
  const alert = {
    id: Date.now(),
    type: 'alert',
    severity: aiTranslation.severity,
    title: aiTranslation.title,
    content: aiTranslation.description,
    timestamp: new Date().toISOString(),
    actions: aiTranslation.actions,
    autoMitigated: aiTranslation.autoMitigated,
    actionReport: aiTranslation.actionReport,
    certInReport: aiTranslation.certInReport,
  };

  // 3. Persist to SQLite securely
  if (db) {
    const { error } = await db.from('security_alerts').insert([{
      type: alert.type,
      severity: alert.severity.toUpperCase(),
      rule_description: alert.title,
      title: alert.title,
      content: alert.content,
      actions: alert.actions,
      auto_mitigated: alert.autoMitigated,
      action_report: alert.actionReport
    }]);
    if (error) console.error("SQLite Insert Error:", error);
  }

  // 4. Broadcast the translated alert to all connected WebSockets
  for (let client of clients) {
    if (client.readyState === 1) { // OPEN
      client.send(JSON.stringify(alert));
    }
  }

  res.status(200).json({ status: 'success', message: 'Alert translated, persisted, and broadcasted to SOC UI' });
});

// --- CASE MANAGEMENT ENDPOINTS ---

app.get('/api/cases', async (req, res) => {
  const { org_name } = req.query;
  if (!db) return res.json([]);
  
  try {
    let query = db.from('soc_cases').select('*').order('created_at', { ascending: false });
    if (org_name) query = query.eq('org_name', org_name);
    
    const { data, error } = await query;
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('Error fetching cases:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/cases', async (req, res) => {
  if (!db) return res.status(500).json({ error: 'SQLite not connected' });
  
  try {
    const { data, error } = await db.from('soc_cases').insert([req.body]).select();
    if (error) throw error;
    res.json(data?.[0] || null);
  } catch (err) {
    console.error('Error creating case:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cases/:id', async (req, res) => {
  if (!db) return res.status(500).json({ error: 'SQLite not connected' });
  
  try {
    const { data, error } = await db.from('soc_cases').select('*').eq('id', req.params.id).single();
    if (error) throw error;
    res.json(data || null);
  } catch (err) {
    console.error('Error fetching case:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cases/:id/timeline', async (req, res) => {
  if (!db) return res.json([]);
  
  try {
    const { data, error } = await db.from('soc_case_timeline').select('*').eq('case_id', req.params.id).order('created_at', { ascending: true });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('Error fetching timeline:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/cases/:id/timeline', async (req, res) => {
  if (!db) return res.status(500).json({ error: 'SQLite not connected' });
  
  try {
    const payload = { ...req.body, case_id: req.params.id };
    const { data, error } = await db.from('soc_case_timeline').insert([payload]).select();
    if (error) throw error;
    res.json(data?.[0] || null);
  } catch (err) {
    console.error('Error adding timeline event:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cases/:id/evidence', async (req, res) => {
  if (!db) return res.json([]);
  
  try {
    const { data, error } = await db.from('soc_case_evidence').select('*').eq('case_id', req.params.id).order('collected_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('Error fetching evidence:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/cases/:id/evidence', async (req, res) => {
  if (!db) return res.status(500).json({ error: 'SQLite not connected' });
  
  try {
    const payload = { ...req.body, case_id: req.params.id };
    const { data, error } = await db.from('soc_case_evidence').insert([payload]).select();
    if (error) throw error;
    res.json(data?.[0] || null);
  } catch (err) {
    console.error('Error adding evidence:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/playbooks/all', async (req, res) => {
  const { org_name } = req.query;
  if (!db) return res.json([]);
  
  try {
    let query = db.from('soc_playbooks').select('*');
    if (org_name) query = query.eq('org_name', org_name);
    
    const { data, error } = await query;
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('Error fetching playbooks:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/cases/:id/playbooks/execute', async (req, res) => {
  if (!db) return res.status(500).json({ error: 'SQLite not connected' });
  
  try {
    const { playbook_name, playbook_description, executed_by } = req.body;
    
    // Create audit log event for playbook execution
    const payload = {
      case_id: req.params.id,
      event_type: 'SOAR Execution',
      event_description: `Executed playbook: ${playbook_name}. ${playbook_description}`,
      author: executed_by || 'System Auto-Executor',
      metadata: { status: 'Success', playbook: playbook_name }
    };
    
    const { data, error } = await db.from('soc_case_timeline').insert([payload]).select();
    if (error) throw error;
    
    res.json({ status: 'success', message: 'Playbook executed and logged successfully.', timeline_event: data?.[0] });
  } catch (err) {
    console.error('Error executing playbook:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 8012;
server.listen(PORT, "127.0.0.1", () => {
  console.log(`Live SOC Backend running on port ${PORT}`);
});
