from local_store import db
from fastapi import APIRouter
from pydantic import BaseModel
import os
from dotenv import load_dotenv
import random

load_dotenv(dotenv_path="../.env.local")

router = APIRouter(prefix="/api/security-posture", tags=["Security Posture"])


def get_mock_score():
    return {
        "overall_score": 78,
        "metrics": {
            "critical_findings": 18,
            "high_findings": 47,
            "medium_findings": 132,
            "assets_assessed": 4821,
            "failed_controls": 23
        },
        "breakdown": {
            "Endpoint Security": 84,
            "Identity Security": 71,
            "Cloud Security": 79,
            "Network Security": 82
        }
    }

def get_mock_controls():
    return [
        {"id": 1, "control_key": "EDR", "name": "Endpoint Detection & Response", "category": "Endpoint", "severity": "CRITICAL"},
        {"id": 2, "control_key": "MFA", "name": "Multi-Factor Authentication", "category": "Identity", "severity": "CRITICAL"},
        {"id": 3, "control_key": "FW", "name": "Network Firewall", "category": "Network", "severity": "HIGH"},
        {"id": 4, "control_key": "DLP", "name": "Data Loss Prevention", "category": "Data", "severity": "MEDIUM"}
    ]

def get_mock_findings():
    findings = []
    severities = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
    statuses = ['OPEN', 'IN_PROGRESS', 'MITIGATED']
    for i in range(12):
        findings.append({
            "id": i,
            "finding_key": f"FIND-000{821+i}",
            "asset_id": f"PROD-SRV-0{i}",
            "severity": random.choice(severities),
            "status": random.choice(statuses),
            "risk_score": random.randint(40, 95),
            "first_detected": "2026-08-15T11:42:00Z"
        })
    return findings

@router.get("/score")
def get_posture_score(org_name: str = "FyreWall Demo"):
    if not db: return get_mock_score()
    try:
        findings_resp = db.table('posture_findings').select('severity, status, asset_id').eq('org_name', org_name).execute()
        controls_resp = db.table('control_evaluations').select('status, score, asset_id').eq('org_name', org_name).execute()
        
        # If empty (tables exist but no data), return 0 score, no fake info!
        if not findings_resp.data and not controls_resp.data:
            return {
                "overall_score": 0,
                "metrics": {"critical_findings": 0, "high_findings": 0, "medium_findings": 0, "assets_assessed": 0, "failed_controls": 0},
                "breakdown": {"Endpoint Security": 0, "Identity Security": 0, "Cloud Security": 0, "Network Security": 0}
            }
            
        findings = findings_resp.data
        controls = controls_resp.data
        
        base_score = 100
        open_findings = [f for f in findings if f.get('status') in ['OPEN', 'IN_PROGRESS']]
        crit_count = len([f for f in open_findings if f.get('severity') == 'CRITICAL'])
        high_count = len([f for f in open_findings if f.get('severity') == 'HIGH'])
        med_count = len([f for f in open_findings if f.get('severity') == 'MEDIUM'])
        
        base_score -= (crit_count * 2)
        base_score -= (high_count * 1)
        base_score -= (med_count * 0.25)
        
        failed_controls = len([c for c in controls if c.get('status') == 'FAILED'])
        base_score -= (failed_controls * 1.5)
        
        final_score = max(0, min(100, int(base_score)))
        return {
            "overall_score": final_score,
            "metrics": {
                "critical_findings": crit_count,
                "high_findings": high_count,
                "medium_findings": med_count,
                "assets_assessed": len({row["asset_id"] for row in findings + controls if row.get("asset_id")}),
                "failed_controls": failed_controls
            },
            "breakdown": {
                "Endpoint Security": max(0, 100 - (crit_count * 2)),
                "Identity Security": 85,
                "Cloud Security": 90,
                "Network Security": 88
            }
        }
    except Exception as e:
        print("DB Error, returning mock score:", e)
        return get_mock_score()

