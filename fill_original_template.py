from pathlib import Path
import os
import shutil
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

def update_template(input_pptx, output_pptx, output_submission_pptx):
    prs = Presentation(input_pptx)
    
    # Professional Palette matching the template
    DARK_BLUE = RGBColor(15, 23, 42)      # Slate 900
    ACCENT_BLUE = RGBColor(2, 132, 199)    # Sky 600
    MUTED_TEXT = RGBColor(71, 85, 105)    # Slate 600
    CARD_BG = RGBColor(248, 250, 252)     # Slate 50
    CARD_BORDER = RGBColor(203, 213, 225) # Slate 300

    # ----------------------------------------------------
    # SLIDE 0: Title & Team Information
    # ----------------------------------------------------
    slide0 = prs.slides[0]
    s0_title = slide0.shapes[2]
    tf0 = s0_title.text_frame
    tf0.clear()
    
    # Project Title
    p = tf0.paragraphs[0]
    p.text = "Project: FyreWall AI"
    p.font.name = "Calibri"
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = ACCENT_BLUE
    p.space_after = Pt(4)

    p_sub = tf0.add_paragraph()
    p_sub.text = "Autonomous Security Operations & Threat Mitigation Agent"
    p_sub.font.name = "Calibri"
    p_sub.font.size = Pt(17)
    p_sub.font.bold = True
    p_sub.font.color.rgb = DARK_BLUE
    p_sub.space_after = Pt(16)

    # Team Info Rows
    details = [
        ("Team Name : ", "[ Your Team Name ]"),
        ("Team Leader Name : ", "[ Team Leader Name ]"),
        ("Which domain does your idea address : ", "AGENTIC AI & AUTONOMOUS WORKFLOWS")
    ]
    for label, val in details:
        p_row = tf0.add_paragraph()
        p_row.space_after = Pt(8)
        r1 = p_row.add_run()
        r1.text = label
        r1.font.name = "Calibri"
        r1.font.bold = True
        r1.font.size = Pt(18)
        r1.font.color.rgb = DARK_BLUE

        r2 = p_row.add_run()
        r2.text = val
        r2.font.name = "Calibri"
        r2.font.bold = True
        r2.font.size = Pt(18)
        r2.font.color.rgb = ACCENT_BLUE if "domain" in label.lower() else MUTED_TEXT

    # ----------------------------------------------------
    # SLIDE 1: Problem Statement
    # ----------------------------------------------------
    slide1 = prs.slides[1]
    tf1 = slide1.shapes[1].text_frame
    tf1.clear()
    
    s1_points = [
        ("Severe Alert Fatigue", "Enterprise SOC teams receive 10,000+ daily alerts. Up to 45% of critical warnings are missed or ignored due to manual triage bottlenecks."),
        ("Human Delay vs. Machine Speed", "Attackers move laterally and exfiltrate credentials in minutes; traditional manual security response takes hours or days."),
        ("Context-Blind Telemetry", "Standalone logs lack topology context—analysts cannot gauge blast radius, affected identities, or critical choke points before breaches escalate."),
        ("High Operational Overhead", "Tier-1 analysts spend 80% of their bandwidth on repetitive triage tasks, creating high burnout, staffing shortages, and breach liabilities.")
    ]
    
    for i, (heading, desc) in enumerate(s1_points):
        p = tf1.paragraphs[0] if i == 0 else tf1.add_paragraph()
        p.space_before = Pt(8)
        p.space_after = Pt(4)
        
        r1 = p.add_run()
        r1.text = f"- {heading}: "
        r1.font.name = "Calibri"
        r1.font.bold = True
        r1.font.size = Pt(15)
        r1.font.color.rgb = ACCENT_BLUE
        
        r2 = p.add_run()
        r2.text = desc
        r2.font.name = "Calibri"
        r2.font.size = Pt(13.5)
        r2.font.color.rgb = DARK_BLUE

    # ----------------------------------------------------
    # SLIDE 2: Solution & Uniqueness
    # ----------------------------------------------------
    slide2 = prs.slides[2]
    tf2 = slide2.shapes[1].text_frame
    tf2.clear()

    s2_points = [
        ("FyreWall AI (Autonomous SOC Agent)", "An autonomous agentic platform that continuously ingests telemetry, conducts root-cause forensic reasoning via local LLMs (Llama 3), and formulates multi-step containment playbooks."),
        ("Dynamic Planning vs. Brittle Rules", "Unlike legacy SOAR tools that rely on fragile static IF-THEN scripts, FyreWall dynamically maps threats to MITRE ATT&CK tactics and synthesizes tailored CLI / IaC actions."),
        ("Pre-Flight Action Simulator", "Enables analysts to test and simulate containment impact (blast radius & network reachability) in a virtual sandbox before applying live firewall or IAM policies."),
        ("Safe Autonomy & 1-Click Rollback", "Provides policy guardrails, human-in-the-loop approval queues for high-risk actions, and a 1-click rollback center to eliminate accidental production outages.")
    ]

    for i, (heading, desc) in enumerate(s2_points):
        p = tf2.paragraphs[0] if i == 0 else tf2.add_paragraph()
        p.space_before = Pt(8)
        p.space_after = Pt(4)

        r1 = p.add_run()
        r1.text = f"- {heading}: "
        r1.font.name = "Calibri"
        r1.font.bold = True
        r1.font.size = Pt(15)
        r1.font.color.rgb = ACCENT_BLUE

        r2 = p.add_run()
        r2.text = desc
        r2.font.name = "Calibri"
        r2.font.size = Pt(13.5)
        r2.font.color.rgb = DARK_BLUE

    # ----------------------------------------------------
    # SLIDE 3: Features Offered
    # ----------------------------------------------------
    slide3 = prs.slides[3]
    tf3 = slide3.shapes[1].text_frame
    tf3.clear()

    s3_features = [
        ("Autonomous AI Ingestion Worker", "Continuous daemon polling telemetry, scoring threat confidence, and initiating automated remediation."),
        ("Interactive 3D Threat Graph Topology", "Real-time Three.js force-directed visualization revealing lateral movement vectors, assets, and choke points."),
        ("Dynamic Playbook Engine", "Synthesizes and executes targeted containment CLI / IaC commands (iptables drops, host isolation, session kills)."),
        ("Action Simulation Sandbox", "Simulates mitigation actions in a sandbox prior to applying live firewall or IAM identity policies."),
        ("Human-in-the-Loop Approval Queue", "Escalates ambiguous, high-impact alerts to senior engineers with complete pre-computed decision reasoning."),
        ("Continuous Posture & Compliance Suite", "Automated scoring and audit generation for CERT-In guidelines, ISO 27001, and CIS security benchmarks.")
    ]

    for i, (feat, desc) in enumerate(s3_features):
        p = tf3.paragraphs[0] if i == 0 else tf3.add_paragraph()
        p.space_before = Pt(6)
        p.space_after = Pt(2)

        r1 = p.add_run()
        r1.text = f"- {feat}: "
        r1.font.name = "Calibri"
        r1.font.bold = True
        r1.font.size = Pt(14)
        r1.font.color.rgb = ACCENT_BLUE

        r2 = p.add_run()
        r2.text = desc
        r2.font.name = "Calibri"
        r2.font.size = Pt(13)
        r2.font.color.rgb = DARK_BLUE

    # ----------------------------------------------------
    # SLIDE 4: Workflow / Tech Stack
    # ----------------------------------------------------
    slide4 = prs.slides[4]
    tf4 = slide4.shapes[1].text_frame
    tf4.clear()

    # Workflow Section
    p_wf_head = tf4.paragraphs[0]
    p_wf_head.text = "Autonomous Workflow Pipeline:"
    p_wf_head.font.name = "Calibri"
    p_wf_head.font.bold = True
    p_wf_head.font.size = Pt(16)
    p_wf_head.font.color.rgb = ACCENT_BLUE
    p_wf_head.space_after = Pt(4)

    wf_items = [
        "1. Ingestion: Continuous streaming of telemetry (Wazuh SIEM, endpoints, SDKs) into FastAPI.",
        "2. Agent Reasoning: Local Ollama (Llama 3) analyzes alert payload, MITRE ATT&CK tactic, and blast radius.",
        "3. Verification: Action Simulator and Policy Guardrails validate command safety.",
        "4. Autonomous Mitigation: Auto-executes safe commands or pushes high-impact tasks to Approval Queue.",
        "5. Mitigation History: Stores mitigation outcomes locally for review."
    ]
    for w in wf_items:
        pw = tf4.add_paragraph()
        pw.text = f"  * {w}"
        pw.font.name = "Calibri"
        pw.font.size = Pt(12.5)
        pw.font.color.rgb = DARK_BLUE
        pw.space_after = Pt(2)

    # Tech Stack Section
    p_ts_head = tf4.add_paragraph()
    p_ts_head.space_before = Pt(8)
    p_ts_head.text = "Technology Stack:"
    p_ts_head.font.name = "Calibri"
    p_ts_head.font.bold = True
    p_ts_head.font.size = Pt(16)
    p_ts_head.font.color.rgb = ACCENT_BLUE
    p_ts_head.space_after = Pt(4)

    techs = [
        ("Agentic AI & Core LLM", "Ollama (Llama 3 Local), Prompt-Engineered Chain-of-Thought, Deterministic JSON Guardrails"),
        ("Backend Services", "FastAPI, Python 3.12, Uvicorn, Asynchronous Worker Loops, REST APIs"),
        ("Frontend & 3D Visuals", "React 19, Vite, Three.js, @react-three/fiber, 3D Force Graph, GSAP, Tailwind CSS"),
        ("Database & Realtime", "SQLite, local event storage, dashboard refresh")
    ]
    for cat, val in techs:
        pt = tf4.add_paragraph()
        pt.space_after = Pt(2)
        r1 = pt.add_run()
        r1.text = f"  * {cat}: "
        r1.font.name = "Calibri"
        r1.font.bold = True
        r1.font.size = Pt(12.5)
        r1.font.color.rgb = ACCENT_BLUE

        r2 = pt.add_run()
        r2.text = val
        r2.font.name = "Calibri"
        r2.font.size = Pt(12)
        r2.font.color.rgb = DARK_BLUE

    # ----------------------------------------------------
    # SLIDE 5: Architecture / Use-Case Diagram
    # ----------------------------------------------------
    slide5 = prs.slides[5]
    
    cards = [
        ("1. Ingestion Layer", "Wazuh SIEM • Cloud Logs • Web SDKs\n[FastAPI /api/v1/ingest -> SQLite]", Inches(0.4), Inches(2.3), Inches(2.7), Inches(3.6)),
        ("2. Agentic Core", "FyreWall AI Worker (Ollama / Llama 3)\n[MITRE ATT&CK • Blast Radius Calc]", Inches(3.3), Inches(2.3), Inches(2.7), Inches(3.6)),
        ("3. Guardrails & Safety", "Simulation Sandbox • Policy Guardrails\n[Approval Queue for High-Impact Tasks]", Inches(6.2), Inches(2.3), Inches(2.7), Inches(3.6)),
        ("4. Mitigation & UI", "Dynamic Playbook Engine (iptables/drop)\n[3D Threat Graph • Rollback Center]", Inches(9.1), Inches(2.3), Inches(2.7), Inches(3.6)),
    ]

    for title, desc, l, t, w, h in cards:
        shape = slide5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, l, t, w, h)
        shape.fill.solid()
        shape.fill.fore_color.rgb = CARD_BG
        shape.line.color.rgb = ACCENT_BLUE
        shape.line.width = Pt(1.5)

        tf = shape.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title
        p.font.name = "Calibri"
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = ACCENT_BLUE
        p.space_after = Pt(10)

        p2 = tf.add_paragraph()
        p2.text = desc
        p2.font.name = "Calibri"
        p2.font.size = Pt(13)
        p2.font.color.rgb = DARK_BLUE

    # Save version with note slide
    prs.save(output_pptx)
    print(f"Full presentation (with note slide) saved to: {output_pptx}")

    # Remove Slide 6 (Note slide) for strict 6-slide submission limit
    rId = prs.slides._sldIdLst[6].rId
    prs.part.drop_rel(rId)
    del prs.slides._sldIdLst[6]
    prs.save(output_submission_pptx)
    print(f"Submission presentation (exactly 6 slides) saved to: {output_submission_pptx}")

    # Also copy to Downloads folder for immediate access
    downloads_dest = os.path.expanduser(r"~\Downloads\MineArena_1.0_FyreWall_Submission.pptx")
    try:
        shutil.copyfile(output_submission_pptx, downloads_dest)
        print(f"Copied submission file directly to Downloads: {downloads_dest}")
    except Exception as e:
        print(f"Could not copy to Downloads: {e}")

if __name__ == "__main__":
    input_path = os.path.expanduser(r"~\Downloads\MineArena_1.0_Template.pptx")
    output_path = str(Path(__file__).with_name("MineArena_1.0_Template_Filled.pptx"))
    output_sub = str(Path(__file__).with_name("MineArena_1.0_FyreWall_Submission.pptx"))
    update_template(input_path, output_path, output_sub)
