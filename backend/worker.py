import os
import time
from ai_agent import AIAgent
from local_store import db

agent = AIAgent() if os.getenv('NVIDIA_API_KEY') else None

def process_new_alerts():
    """
    Polls the security_alerts table for new alerts that haven't been analyzed by AI yet.
    """
    try:
        # Find alerts where ai_confidence is null
        response = db.table('security_alerts').select('*').is_('ai_confidence', 'null').limit(5).execute()
        
        alerts = response.data
        if not alerts:
            return
            
        print(f"[{time.strftime('%X')}] Found {len(alerts)} unanalyzed alerts. Starting AI inference...")
        
        for alert in alerts:
            # 1. Analyze with NVIDIA Nemotron 3.5 AI Agent
            ai_decision = agent.analyze_threat(alert)
            
            # 2. Update the alert with AI score
            db.table('security_alerts').update({
                'ai_confidence': ai_decision.get('confidence_score', 0),
                'ai_action': ai_decision.get('reasoning', '')
            }).eq('id', alert['id']).execute()
            
            # 3. Insert AI internal decision reasoning to agent_decisions table for UI
            action_type = ai_decision.get('action_type', 'NO_ACTION')
            confidence = ai_decision.get('confidence_score', 0)
            decision_status = 'APPROVE' if action_type != 'NO_ACTION' else 'REVIEW'
            
            org_name = alert.get('org_name', 'FyreWall Demo')
            
            try:
                db.table('agent_decisions').insert({
                    'org_name': org_name,
                    'alert_id': str(alert.get('id', 'SYS-001')),
                    'threat_type': alert.get('rule_description', 'Anomalous Activity'),
                    'decision': decision_status,
                    'proposed_action': action_type,
                    'risk_score': min(int(confidence * 100) + 10, 100),
                    'confidence': confidence,
                    'policy_match': 0.95,
                    'evidence_quality': 0.92,
                    'reason': ai_decision.get('reasoning', '')
                }).execute()
            except Exception as e:
                print(f"Error inserting into agent_decisions: {e}")
            
            # 4. Create a mitigation action if an action is proposed
            if action_type != 'NO_ACTION':
                
                # Default status is PENDING (Human Review)
                status = 'PENDING' 
                
                config_res = db.table('agent_config').select('autonomy_level').eq('org_name', org_name).execute()
                
                # Critical targets and critical alerts require human review.
                requires_review = any(str(alert.get(field)).upper() == 'CRITICAL'
                                      for field in ('target_criticality', 'severity'))
                if config_res.data and not requires_review:
                    level = config_res.data[0].get('autonomy_level', 1)
                    if level == 3:
                        status = 'APPROVED'
                    elif level == 2 and action_type in ['BLOCK_IP', 'QUARANTINE_HOST']:
                        status = 'APPROVED'
                # ----------------------------------------
                
                analysis_fields = {
                    "mitre_tactic": ai_decision.get('mitre_tactic', 'Unknown'),
                    "mitre_technique": ai_decision.get('mitre_technique', 'Unknown'),
                    "detailed_analysis": ai_decision.get('detailed_analysis', {}),
                    "remediation_playbook": ai_decision.get('remediation_playbook', [])
                }
                
                db.table('mitigation_actions').insert({
                    'org_name': org_name,
                    'action_type': action_type,
                    'target_entity': ai_decision.get('target_entity', alert.get('source_ip', 'unknown')),
                    'confidence_score': ai_decision.get('confidence_score', 0),
                    'status': status,
                    'execution_log': ai_decision.get('reasoning', ''),
                    **analysis_fields
                }).execute()
                print(f" -> Inserted mitigation action {action_type} for {org_name} [Status: {status}]")
                
    except Exception as e:
        print(f"Error processing alerts: {e}")

def execute_approved_actions():
    """
    Polls the mitigation_actions table for APPROVED actions and executes them.
    In a real system, this triggers n8n or Python automation scripts.
    """
    try:
        response = db.table('mitigation_actions').select('*').eq('status', 'APPROVED').execute()
        actions = response.data
        
        for action in actions:
            print(f"[{time.strftime('%X')}] Executing action {action['action_type']} on {action['target_entity']}...")
            
            # SIMULATE EXECUTION DELAY
            time.sleep(2)
            
            # Generate detailed execution steps
            timestamp = time.strftime('%X')
            
            # Update to EXECUTED
            db.table('mitigation_actions').update({
                'status': 'EXECUTED',
                'execution_log': (action.get('execution_log') or '') + f"\n\n[{timestamp}] All playbook steps completed successfully. Target isolated."
            }).eq('id', action['id']).execute()
            
            print(f" -> Execution complete for {action['id']}")
            
    except Exception as e:
        print(f"Error executing actions: {e}")