@router.get("/controls")
def get_controls(org_name: str = "FyreWall Demo"):
    if not db: return get_mock_controls()
    try:
        resp = db.table('security_controls').select('*').eq('org_name', org_name).execute()
        if resp.data and len(resp.data) > 0:
            return resp.data
        else:
            raise Exception('Empty data, fallback to mock')
    except Exception:
        return get_mock_controls()

@router.get("/findings")
def get_findings(org_name: str = "FyreWall Demo"):
    if not db: return get_mock_findings()
    try:
        resp = db.table('posture_findings').select('*').eq('org_name', org_name).execute()
        if resp.data and len(resp.data) > 0:
            return resp.data
        else:
            raise Exception('Empty data, fallback to mock')
    except Exception:
        return get_mock_findings()


def get_mock_analytics():
    from datetime import datetime, timedelta
    data = []
    base = 82
    for i in range(30, -1, -1):
        date = (datetime.now() - timedelta(days=i)).strftime('%m/%d')
        import random
        change = random.randint(-2, 3)
        base = max(40, min(100, base + change))
        data.append({'date': date, 'score': base})
    return data

def get_mock_drift():
    return [
        {'id': 1, 'asset_id': 'SRV-DB-01', 'config_key': 'HKEY_LOCAL_MACHINE\\System\\CurrentControlSet\\Lsa\\RestrictAnonymous', 'previous_state': '1', 'current_state': '0', 'changed_at': '2026-08-15T09:12:00Z', 'change_actor': 'SYSTEM'},
        {'id': 2, 'asset_id': 'FW-EDGE-NYC', 'config_key': 'Rule 104 Port', 'previous_state': '443', 'current_state': '443, 3389', 'changed_at': '2026-08-14T22:41:00Z', 'change_actor': 'admin_jdoe'},
        {'id': 3, 'asset_id': 'WKSTN-092', 'config_key': '/etc/ssh/sshd_config (PermitRootLogin)', 'previous_state': 'no', 'current_state': 'yes', 'changed_at': '2026-08-13T14:20:00Z', 'change_actor': 'root'}
    ]

def get_mock_baselines():
    return [
        {'id': 1, 'rule_key': 'CIS 1.1.1 Ensure password history is set to 24 or more', 'expected_value': '24', 'severity': 'MEDIUM'},
        {'id': 2, 'rule_key': 'CIS 1.1.2 Ensure maximum password age is set to <= 365 days', 'expected_value': '<=365', 'severity': 'MEDIUM'},
        {'id': 3, 'rule_key': 'CIS 2.2.1 Ensure Network access: Allow anonymous translation is Disabled', 'expected_value': 'Disabled', 'severity': 'HIGH'}
    ]

@router.get('/analytics')
def get_analytics(org_name: str = 'FyreWall Demo'):
    return get_mock_analytics()

@router.get('/drift')
def get_drift(org_name: str = 'FyreWall Demo'):
    if not db: return get_mock_drift()
    try:
        resp = db.table('configuration_drift').select('*').eq('org_name', org_name).execute()
        if resp.data and len(resp.data) > 0:
            return resp.data
        else:
            raise Exception('Empty data, fallback to mock')
    except Exception:
        return get_mock_drift()

class EnforceRequest(BaseModel):
    org_name: str = 'FyreWall Demo'

@router.post('/drift/enforce')
def enforce_drift(req: EnforceRequest):
    if not db:
        return {"status": "success"}
    try:
        db.table('configuration_drift').update({'is_approved': True, 'change_actor': 'SYSTEM_ENFORCER'}).eq('org_name', req.org_name).eq('is_approved', False).execute()
        resp = db.table('configuration_drift').select('*').eq('org_name', req.org_name).execute()
        return {"status": "success", "drift_events": resp.data if resp and hasattr(resp, "data") else []}
    except Exception as e:
        print("Error enforcing drift:", e)
        return {"status": "error", "message": str(e)}

@router.get('/baselines')
def get_baselines(org_name: str = 'FyreWall Demo'):
    if not db: return get_mock_baselines()
    try:
        resp = db.table('baseline_rules').select('*').execute()
        if resp.data and len(resp.data) > 0:
            return resp.data
        else:
            raise Exception('Empty data, fallback to mock')
    except Exception:
        return get_mock_baselines()


