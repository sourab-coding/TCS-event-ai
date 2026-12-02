import { db } from './src/localData.js';

async function simulateAttack() {
  console.log("Injecting raw simulated attack into security_alerts...");

  const attackData = {
    org_name: 'FyreWall Security', // Make sure this matches a known org or use FyreWall Demo
    severity: 'CRITICAL',
    status: 'OPEN',
    rule_description: 'Multiple failed SSH logins from known malicious IP (Brute Force T1110)',
    source_ip: '192.168.1.50',
    wazuh_rule_level: 12,
    wazuh_rule_id: '5710',
    mitre_tactic: 'Credential Access',
    // Do not set ai_confidence so the worker picks it up
  };

  const { data, error } = await db
    .from('security_alerts')
    .insert(attackData)
    .select();

  if (error) {
    console.error("Failed to inject alert:", error);
  } else {
    console.log("Attack injected successfully!", data[0].id);
    console.log("The FyreWall AI worker should now automatically detect this, process it, and generate a mitigation playbook.");
  }
}

simulateAttack();
