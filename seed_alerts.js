import { db } from './src/localData.js';

async function seed() {
  console.log("Checking if security_alerts table exists...");
  const { data, error } = await db.from('security_alerts').select('id').limit(1);
  
  if (error) {
    console.error("Error accessing table. It may not exist or RLS is blocking:", error.message);
    return;
  }
  
  console.log("Table exists! Seeding data...");
  const alerts = [
    {
      org_name: 'TrackerP',
      severity: 'CRITICAL',
      rule_description: 'Multiple failed SSH login attempts (Brute Force)',
      wazuh_rule_id: '5710',
      wazuh_rule_level: 10,
      source_ip: '185.220.101.34',
      geo_country: 'Russia',
      geo_city: 'Moscow',
      agent_name: 'backend-server-01',
      agent_os: 'Ubuntu 22.04 LTS',
      mitre_tactic: 'Credential Access',
      mitre_technique: 'T1110 - Brute Force',
      status: 'OPEN'
    },
    {
      org_name: 'TrackerP',
      severity: 'HIGH',
      rule_description: 'Suspicious PowerShell execution detected',
      wazuh_rule_id: '9101',
      wazuh_rule_level: 8,
      source_ip: '10.0.0.45',
      geo_country: 'Internal',
      geo_city: 'LAN',
      agent_name: 'win-desktop-ceo',
      agent_os: 'Windows 11 Enterprise',
      mitre_tactic: 'Execution',
      mitre_technique: 'T1059.001 - PowerShell',
      status: 'IN_PROGRESS'
    },
    {
      org_name: 'TrackerP',
      severity: 'MEDIUM',
      rule_description: 'Successful login from unusual geolocation',
      wazuh_rule_id: '3301',
      wazuh_rule_level: 5,
      source_ip: '95.163.255.1',
      geo_country: 'North Korea',
      geo_city: 'Pyongyang',
      agent_name: 'vpn-gateway',
      agent_os: 'pfSense 2.6.0',
      mitre_tactic: 'Initial Access',
      mitre_technique: 'T1078 - Valid Accounts',
      status: 'OPEN'
    },
    {
      org_name: 'TrackerP',
      severity: 'CRITICAL',
      rule_description: 'SQL Injection attempt blocked by WAF',
      wazuh_rule_id: '31103',
      wazuh_rule_level: 12,
      source_ip: '45.133.1.22',
      geo_country: 'China',
      geo_city: 'Beijing',
      agent_name: 'prod-db-01',
      agent_os: 'Debian 11',
      mitre_tactic: 'Initial Access',
      mitre_technique: 'T1190 - Exploit Public-Facing App',
      status: 'MITIGATED',
      ai_confidence: 0.98,
      ai_action: 'Mitigation applied: IP blocked via iptables',
      responded_at: new Date(Date.now() + 45000).toISOString()
    },
    {
      org_name: 'TrackerP',
      severity: 'CRITICAL',
      rule_description: 'Ransomware Precursor: Volume Shadow Copy Deletion',
      wazuh_rule_id: '92005',
      wazuh_rule_level: 14,
      source_ip: '10.0.1.15',
      geo_country: 'Internal',
      geo_city: 'LAN',
      agent_name: 'win-fs-01',
      agent_os: 'Windows Server 2022',
      mitre_tactic: 'Impact',
      mitre_technique: 'T1490 - Inhibit System Recovery',
      status: 'MITIGATED',
      ai_confidence: 0.99,
      ai_action: 'Process killed, Volume Shadow Copy restored, endpoint isolated.',
      responded_at: new Date().toISOString()
    },
    {
      org_name: 'TrackerP',
      severity: 'CRITICAL',
      rule_description: 'Kubernetes Container Escape via Privileged Pod',
      wazuh_rule_id: '80501',
      wazuh_rule_level: 15,
      source_ip: '10.244.1.5',
      geo_country: 'Internal',
      geo_city: 'K8s Cluster',
      agent_name: 'k8s-worker-03',
      agent_os: 'Ubuntu 22.04 LTS',
      mitre_tactic: 'Privilege Escalation',
      mitre_technique: 'T1611 - Escape to Host',
      status: 'IN_PROGRESS',
      ai_confidence: 0.95,
      ai_action: 'Cordoning node and draining workloads. Requesting admin approval to terminate node.'
    },
    {
      org_name: 'TrackerP',
      severity: 'HIGH',
      rule_description: 'AWS IAM Privilege Escalation: sts:AssumeRole anomaly',
      wazuh_rule_id: '80200',
      wazuh_rule_level: 11,
      source_ip: '52.94.1.112',
      geo_country: 'USA',
      geo_city: 'Ashburn',
      agent_name: 'aws-cloudtrail',
      agent_os: 'Cloud API',
      mitre_tactic: 'Privilege Escalation',
      mitre_technique: 'T1078.004 - Cloud Accounts',
      status: 'OPEN',
      ai_confidence: 0.92,
      ai_action: 'Preparing to revoke IAM session tokens automatically.'
    },
    {
      org_name: 'TrackerP',
      severity: 'HIGH',
      rule_description: 'AI Prompt Injection Attempt Detected (LLM Jailbreak)',
      wazuh_rule_id: '75001',
      wazuh_rule_level: 10,
      source_ip: '114.114.114.114',
      geo_country: 'Unknown',
      geo_city: 'Unknown',
      agent_name: 'ai-gateway',
      agent_os: 'API Gateway',
      mitre_tactic: 'Defense Evasion',
      mitre_technique: 'T1562 - Impair Defenses',
      status: 'MITIGATED',
      ai_confidence: 0.88,
      ai_action: 'Request dropped at WAF. API Key rate limited.'
    },
    {
      org_name: 'TrackerP',
      severity: 'CRITICAL',
      rule_description: 'Supply Chain: Malicious npm package execution (preinstall script)',
      wazuh_rule_id: '60100',
      wazuh_rule_level: 14,
      source_ip: '10.0.5.20',
      geo_country: 'Internal',
      geo_city: 'CI/CD Pipeline',
      agent_name: 'jenkins-build-node',
      agent_os: 'Alpine Linux',
      mitre_tactic: 'Execution',
      mitre_technique: 'T1059.004 - Unix Shell',
      status: 'MITIGATED',
      ai_confidence: 0.99,
      ai_action: 'Pipeline aborted. Malicious package quarantined in artifact registry.'
    }
  ];

  const { error: insertError } = await db.from('security_alerts').insert(alerts);
  if (insertError) {
    console.error("Failed to seed data:", insertError.message);
  } else {
    console.log("Successfully seeded advanced AI alerts!");
  }
}

seed();