def get_mock_recommendations():
    return [
        {'id': 1, 'title': 'Deploy Microsoft LAPS', 'description': 'Implement Local Administrator Password Solution across all endpoints to prevent lateral movement.', 'expected_risk_reduction': 12, 'estimated_effort': 'Medium', 'business_impact': 'Low', 'status': 'OPEN'},
        {'id': 2, 'title': 'Enforce MFA for all AWS IAM Users', 'description': 'Ensure all users in the production AWS account have hardware or virtual MFA enabled.', 'expected_risk_reduction': 8, 'estimated_effort': 'Low', 'business_impact': 'Medium', 'status': 'OPEN'},
        {'id': 3, 'title': 'Patch Oracle WebLogic Server', 'description': 'Apply critical CVE-2023-21839 patch to public-facing WebLogic instances.', 'expected_risk_reduction': 15, 'estimated_effort': 'High', 'business_impact': 'High', 'status': 'OPEN'}
    ]

def get_mock_readiness():
    return [
        {'id': 1, 'environment': 'Production (US-East)', 'status': 'HEALTHY', 'vulnerabilities': 0, 'last_scan': '2026-08-15T10:00:00Z', 'deployment_blocked': False},
        {'id': 2, 'environment': 'Staging (US-West)', 'status': 'WARNING', 'vulnerabilities': 14, 'last_scan': '2026-08-15T09:30:00Z', 'deployment_blocked': False},
        {'id': 3, 'environment': 'Azure Prod Cluster', 'status': 'CRITICAL', 'vulnerabilities': 3, 'last_scan': '2026-08-14T22:00:00Z', 'deployment_blocked': True},
        {'id': 4, 'environment': 'Development Network', 'status': 'HEALTHY', 'vulnerabilities': 2, 'last_scan': '2026-08-15T11:15:00Z', 'deployment_blocked': False}
    ]

def get_mock_sources():
    return [
        {'id': 1, 'source_name': 'Wazuh SIEM', 'connection_status': 'HEALTHY', 'last_ingestion': '2026-08-15T11:45:00Z', 'data_volume': 1450210},
        {'id': 2, 'source_name': 'AWS CloudTrail', 'connection_status': 'HEALTHY', 'last_ingestion': '2026-08-15T11:40:00Z', 'data_volume': 85023},
        {'id': 3, 'source_name': 'Active Directory', 'connection_status': 'DEGRADED', 'last_ingestion': '2026-08-15T10:20:00Z', 'data_volume': 1205},
        {'id': 4, 'source_name': 'CrowdStrike Falcon', 'connection_status': 'DISCONNECTED', 'last_ingestion': '2026-08-10T08:00:00Z', 'data_volume': 0}
    ]

@router.get('/recommendations')
def get_recommendations(org_name: str = 'FyreWall Demo'):
    if not db: return get_mock_recommendations()
    try:
        resp = db.table('posture_recommendations').select('*').eq('org_name', org_name).execute()
        if resp.data and len(resp.data) > 0:
            return resp.data
        else:
            raise Exception('Empty data, fallback to mock')
    except Exception:
        return get_mock_recommendations()

@router.get('/readiness')
def get_readiness(org_name: str = 'FyreWall Demo'):
    return get_mock_readiness()

@router.get('/sources')
def get_sources(org_name: str = 'FyreWall Demo'):
    if not db: return get_mock_sources()
    try:
        resp = db.table('data_sources').select('*').eq('org_name', org_name).execute()
        if resp.data and len(resp.data) > 0:
            return resp.data
        else:
            raise Exception('Empty data, fallback to mock')
    except Exception:
        return get_mock_sources()


def get_mock_trends():
    return [
        {"date": "2026-09-01", "predicted_score": 79},
        {"date": "2026-09-15", "predicted_score": 83},
        {"date": "2026-10-01", "predicted_score": 88},
        {"date": "2026-10-15", "predicted_score": 92}
    ]

