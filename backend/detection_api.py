from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import time

router = APIRouter(prefix="/api/v1/detections", tags=["Detections Laboratory"])

class RuleReplayRequest(BaseModel):
    name: str
    criteria: str
    stage: int = 1

@router.post("/replay")
async def replay_detection(payload: RuleReplayRequest):
    """
    Replays a proposed detection rule against historical raw telemetry
    to calculate False Positives and True Positives before deployment.
    """
    from local_store import db
    
    if not db:
        raise HTTPException(status_code=500, detail="Database not initialized")
        
    start_time = time.time()
    
    try:
        # Fetch historical telemetry (e.g., last 1000 events)
        res = db.table('raw_telemetry').select('*').order('created_at', desc=True).limit(1000).execute()
        events = res.data
        
        match_count = 0
        matched_events = []
        
        criteria_lower = payload.criteria.lower()
        
        for event in events:
            telemetry_str = str(event.get('raw_data', {})).lower()
            
            # Simple substring match for the laboratory demo
            # In production, this would use a robust AST or JSONPath evaluator
            if criteria_lower in telemetry_str:
                match_count += 1
                matched_events.append({
                    "id": event.get('id'),
                    "host": event.get('host_name'),
                    "timestamp": event.get('created_at'),
                    "type": event.get('telemetry_type')
                })
                
        execution_time_ms = int((time.time() - start_time) * 1000)
        
        return {
            "status": "success",
            "rule_name": payload.name,
            "events_scanned": len(events),
            "match_count": match_count,
            "execution_time_ms": execution_time_ms,
            "sample_matches": matched_events[:5]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
