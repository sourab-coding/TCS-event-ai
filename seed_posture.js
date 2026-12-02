import { db } from './src/localData.js';
const ORG_NAME = 'FyreWall Demo';

async function runSeed() {
  console.log("Starting Posture Data Seed...");

  const subjects = Array.from({ length: 10 }, () => crypto.randomUUID());

  // 2. Insert Security Controls
  console.log("Inserting Security Controls...");
  const controls = [
    { org_name: ORG_NAME, control_key: 'EDR', name: 'Endpoint Detection & Response', category: 'Endpoint', severity: 'CRITICAL' },
    { org_name: ORG_NAME, control_key: 'MFA', name: 'Multi-Factor Authentication', category: 'Identity', severity: 'CRITICAL' },
    { org_name: ORG_NAME, control_key: 'FW', name: 'Network Firewall', category: 'Network', severity: 'HIGH' },
    { org_name: ORG_NAME, control_key: 'DLP', name: 'Data Loss Prevention', category: 'Data', severity: 'MEDIUM' }
  ];
  await db.from('security_controls').delete().eq('org_name', ORG_NAME);
  const { data: insertedControls } = await db.from('security_controls').insert(controls).select();

  // 3. Insert Control Evaluations
  console.log("Inserting Control Evaluations...");
  const evals = [];
  for (const c of insertedControls) {
    for (const subject of subjects) {
      const rand = Math.random();
      let status = 'HEALTHY';
      if (rand > 0.95) status = 'FAILED';
      else if (rand > 0.8) status = 'WARNING';
      
      evals.push({
        org_name: ORG_NAME,
        control_id: c.id,
        asset_id: subject,
        status: status,
        score: status === 'HEALTHY' ? 100 : (status === 'WARNING' ? 75 : 0)
      });
    }
  }
  await db.from('control_evaluations').delete().eq('org_name', ORG_NAME);
  await db.from('control_evaluations').insert(evals);

  // 4. Insert Posture Findings
  console.log("Inserting Posture Findings...");
  const findings = [];
  const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  const statuses = ['OPEN', 'IN_PROGRESS', 'MITIGATED'];
  
  for (let i = 0; i < 25; i++) {
    const severity = severities[Math.floor(Math.random() * severities.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const c = insertedControls[Math.floor(Math.random() * insertedControls.length)];
    const subject = subjects[Math.floor(Math.random() * subjects.length)];
    
    findings.push({
      org_name: ORG_NAME,
      finding_key: `FIND-${Math.floor(Math.random() * 9000) + 1000}`,
      control_id: c.id,
      asset_id: subject,
      severity: severity,
      status: status,
      risk_score: severity === 'CRITICAL' ? 90 : (severity === 'HIGH' ? 70 : 40)
    });
  }
  await db.from('posture_findings').delete().eq('org_name', ORG_NAME);
  await db.from('posture_findings').insert(findings);

  // 5. Insert Configuration Drift
  console.log("Inserting Configuration Drift...");
  const drifts = [];
  for (let i = 0; i < 5; i++) {
    const subject = subjects[Math.floor(Math.random() * subjects.length)];
    drifts.push({
      org_name: ORG_NAME,
      asset_id: subject,
      config_key: 'Firewall Status',
      previous_state: 'Enabled',
      current_state: 'Disabled',
      change_actor: 'svc-admin'
    });
  }
  await db.from('configuration_drift').delete().eq('org_name', ORG_NAME);
  await db.from('configuration_drift').insert(drifts);

  console.log("Posture Data Seed Complete!");
}

runSeed().catch(console.error);