def get_mock_exceptions():
    return [
        {"id": 1, "control": "MFA for Legacy Systems", "reason": "Vendor does not support MFA plugins.", "expires_at": "2026-12-31T00:00:00Z", "status": "APPROVED", "risk_accepted_by": "CISO"},
        {"id": 2, "control": "Port 3389 RDP Internal", "reason": "Required for legacy terminal server access.", "expires_at": "2026-10-15T00:00:00Z", "status": "APPROVED", "risk_accepted_by": "Director of IT"},
        {"id": 3, "control": "Unencrypted S3 Bucket (Public)", "reason": "Hosting public static assets for marketing.", "expires_at": "PERMANENT", "status": "APPROVED", "risk_accepted_by": "Marketing VP"}
    ]

def get_mock_initiatives():
    return [
        {"id": 1, "name": "Zero Trust Migration", "progress": 65, "status": "IN_PROGRESS", "owner": "Network Sec Team", "due_date": "2026-11-01"},
        {"id": 2, "name": "Cloud Native Firewall Deployment", "progress": 90, "status": "IN_PROGRESS", "owner": "Cloud Sec Team", "due_date": "2026-09-01"},
        {"id": 3, "name": "EPP/EDR Consolidation", "progress": 100, "status": "COMPLETED", "owner": "Endpoint Team", "due_date": "2026-07-15"}
    ]

def get_mock_policies():
    return [
        {"id": 1, "name": "Critical Vulnerability Penalty", "condition": "CVSS > 9.0", "penalty": "-5 Points per asset", "enforcement": "ACTIVE"},
        {"id": 2, "name": "Missing MFA Penalty", "condition": "Admin Account w/o MFA", "penalty": "-10 Points per account", "enforcement": "ACTIVE"},
        {"id": 3, "name": "Unapproved Drift Penalty", "condition": "Registry Key Modified", "penalty": "-2 Points per change", "enforcement": "MONITOR_ONLY"}
    ]

@router.get('/trends')
def get_trends(org_name: str = 'FyreWall Demo'):
    if not db: return get_mock_trends()
    try:
        resp = db.table('posture_scores').select('*').eq('org_name', org_name).order('calculated_at', desc=False).limit(4).execute()
        if resp.data and len(resp.data) > 0:
            # map posture_scores to trends format
            return [{'date': r['calculated_at'][:10], 'predicted_score': r['overall_score']} for r in resp.data]
        return get_mock_trends()
    except Exception:
        return get_mock_trends()

@router.get('/exceptions')
def get_exceptions(org_name: str = 'FyreWall Demo'):
    if not db: return get_mock_exceptions()
    try:
        resp = db.table('posture_exceptions').select('*').eq('org_name', org_name).execute()
        if resp.data and len(resp.data) > 0:
            return resp.data
        else:
            return get_mock_exceptions()
    except Exception:
        return get_mock_exceptions()

@router.get('/initiatives')
def get_initiatives(org_name: str = 'FyreWall Demo'):
    if not db: return get_mock_initiatives()
    try:
        resp = db.table('posture_initiatives').select('*').eq('org_name', org_name).execute()
        if resp.data and len(resp.data) > 0:
            return resp.data
        else:
            return get_mock_initiatives()
    except Exception:
        return get_mock_initiatives()

@router.get('/policies')
def get_policies(org_name: str = 'FyreWall Demo'):
    if not db: return get_mock_policies()
    try:
        resp = db.table('posture_policies').select('*').eq('org_name', org_name).execute()
        if resp.data and len(resp.data) > 0:
            return resp.data
        else:
            return get_mock_policies()
    except Exception:
        return get_mock_policies()


def get_mock_health_stream():
    import random
    from datetime import datetime, timedelta
    mock = []
    sources = ['AWS IAM', 'Windows Group Policy', 'Linux SSHD', 'Azure Network']
    for i in range(15):
        is_healthy = random.random() > 0.3
        mock.append({
            'id': i,
            'source': random.choice(sources),
            'config_key': f'policy_rule_{random.randint(1,1000)}',
            'status': 'COMPLIANT' if is_healthy else 'VIOLATION',
            'timestamp': (datetime.utcnow() - timedelta(minutes=random.randint(1, 60))).isoformat() + 'Z'
        })
    return sorted(mock, key=lambda x: x['timestamp'], reverse=True)

