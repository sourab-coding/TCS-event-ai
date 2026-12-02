import os
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent / 'backend'))
from local_store import db
import uuid
import random
from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv
ORG_NAME = 'FyreWall Demo'

def run_seed():
    print("Starting Posture Data Seed...")

    subjects = [str(uuid.uuid4()) for _ in range(10)]

    # 2. Insert Security Controls
    print("Inserting Security Controls...")
    controls = [
        {'org_name': ORG_NAME, 'control_key': 'EDR', 'name': 'Endpoint Detection & Response', 'category': 'Endpoint', 'severity': 'CRITICAL'},
        {'org_name': ORG_NAME, 'control_key': 'MFA', 'name': 'Multi-Factor Authentication', 'category': 'Identity', 'severity': 'CRITICAL'},
        {'org_name': ORG_NAME, 'control_key': 'FW', 'name': 'Network Firewall', 'category': 'Network', 'severity': 'HIGH'},
        {'org_name': ORG_NAME, 'control_key': 'DLP', 'name': 'Data Loss Prevention', 'category': 'Data', 'severity': 'MEDIUM'}
    ]
    # control_res = db.table('security_controls').upsert(controls, on_conflict='org_name,control_key').execute()
    # The upsert doesn't work well without a unique constraint, let's just insert and ignore errors or delete first
    # Actually, just delete existing for idempotency
    db.table('security_controls').delete().eq('org_name', ORG_NAME).execute()
    control_res = db.table('security_controls').insert(controls).execute()
    inserted_controls = control_res.data

    # 3. Insert Control Evaluations
    print("Inserting Control Evaluations...")
    evals = []
    for c in inserted_controls:
        for subject in subjects:
            status = random.choices(['HEALTHY', 'WARNING', 'FAILED'], weights=[0.8, 0.15, 0.05])[0]
            evals.append({
                'org_name': ORG_NAME,
                'control_id': c['id'],
                'asset_id': subject,
                'status': status,
                'score': 100 if status == 'HEALTHY' else (75 if status == 'WARNING' else 0)
            })
    db.table('control_evaluations').delete().eq('org_name', ORG_NAME).execute()
    db.table('control_evaluations').insert(evals).execute()

    # 4. Insert Posture Findings
    print("Inserting Posture Findings...")
    findings = []
    for _ in range(25):
        severity = random.choices(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], weights=[0.5, 0.3, 0.15, 0.05])[0]
        status = random.choices(['OPEN', 'IN_PROGRESS', 'MITIGATED'], weights=[0.7, 0.2, 0.1])[0]
        c = random.choice(inserted_controls)
        subject = random.choice(subjects)
        findings.append({
            'org_name': ORG_NAME,
            'finding_key': f'FIND-{random.randint(1000, 9999)}',
            'control_id': c['id'],
            'asset_id': subject,
            'severity': severity,
            'status': status,
            'risk_score': 90 if severity == 'CRITICAL' else (70 if severity == 'HIGH' else 40)
        })
    db.table('posture_findings').delete().eq('org_name', ORG_NAME).execute()
    db.table('posture_findings').insert(findings).execute()

    # 5. Insert Configuration Drift
    print("Inserting Configuration Drift...")
    drifts = []
    for _ in range(5):
        subject = random.choice(subjects)
        drifts.append({
            'org_name': ORG_NAME,
            'asset_id': subject,
            'config_key': 'Firewall Status',
            'previous_state': 'Enabled',
            'current_state': 'Disabled',
            'change_actor': 'svc-admin'
        })
    db.table('configuration_drift').delete().eq('org_name', ORG_NAME).execute()
    db.table('configuration_drift').insert(drifts).execute()

    print("Posture Data Seed Complete!")

if __name__ == '__main__':
    run_seed()
