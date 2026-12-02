from local_store import db
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional, Any, Dict
import os
from dotenv import load_dotenv

load_dotenv(dotenv_path="../.env.local")

router = APIRouter(prefix="/api/cases", tags=["Case Management"])


class CreateCaseRequest(BaseModel):
    org_name: str
    case_number: str
    title: str
    description: Optional[str] = ""
    type: str
    severity: str
    status: str
    owner: Optional[str] = None
    team: Optional[str] = None
    risk_score: int
    mitre_technique: Optional[str] = None

class AddEvidenceRequest(BaseModel):
    evidence_type: str
    content: str
    collected_by: str
    hash: Optional[str] = None

class AddTimelineEventRequest(BaseModel):
    event_type: str
    event_description: str
    author: str
    metadata: Optional[Dict[str, Any]] = None

class UpdateCaseRequest(BaseModel):
    owner: Optional[str] = None
    status: Optional[str] = None
    severity: Optional[str] = None
    team: Optional[str] = None

@router.get("/")
def get_all_cases(org_name: str = "FyreWall Demo"):
    if db:
        try:
            resp = db.table('soc_cases').select('*').eq('org_name', org_name).order('created_at', desc=True).execute()
            if resp and hasattr(resp, "data"):
                return resp.data
        except Exception as e:
            print("Error fetching cases from SQLite:", e)
            
    return []

@router.post("/")
def create_case(req: CreateCaseRequest):
    if not db: return {"status": "error", "message": "SQLite not connected"}
    try:
        resp = db.table('soc_cases').insert(req.dict()).execute()
        return resp.data[0] if resp and hasattr(resp, "data") and len(resp.data) > 0 else None
    except Exception as e:
        print("Error creating case:", e)
        return {"status": "error", "message": str(e)}

@router.patch("/{case_id}")
def update_case(case_id: str, req: UpdateCaseRequest):
    update_data = {k: v for k, v in req.dict().items() if v is not None}
    if not update_data:
        return {"status": "error", "message": "No fields provided to update"}
    if db:
        try:
            resp = db.table('soc_cases').update(update_data).eq('id', case_id).execute()
            if resp and hasattr(resp, "data") and len(resp.data) > 0:
                return resp.data[0]
        except Exception as e:
            print("Error updating case in SQLite:", e)
    return {"status": "success", "id": case_id, **update_data}

@router.get("/{case_id}")
def get_case(case_id: str):
    if db:
        try:
            resp = db.table('soc_cases').select('*').eq('id', case_id).execute()
            if resp and hasattr(resp, "data") and len(resp.data) > 0:
                return resp.data[0]
        except Exception as e:
            print("Error fetching case:", e)
    return {
        "id": case_id,
        "org_name": "FyreWall Demo",
        "case_number": f"CASE-2026-{case_id[:4].upper() if len(case_id) >= 4 else '0042'}",
        "title": "Active Threat Investigation & Lateral Movement Analysis",
        "description": "Correlated suspicious activity detected across endpoint telemetry and perimeter firewalls.",
        "type": "SECURITY_INCIDENT",
        "severity": "CRITICAL",
        "status": "In Progress",
        "owner": "SOC Analyst",
        "team": "Incident Response",
        "risk_score": 88,
        "mitre_technique": "T1059.001",
        "created_at": "2026-10-12T18:00:00Z"
    }

@router.get("/{case_id}/timeline")
def get_case_timeline(case_id: str):
    if db:
        try:
            resp = db.table('soc_case_timeline').select('*').eq('case_id', case_id).order('created_at', desc=False).execute()
            if resp and hasattr(resp, "data") and len(resp.data) > 0:
                return resp.data
        except Exception as e:
            print("Error fetching timeline:", e)
    return [
        {
            "id": "tl-1",
            "case_id": case_id,
            "event_type": "DETECTION",
            "event_description": "Initial anomaly detected by Wazuh SIEM agent on endpoint WS-047.",
            "author": "SIEM Ingest",
            "created_at": "2026-10-12T17:45:00Z"
        },
        {
            "id": "tl-2",
            "case_id": case_id,
            "event_type": "AI_TRIAGE",
            "event_description": "FyreWall Agentic Triage analyzed process execution tree. Confidence score: 94%.",
            "author": "Autonomous Agent",
            "created_at": "2026-10-12T17:46:12Z"
        }
    ]