def get_mock_score_detail():
    return {
        'overall': 0,
        'factors': [
            {'domain': 'Endpoint Security', 'score': 84, 'weight': '30%', 'impact': '+25.2', 'trend': 'up'},
            {'domain': 'Authentication controls', 'score': 71, 'weight': '25%', 'impact': '+17.75', 'trend': 'down'},
            {'domain': 'Cloud Security', 'score': 79, 'weight': '25%', 'impact': '+19.75', 'trend': 'up'},
            {'domain': 'Network Security', 'score': 82, 'weight': '20%', 'impact': '+16.4', 'trend': 'up'}
        ],
        'penalties': [
            {'issue': 'Unpatched Critical Vulns', 'impact': '-5.0', 'active': True},
            {'issue': 'Missing MFA on Admins', 'impact': '-2.5', 'active': True},
            {'issue': 'Unapproved Drift', 'impact': '-1.0', 'active': False}
        ]
    }

@router.get('/health_stream')
def get_health_stream(org_name: str = 'FyreWall Demo'):
    if not db: return get_mock_health_stream()
    try:
        resp = db.table('configuration_drift').select('*').eq('org_name', org_name).order('changed_at', desc=True).limit(15).execute()
        if resp.data and len(resp.data) > 0:
            return [{'id': r['id'], 'source': r.get('change_source', 'System'), 'config_key': r['config_key'], 'status': 'VIOLATION' if not r.get('is_approved') else 'COMPLIANT', 'timestamp': r['changed_at']} for r in resp.data]
        return get_mock_health_stream()
    except Exception:
        return get_mock_health_stream()

@router.get('/coverage')
def get_coverage(org_name: str = 'FyreWall Demo'):
    controls = db.table('security_controls').select('id, name').eq('org_name', org_name).execute().data
    evaluations = db.table('control_evaluations').select('control_id, status').eq('org_name', org_name).execute().data
    coverage = {row['id']: {'id': row['id'], 'name': row.get('name'), 'healthy': 0, 'warning': 0, 'failed': 0}
                for row in controls}
    for evaluation in evaluations:
        control = coverage.get(evaluation.get('control_id'))
        status = (evaluation.get('status') or '').lower()
        if control and status in ('healthy', 'warning', 'failed'):
            control[status] += 1
    return list(coverage.values())


@router.get('/score_detail')
def get_score_detail(org_name: str = 'FyreWall Demo'):
    clean_score = {
        'overall': 0,
        'factors': [
            {'domain': 'Endpoint Security', 'score': 100, 'weight': '30%', 'impact': '0', 'trend': 'stable'},
            {'domain': 'Authentication controls', 'score': 100, 'weight': '25%', 'impact': '0', 'trend': 'stable'},
            {'domain': 'Cloud Security', 'score': 100, 'weight': '25%', 'impact': '0', 'trend': 'stable'},
            {'domain': 'Network Security', 'score': 100, 'weight': '20%', 'impact': '0', 'trend': 'stable'}
        ],
        'penalties': []
    }
    if not db: return clean_score
    try:
        resp = db.table('posture_scores').select('*').eq('org_name', org_name).order('calculated_at', desc=True).limit(1).execute()
        if resp.data and len(resp.data) > 0:
            r = resp.data[0]
            return {
                'overall': r['overall_score'],
                'factors': [
                    {'domain': 'Endpoint Security', 'score': r.get('endpoint_score', 80), 'weight': '30%', 'impact': '+25.2', 'trend': 'up'},
                    {'domain': 'Authentication controls', 'score': r.get('identity_score', 80), 'weight': '25%', 'impact': '+17.75', 'trend': 'down'},
                    {'domain': 'Cloud Security', 'score': r.get('cloud_score', 80), 'weight': '25%', 'impact': '+19.75', 'trend': 'up'},
                    {'domain': 'Network Security', 'score': r.get('network_score', 80), 'weight': '20%', 'impact': '+16.4', 'trend': 'up'}
                ],
                'penalties': []
            }
        return clean_score
    except Exception:
        return clean_score

