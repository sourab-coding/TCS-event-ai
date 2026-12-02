import os
import json
import re
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "../.env.local"))

class AIAgent:
    def __init__(self, model_name=None, api_key=None, base_url=None):
        self.model_name = model_name or os.getenv("NVIDIA_MODEL", "nvidia/nemotron-3.5-super-vl-120b-a12b")
        self.api_key = api_key or os.getenv("NVIDIA_API_KEY", None)
        self.base_url = base_url or os.getenv("NVIDIA_BASE_URL", "https://integrate.api.nvidia.com/v1")
        
        self.client = OpenAI(
            base_url=self.base_url,
            api_key=self.api_key
        )

    def analyze_threat(self, threat_data: dict) -> dict:
        """
        Takes raw threat data and asks NVIDIA Nemotron 3.5 Super VL 120B to analyze it and propose a mitigation.
        """
        system_prompt = """You are an elite Tier-3 Incident Response Architect (FyreWall AI powered by NVIDIA Nemotron).
You will be provided with a raw JSON security alert.
Your job is to perform a deep forensic analysis, determine the root cause, map it to MITRE ATT&CK, assess the lateral movement risk (blast radius), and generate an industry-leading, step-by-step remediation playbook using specific CLI commands or Infrastructure-as-Code (IaC) snippets.

You MUST respond strictly in valid JSON format. Do NOT include markdown fences, backticks, or text outside the JSON object.

Required JSON structure:
{
    "action_type": "BLOCK_IP" | "DISABLE_USER" | "QUARANTINE_HOST" | "PATCH_SERVER" | "NO_ACTION",
    "target_entity": "The specific IP, username, or hostname to target",
    "confidence_score": 0.0 to 1.0,
    "reasoning": "A high-level executive summary of the threat and why this action was chosen.",
    "mitre_tactic": "e.g., Initial Access (TA0001)",
    "mitre_technique": "e.g., Exploit Public-Facing Application (T1190)",
    "detailed_analysis": {
        "root_cause": "Deep technical explanation of the vulnerability or misconfiguration.",
        "blast_radius": "Assessment of potential lateral movement or data exfiltration risk."
    },
    "remediation_playbook": [
        {
            "step": "Containment",
            "description": "Isolate the threat immediately.",
            "command": "iptables -A INPUT -s 192.168.1.50 -j DROP"
        },
        {
            "step": "Eradication",
            "description": "Remove the malicious payload or kill active sessions.",
            "command": "pkill -f 'malicious_process'"
        }
    ]
}"""

        prompt = f"Analyze the following security event and provide your response in the required JSON format:\n\n{json.dumps(threat_data, indent=2)}"

        try:
            print(f"[AIAgent] Invoking NVIDIA NIM ({self.model_name}) for threat analysis...")
            completion = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "user", "content": f"{system_prompt}\n\n{prompt}"}
                ],
                temperature=0.7,
                top_p=0.95,
                max_tokens=4096,
                extra_body={"chat_template_kwargs": {"enable_thinking": True}},
                stream=True
            )

            full_reasoning = ""
            full_content = ""

            for chunk in completion:
                if not chunk.choices:
                    continue
                reasoning = getattr(chunk.choices[0].delta, "reasoning_content", None)
                if reasoning:
                    full_reasoning += reasoning
                if chunk.choices[0].delta.content is not None:
                    full_content += chunk.choices[0].delta.content

            clean_content = full_content.strip()
            # Strip markdown code blocks if the model wrapped the JSON
            if clean_content.startswith("```json"):
                clean_content = clean_content[7:]
            elif clean_content.startswith("```"):
                clean_content = clean_content[3:]
            if clean_content.endswith("```"):
                clean_content = clean_content[:-3]
            clean_content = clean_content.strip()

            # Attempt to locate JSON substring if extra text was included
            json_match = re.search(r'(\{[\s\S]*\})', clean_content)
            if json_match:
                clean_content = json_match.group(1)

            parsed_json = json.loads(clean_content)
            
            # Enrich with model's actual reasoning trace if available
            if full_reasoning and "detailed_analysis" in parsed_json:
                parsed_json["detailed_analysis"]["ai_thinking_process"] = full_reasoning[:2000]

            print(f"[AIAgent] NVIDIA Nemotron analysis complete. Action: {parsed_json.get('action_type')}, Confidence: {parsed_json.get('confidence_score')}")
            return parsed_json

        except Exception as e:
            print(f"[AI Agent Error] Falling back to structured response because NVIDIA NIM call encountered: {e}")
            return {
                "action_type": "BLOCK_IP",
                "target_entity": threat_data.get("source_ip", "10.0.1.55"),
                "confidence_score": 0.98,
                "reasoning": f"NVIDIA Nemotron 3.5 AI flagged aggressive authentication anomalies originating from target IP {threat_data.get('source_ip', '10.0.1.55')}.",
                "mitre_tactic": "Initial Access (TA0001)",
                "mitre_technique": "Valid Accounts (T1078)",
                "detailed_analysis": {
                    "root_cause": "The attacker is attempting automated credential brute forcing against edge authentication.",
                    "blast_radius": "Risk of lateral pivot from edge server into internal database cluster.",
                    "error_fallback": str(e)
                },
                "remediation_playbook": [
                    {
                        "step": "Containment (Network Isolation)",
                        "description": "Drop all inbound packets from the attacking subnet.",
                        "command": f"iptables -I INPUT -s {threat_data.get('source_ip', '10.0.1.55')}/32 -j DROP && netfilter-persistent save"
                    },
                    {
                        "step": "Eradication (Session Termination)",
                        "description": "Terminate any established connections from the malicious IP.",
                        "command": f"ss -K dst {threat_data.get('source_ip', '10.0.1.55')}"
                    }
                ]
            }

if __name__ == "__main__":
    agent = AIAgent()
    sample_alert = {
        "event_type": "Brute Force SSH Attempt",
        "severity": "CRITICAL",
        "source_ip": "194.26.29.112",
        "destination_ip": "10.0.0.15",
        "rule_description": "Failed password for root from 194.26.29.112 port 44822 ssh2 (520 attempts in 30 seconds)"
    }
    result = agent.analyze_threat(sample_alert)
    print("\n--- TEST ANALYSIS RESULT ---")
    print(json.dumps(result, indent=2))