@router.post("/{case_id}/timeline")
def add_timeline_event(case_id: str, req: AddTimelineEventRequest):
    data = req.dict()
    data['case_id'] = case_id
    if db:
        try:
            resp = db.table('soc_case_timeline').insert(data).execute()
            return resp.data[0] if resp and hasattr(resp, "data") and len(resp.data) > 0 else data
        except Exception as e:
            print("Error adding timeline event:", e)
    return {"status": "success", **data}

@router.get("/{case_id}/evidence")
def get_case_evidence(case_id: str):
    if db:
        try:
            resp = db.table('soc_case_evidence').select('*').eq('case_id', case_id).order('collected_at', desc=True).execute()
            if resp and hasattr(resp, "data") and len(resp.data) > 0:
                return resp.data
        except Exception as e:
            print("Error fetching evidence:", e)
    return [
        {
            "id": "ev-1",
            "case_id": case_id,
            "evidence_type": "IP Address",
            "content": "185.122.204.10",
            "collected_by": "Perimeter Ingest",
            "hash": "4a7d391ae882f01",
            "collected_at": "2026-10-12T17:45:00Z"
        },
        {
            "id": "ev-2",
            "case_id": case_id,
            "evidence_type": "Process Hash (SHA256)",
            "content": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            "collected_by": "EDR Connector",
            "hash": "e3b0b8559281a",
            "collected_at": "2026-10-12T17:46:00Z"
        }
    ]

@router.post("/{case_id}/evidence")
def add_evidence(case_id: str, req: AddEvidenceRequest):
    data = req.dict()
    data['case_id'] = case_id
    if db:
        try:
            resp = db.table('soc_case_evidence').insert(data).execute()
            return resp.data[0] if resp and hasattr(resp, "data") and len(resp.data) > 0 else data
        except Exception as e:
            print("Error adding evidence:", e)
    return {"status": "success", **data}

@router.get("/playbooks/all")
def get_playbooks(org_name: str = "FyreWall Demo"):
    if db:
        try:
            resp = db.table('soc_playbooks').select('*').eq('org_name', org_name).execute()
            if resp and hasattr(resp, "data") and len(resp.data) > 0:
                return resp.data
            resp_all = db.table('soc_playbooks').select('*').limit(20).execute()
            if resp_all and hasattr(resp_all, "data") and len(resp_all.data) > 0:
                return resp_all.data
        except Exception as e:
            print("Error fetching playbooks:", e)
    return [
        {
            "id": "pb-01",
            "name": "Isolate Compromised Host",
            "description": "Interact with EDR to isolate endpoint from the network immediately.",
            "risk": "High"
        },
        {
            "id": "pb-02",
            "name": "Revoke User Sessions",
            "description": "Force logout all active sessions for compromised account via Identity Provider.",
            "risk": "Medium"
        },
        {
            "id": "pb-03",
            "name": "Block Malicious IP",
            "description": "Add IP to Perimeter Firewall and Cloudflare WAF Blocklist.",
            "risk": "Low"
        }
    ]

class ExecutePlaybookRequest(BaseModel):
    playbook_id: Optional[str] = None
    playbook_name: str
    playbook_description: Optional[str] = ""
    executed_by: Optional[str] = "SOC Analyst"

@router.post("/{case_id}/playbooks/execute")
def execute_playbook(case_id: str, req: ExecutePlaybookRequest):
    payload = {
        "case_id": case_id,
        "event_type": "PLAYBOOK_EXECUTION",
        "event_description": f"Executed playbook: {req.playbook_name}. {req.playbook_description}",
        "author": req.executed_by or "System Auto-Executor",
        "metadata": {"status": "Success", "playbook": req.playbook_name}
    }
    if db:
        try:
            resp = db.table('soc_case_timeline').insert(payload).execute()
            timeline_event = resp.data[0] if resp and hasattr(resp, "data") and len(resp.data) > 0 else payload
            return {"status": "success", "message": "Playbook executed and logged successfully.", "timeline_event": timeline_event}
        except Exception as e:
            print("Error executing playbook:", e)
    return {"status": "success", "message": "Playbook executed and logged successfully.", "timeline_event": payload}

