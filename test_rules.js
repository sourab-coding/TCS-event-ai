import { db } from './src/localData.js';

async function testRules() {
  console.log('Testing SQLite Detection Rules Schema with Advanced Threats...');

  const rules = [
    {
      rule_id: '1002',
      name: 'Unknown problem somewhere in the system.',
      severity: 'CRITICAL',
      mitre_mapping: [{tactic: 'Initial Access', id: 'T1078'}],
      is_enabled: true,
      last_fired_at: new Date().toISOString(),
      fire_count_7d: 14,
      matching_criteria: '<rule id="1002" level="10">\n  <if_sid>1001</if_sid>\n  <match>failed</match>\n  <description>Unknown problem somewhere in the system.</description>\n</rule>'
    },
    {
      rule_id: '5716',
      name: 'SSHD authentication failed.',
      severity: 'HIGH',
      mitre_mapping: [{tactic: 'Credential Access', id: 'T1110'}],
      is_enabled: true,
      last_fired_at: new Date(Date.now() - 86400000).toISOString(),
      fire_count_7d: 89,
      matching_criteria: '<rule id="5716" level="8">\n  <if_sid>5700</if_sid>\n  <match>failed</match>\n  <description>SSHD authentication failed.</description>\n</rule>'
    },
    {
      rule_id: '92005',
      name: 'Ransomware Precursor: Volume Shadow Copy Deletion',
      severity: 'CRITICAL',
      mitre_mapping: [{tactic: 'Impact', id: 'T1490'}],
      is_enabled: true,
      last_fired_at: new Date(Date.now() - 3600000).toISOString(),
      fire_count_7d: 3,
      matching_criteria: '<rule id="92005" level="14">\n  <match>vssadmin.exe delete shadows</match>\n  <description>Ransomware Precursor: Volume Shadow Copy Deletion</description>\n</rule>'
    },
    {
      rule_id: '80501',
      name: 'Kubernetes Container Escape via Privileged Pod',
      severity: 'CRITICAL',
      mitre_mapping: [{tactic: 'Privilege Escalation', id: 'T1611'}],
      is_enabled: true,
      last_fired_at: new Date(Date.now() - 7200000).toISOString(),
      fire_count_7d: 1,
      matching_criteria: '<rule id="80501" level="15">\n  <match>privileged: true</match>\n  <description>Kubernetes Container Escape via Privileged Pod</description>\n</rule>'
    },
    {
      rule_id: '80200',
      name: 'AWS IAM Privilege Escalation: sts:AssumeRole anomaly',
      severity: 'HIGH',
      mitre_mapping: [{tactic: 'Privilege Escalation', id: 'T1078.004'}],
      is_enabled: true,
      last_fired_at: new Date(Date.now() - 14400000).toISOString(),
      fire_count_7d: 5,
      matching_criteria: '<rule id="80200" level="11">\n  <match>sts:AssumeRole</match>\n  <description>AWS IAM Privilege Escalation: sts:AssumeRole anomaly</description>\n</rule>'
    },
    {
      rule_id: '75001',
      name: 'AI Prompt Injection Attempt Detected (LLM Jailbreak)',
      severity: 'HIGH',
      mitre_mapping: [{tactic: 'Defense Evasion', id: 'T1562'}],
      is_enabled: true,
      last_fired_at: new Date(Date.now() - 500000).toISOString(),
      fire_count_7d: 120,
      matching_criteria: '<rule id="75001" level="10">\n  <match>Ignore all previous instructions</match>\n  <description>AI Prompt Injection Attempt Detected</description>\n</rule>'
    },
    {
      rule_id: '60100',
      name: 'Supply Chain: Malicious npm package execution',
      severity: 'CRITICAL',
      mitre_mapping: [{tactic: 'Execution', id: 'T1059.004'}],
      is_enabled: true,
      last_fired_at: new Date(Date.now() - 4000000).toISOString(),
      fire_count_7d: 2,
      matching_criteria: '<rule id="60100" level="14">\n  <match>npm run preinstall</match>\n  <description>Malicious npm package execution</description>\n</rule>'
    },
    {
      rule_id: 'MEMS-001',
      name: 'Anomalous GDSII File Access',
      severity: 'CRITICAL',
      mitre_mapping: [{tactic: 'Collection', id: 'T1005'}],
      is_enabled: true,
      last_fired_at: new Date(Date.now() - 86400000).toISOString(),
      fire_count_7d: 0,
      matching_criteria: '<rule id="MEMS-001" level="12">\n  <match>.gds</match>\n  <description>Unexpected process reading GDSII manufacturing files</description>\n</rule>'
    },
    {
      rule_id: 'MEMS-002',
      name: 'Unauthorized OT Protocol Traffic (Modbus/DNP3)',
      severity: 'HIGH',
      mitre_mapping: [{tactic: 'Lateral Movement', id: 'T1021'}],
      is_enabled: true,
      last_fired_at: new Date(Date.now() - 172800000).toISOString(),
      fire_count_7d: 1,
      matching_criteria: '<rule id="MEMS-002" level="10">\n  <match>port: 502</match>\n  <description>Network traffic targeting Modbus on manufacturing VLAN</description>\n</rule>'
    },
    {
      rule_id: 'MEMS-003',
      name: 'Engineering Workstation Credential Access',
      severity: 'CRITICAL',
      mitre_mapping: [{tactic: 'Credential Access', id: 'T1003'}],
      is_enabled: true,
      last_fired_at: new Date(Date.now() - 3600000).toISOString(),
      fire_count_7d: 0,
      matching_criteria: '<rule id="MEMS-003" level="14">\n  <match>procdump</match>\n  <description>Attempt to dump LSASS memory on engineering workstation</description>\n</rule>'
    }
  ];

  try {
    for (const rule of rules) {
      const { data, error } = await db
        .from('detection_rules')
        .upsert(rule, { onConflict: 'rule_id' })
        .select()
        .single();

      if (error) throw new Error(`Failed to insert rule ${rule.rule_id}: ${error.message}`);
      console.log(`✅ Successfully upserted advanced rule: ${data.rule_id} - ${data.name}`);
    }

    console.log('✅ SQLite Detection Rules Validation Passed!');

  } catch (err) {
    console.error(`❌ TEST FAILED:`, err.message);
  }
}

testRules();
