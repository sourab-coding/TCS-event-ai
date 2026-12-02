import { db } from './src/localData.js';

const ORG_NAME = 'FyreWall Demo';

const playbooks = [
  {
    org_name: ORG_NAME,
    name: 'Isolate Affected Endpoints',
    description: 'Automatically quarantines endpoints that are communicating with known malicious IPs by pushing rules to the perimeter firewall.',
    trigger_condition: { condition: 'severity == HIGH', threat_type: 'LATERAL_MOVEMENT' },
    requires_approval: false,
    is_active: true
  },
  {
    org_name: ORG_NAME,
    name: 'Block IP at Gateway',
    description: 'Pushes null-route configuration to edge routers to instantly drop all traffic from blacklisted command-and-control servers.',
    trigger_condition: { condition: 'confidence > 0.95', threat_type: 'EXTERNAL_C2' },
    requires_approval: true,
    is_active: true
  },
  {
    org_name: ORG_NAME,
    name: 'Revoke Compromised Credentials',
    description: 'Immediately disables active sessions and forces a password reset for user identities flagged as compromised by the AI.',
    trigger_condition: { condition: 'severity >= MEDIUM', threat_type: 'IDENTITY_THEFT' },
    requires_approval: true,
    is_active: true
  },
  {
    org_name: ORG_NAME,
    name: 'Isolate Kubernetes Node',
    description: 'AI executes cordoning and draining of compromised K8s nodes, rolling back to last known good container state.',
    trigger_condition: { condition: 'severity == CRITICAL', threat_type: 'CONTAINER_ESCAPE' },
    requires_approval: true,
    is_active: true
  },
  {
    org_name: ORG_NAME,
    name: 'Revoke AWS IAM Session',
    description: 'Instantly invalidates STS tokens and revokes IAM roles for users exhibiting anomalous cloud administrative behavior.',
    trigger_condition: { condition: 'confidence > 0.90', threat_type: 'CLOUD_PRIVILEGE_ESCALATION' },
    requires_approval: false,
    is_active: true
  },
  {
    org_name: ORG_NAME,
    name: 'Halt Process and Quarantine File',
    description: 'AI pauses the suspected ransomware process in memory, kills the execution tree, and restores the volume shadow copy.',
    trigger_condition: { condition: 'severity == CRITICAL', threat_type: 'RANSOMWARE' },
    requires_approval: false,
    is_active: true
  },
  {
    org_name: ORG_NAME,
    name: 'Block AI Model Access',
    description: 'Dynamically adjusts WAF rules to drop API requests exhibiting prompt injection patterns against LLM endpoints.',
    trigger_condition: { condition: 'confidence > 0.85', threat_type: 'PROMPT_INJECTION' },
    requires_approval: false,
    is_active: true
  },
  {
    org_name: ORG_NAME,
    name: 'Disable Malicious CI/CD Pipeline',
    description: 'Stops GitHub Actions / Jenkins pipelines if suspicious code injection or unauthorized dependency alterations are detected.',
    trigger_condition: { condition: 'severity == HIGH', threat_type: 'SUPPLY_CHAIN_POISONING' },
    requires_approval: true,
    is_active: true
  }
];

async function seedData() {
  console.log('Seeding Agentic Playbooks...');
  const { data, error } = await db.from('agent_playbooks').upsert(playbooks);
  if (error) {
    console.error('Error seeding playbooks:', error);
  } else {
    console.log('Successfully seeded advanced AI playbooks!');
  }
}

seedData();