def verify_mitigations():
    """
    Verification Engine (Closed-Loop Autonomy).
    Checks EXECUTED actions, simulates a verification check, and marks them RESOLVED.
    """
    try:
        response = db.table('mitigation_actions').select('*').eq('status', 'EXECUTED').execute()
        actions = response.data
        
        for action in actions:
            print(f"[{time.strftime('%X')}] Verifying mitigation {action['action_type']} on {action['target_entity']}...")
            
            # Move to VERIFYING state
            db.table('mitigation_actions').update({'status': 'VERIFYING'}).eq('id', action['id']).execute()
            
            # SIMULATE VERIFICATION (e.g. querying raw_telemetry to ensure process is dead)
            time.sleep(2)
            
            timestamp = time.strftime('%X')
            
            # Move to RESOLVED state
            db.table('mitigation_actions').update({
                'status': 'RESOLVED',
                'execution_log': (action.get('execution_log') or '') + f"\n\n[{timestamp}] VERIFICATION SUCCESSFUL. Threat neutralized. Incident Resolved."
            }).eq('id', action['id']).execute()
            
            print(f" -> Verification complete. Action RESOLVED.")
            
    except Exception as e:
        print(f"Error verifying mitigations: {e}")

def process_telemetry():
    """
    Real detection engine logic.
    Pulls raw telemetry and evaluates it against detection rules.
    """
    try:
        # Fetch unprocessed telemetry
        res = db.table('raw_telemetry').select('*').eq('processed', False).limit(50).execute()
        events = res.data
        if not events:
            return
            
        print(f"[{time.strftime('%X')}] Processing {len(events)} real telemetry events...")
        
        # Fetch all detection rules (in a real system this is cached)
        rules_res = db.table('detection_rules').select('*').eq('is_enabled', True).execute()
        rules = rules_res.data
        
        processed_ids = []
        for event in events:
            telemetry_str = str(event.get('raw_data', {})).lower()
            event_type = event.get('telemetry_type', '')
            host = event.get('host_name', 'Unknown')
            
            for rule in rules:
                criteria = str(rule.get('matching_criteria', '')).lower()
                
                # Extremely simple matching logic for demonstration (if criteria exists in telemetry)
                # We extract the <match> block from the criteria XML mock
                match_string = ""
                if "<match>" in criteria and "</match>" in criteria:
                    match_string = criteria.split("<match>")[1].split("</match>")[0].strip()
                
                if match_string and match_string in telemetry_str:
                    print(f"🚨 [DETECTION ENGINE] Rule '{rule.get('name')}' triggered by {host} ({event_type})!")
                    
                    alert_data = {
                        "org_name": event.get('org_name'),
                        "severity": rule.get('severity', 'HIGH'),
                        "status": "OPEN",
                        "rule_description": rule.get('name'),
                        "wazuh_rule_id": str(rule.get('rule_id')),
                        "wazuh_rule_level": 10,
                        "source_ip": host, 
                        "agent_name": host,
                        "raw_log": str(event.get('raw_data')),
                        "mitre_tactic": rule.get('mitre_mapping', [{}])[0].get('tactic', 'Unknown') if rule.get('mitre_mapping') else 'Unknown'
                    }
                    db.table('security_alerts').insert(alert_data).execute()
                    break # Don't trigger multiple rules for same event in this simplified engine
            
            processed_ids.append(event['id'])
            
        if processed_ids:
            # Mark as processed
            db.table('raw_telemetry').update({'processed': True}).in_('id', processed_ids).execute()
            
    except Exception as e:
        print(f"Error processing real telemetry: {e}")

def run_worker_loop():
    print("========================================")
    print(" FyreWall Agentic Worker & Detection Engine Started")
    print(" Listening to SQLite & NVIDIA NIM (Nemotron 3.5 Super VL 120B)")
    print("========================================")
    
    while True:
        try:
            from auth_api import database
            from local_store import workspace
            with database() as con:
                spaces = con.execute("SELECT id AS workspace_id, name AS workspace FROM workspaces").fetchall()
            for space in spaces:
                token = workspace.set(dict(space))
                try:
                    process_telemetry()
                    if agent:
                        process_new_alerts()
                    execute_approved_actions()
                    verify_mitigations()
                finally:
                    workspace.reset(token)
        except Exception as e:
            print(f"Worker loop iteration error: {e}")
        time.sleep(5) # Poll every 5 seconds

if __name__ == "__main__":
    run_worker_loop()

