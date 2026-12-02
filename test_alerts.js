import { db } from './src/localData.js';

async function testAlerts() {
  console.log('Testing SQLite Alerts Schema...');

  try {
    const mockAlerts = [
      {
        org_name: 'FyreWall Demo',
        severity: 'CRITICAL',
        status: 'OPEN',
        rule_description: 'Suspicious PowerShell Download and Execute',
        wazuh_rule_level: 12,
        wazuh_rule_id: '91802',
        mitre_tactic: 'Execution',
        mitre_tactic_id: 'TA0002',
        mitre_technique: 'Command and Scripting Interpreter',
        mitre_technique_id: 'T1059',
        source_ip: '185.122.204.10',
        geo_city: 'Moscow',
        geo_country: 'Russia',
        agent_name: 'WIN-SERVER-01',
        agent_os: 'Windows Server 2022',
        ioc_type: 'IP Address',
        ioc_value: '185.122.204.10',
        ioc_verdict: 'MALICIOUS',
        raw_log: 'powershell.exe -ExecutionPolicy Bypass -windowstyle hidden -enc JABm... (Suspicious Payload)'
      },
      {
        org_name: 'FyreWall Demo',
        severity: 'HIGH',
        status: 'IN_PROGRESS',
        rule_description: 'Multiple Failed Login Attempts (Brute Force)',
        wazuh_rule_level: 10,
        wazuh_rule_id: '5712',
        mitre_tactic: 'Credential Access',
        mitre_tactic_id: 'TA0006',
        mitre_technique: 'Brute Force',
        mitre_technique_id: 'T1110',
        source_ip: '10.0.4.55',
        geo_city: '',
        geo_country: 'Internal Network',
        agent_name: 'DESKTOP-HR-04',
        agent_os: 'Windows 11',
        raw_log: 'sshd: Failed password for root from 10.0.4.55 port 22 ssh2'
      }
    ];

    const { data, error } = await db.from('security_alerts').insert(mockAlerts).select();
    
    if (error) throw new Error(`Failed to insert alerts: ${error.message}`);
    
    console.log(`✅ Successfully inserted ${data.length} test alerts!`);
  } catch (err) {
    console.error(`❌ TEST FAILED:`, err.message);
  }
}

testAlerts();
