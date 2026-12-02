from fastapi import FastAPI, BackgroundTasks, Request, Response
from fastapi.middleware.cors import CORSMiddleware
import threading
import json
import uvicorn
from worker import run_worker_loop
from data_api import router as data_router
from posture_api import router as posture_router
from cases_api import router as cases_router
from detection_api import router as detection_router

app = FastAPI(title="FyreWall AI Ingest & Agent Backend")

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response: Response = await call_next(request)
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Content-Security-Policy"] = "default-src 'self'; connect-src 'self' http://localhost:8011 https://*; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

# Strict CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5177", "http://127.0.0.1:5173",
        "http://localhost:5174", "http://127.0.0.1:5174",
        "http://localhost:5176", "http://127.0.0.1:5176",
        "http://localhost:5180", "http://127.0.0.1:5180",
        "http://localhost:5000", "http://127.0.0.1:5000",
        "http://localhost:3000", "http://127.0.0.1:3000"
    ],
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

from auth_api import router as auth_router, principal, database
from local_store import workspace
from fastapi import HTTPException
from fastapi.responses import JSONResponse

app.include_router(auth_router)

@app.middleware("http")
async def scope_workspace(request, call_next):
    path = request.url.path
    if request.method == "OPTIONS" or path.startswith("/api/auth/") or path in ("/", "/docs", "/redoc", "/openapi.json"):
        return await call_next(request)
    try:
        if path in ("/api/v1/ingest", "/api/v1/telemetry/ingest", "/webhook/wazuh") and request.headers.get("x-api-key"):
            with database() as con:
                row = con.execute("SELECT id AS workspace_id, name AS workspace FROM workspaces WHERE api_key=?",
                                  (request.headers["x-api-key"],)).fetchone()
            if not row:
                raise HTTPException(401, "Invalid ingestion key.")
            user = dict(row)
        else:
            user = principal(request)
        if not user["workspace_id"]:
            raise HTTPException(403, "Create a workspace first.")
    except HTTPException as exc:
        response = JSONResponse({"detail": exc.detail}, status_code=exc.status_code)
        import re
        origin = request.headers.get("origin", "")
        if re.fullmatch(r"https?://(?:localhost|127\.0\.0\.1)(?::\d+)?", origin):
            response.headers["Access-Control-Allow-Origin"] = origin
        return response
    token = workspace.set(user)
    try:
        return await call_next(request)
    finally:
        workspace.reset(token)

app.include_router(posture_router)
app.include_router(data_router)
app.include_router(cases_router)
app.include_router(detection_router)

@app.on_event("startup")
async def startup_event():
    print("Starting AI Worker thread...")
    # Start the worker loop in a background thread so it doesn't block the API
    worker_thread = threading.Thread(target=run_worker_loop, daemon=True)
    worker_thread.start()

@app.get("/")
def read_root():
    return {"status": "FyreWall Agentic Backend Running"}

@app.post("/api/v1/ingest")
async def ingest_alert(payload: dict):
    """
    Generic ingestion endpoint for SDKs (e.g. webpixels reportThreat).
    """
    from local_store import db
    org = payload.get("org_name") or payload.get("org") or "FyreWall Demo"
    sev = (payload.get("severity") or "HIGH").upper()
    rule_desc = payload.get("rule_description") or payload.get("description") or f"Security incident: {payload.get('type', 'threat detected')}"
    
    alert_row = {
        "org_name": org,
        "severity": sev,
        "status": "OPEN",
        "rule_description": rule_desc,
        "wazuh_rule_level": 12 if sev == "CRITICAL" else 8,
        "source_ip": payload.get("source_ip", "127.0.0.1"),
        "agent_name": payload.get("agent_name", "WEB-FRONTEND"),
        "mitre_tactic": payload.get("mitre_tactic", "Initial Access"),
        "mitre_technique": "T1190" if "sql" in str(payload.get("type", "")).lower() else "T1110",
        "target_criticality": payload.get("target_criticality"),
        "raw_log": json.dumps(payload)
    }
    db.table("security_alerts").insert(alert_row).execute()
    print(f"[INGEST SUCCESS] Ingested live alert for {org}: {rule_desc}")
            
    return {"status": "success", "message": "Alert ingested into FyreWall SOC", "data": payload}


@app.post("/api/v1/telemetry/ingest")
async def ingest_real_telemetry(payload: dict):
    """
    Real Agent Telemetry Ingestion Endpoint.
    Receives JSON payload containing host, os, and raw_data (processes, network, etc)
    and stores it in raw_telemetry table for the worker to process.
    """
    from local_store import db
    
    if not db:
        return {"status": "error", "message": "SQLite client not initialized"}

    try:
        host = payload.get("host", "Unknown Host")
        os_name = payload.get("os", "Unknown OS")
        org = payload.get("org_name") or payload.get("org") or "FyreWall Demo"
        
        # Batch could contain processes, network, etc.
        data_to_insert = []
        for telemetry_type, raw_data_list in payload.get("data", {}).items():
            for item in raw_data_list:
                data_to_insert.append({
                    "org_name": org,
                    "host_name": host,
                    "os_name": os_name,
                    "telemetry_type": telemetry_type.upper(),
                    "raw_data": item,
                    "processed": False
                })
                
        if data_to_insert:
            db.table("raw_telemetry").insert(data_to_insert).execute()
            
        return {"status": "success", "message": f"Ingested {len(data_to_insert)} telemetry events"}
    except Exception as e:
        print(f"Error ingesting real telemetry: {e}")
        return {"status": "error", "message": str(e)}

from pydantic import BaseModel
from typing import Optional, Dict, Any

class WazuhRule(BaseModel):
    level: int
    description: str
    id: str
    firedtimes: Optional[int] = None

class WazuhData(BaseModel):
    srcip: Optional[str] = None
    dstuser: Optional[str] = None
    # Add other fields as needed

class WazuhDecoder(BaseModel):
    name: str

class WazuhAlert(BaseModel):
    timestamp: str
    rule: WazuhRule
    data: Optional[WazuhData] = None
    decoder: Optional[WazuhDecoder] = None

@app.post("/webhook/wazuh")
async def ingest_wazuh_alert(payload: WazuhAlert):
    """
    Ingests Wazuh alerts for detection and response.
    """
    from local_store import db
    
    if not db:
        return {"status": "error", "message": "SQLite client not initialized"}

    srcip = payload.data.srcip if payload.data else None
    # Calculate severity based on Wazuh level
    severity = "LOW"
    if payload.rule.level >= 12:
        severity = "CRITICAL"
    elif payload.rule.level >= 8:
        severity = "HIGH"
    elif payload.rule.level >= 5:
        severity = "MEDIUM"
        
    # 2. Insert into security_alerts
    alert_data = {
        "org_name": "FyreWall Demo",
        "severity": severity,
        "status": "OPEN",
        "rule_description": payload.rule.description,
        "wazuh_rule_level": payload.rule.level,
        "wazuh_rule_id": payload.rule.id,
        "source_ip": srcip,
        "mitre_tactic": "Initial Access" if payload.rule.level >= 10 else "Reconnaissance" # Rough mock
    }
    
    try:
        db.table("security_alerts").insert(alert_data).execute()
        return {"status": "success", "message": "Alert ingested."}
    except Exception as e:
        print(f"Error inserting Wazuh alert: {e}")
        return {"status": "error", "message": str(e)}

@app.get("/api/playbooks/all")
def get_all_playbooks_alias(org_name: str = "FyreWall Demo"):
    from cases_api import get_playbooks
    return get_playbooks(org_name=org_name)

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8011, reload=True)

