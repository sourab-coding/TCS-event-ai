from pathlib import Path
import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def create_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Color Palette (Modern Cyber Dark Theme)
    BG_COLOR = RGBColor(11, 15, 25)        # Deep Navy / Black
    CARD_BG = RGBColor(19, 26, 43)         # Slate Blue Card
    ACCENT_CYAN = RGBColor(6, 182, 212)    # #06b6d4 Cyber Cyan
    ACCENT_GOLD = RGBColor(245, 158, 11)   # #f59e0b Amber Gold
    TEXT_WHITE = RGBColor(248, 250, 252)   # Pure White
    TEXT_MUTED = RGBColor(148, 163, 184)   # Slate Muted Gray
    CARD_BORDER = RGBColor(30, 41, 59)

    blank_layout = prs.slide_layouts[6]

    def set_slide_background(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = BG_COLOR
        bg.line.color.rgb = BG_COLOR
        return bg

    def add_card(slide, left, top, width, height, fill_color=CARD_BG, border_color=CARD_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = fill_color
        card.line.color.rgb = border_color
        card.line.width = Pt(1.5)
        return card

    def add_header(slide, title_text, category_badge="MINEARENA 1.0 • CODE COMMIT (BIET)"):
        # Header Badge
        badge_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(0.4))
        tf_b = badge_box.text_frame
        tf_b.word_wrap = True
        p_b = tf_b.paragraphs[0]
        p_b.text = category_badge.upper()
        p_b.font.size = Pt(11)
        p_b.font.bold = True
        p_b.font.color.rgb = ACCENT_GOLD

        # Slide Main Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.75), Inches(11.7), Inches(0.8))
        tf = title_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title_text
        p.font.size = Pt(22)
        p.font.bold = True
        p.font.color.rgb = TEXT_WHITE

    # ==========================================
    # SLIDE 1: TITLE SLIDE
    # ==========================================
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_background(s1)

    # Main Center Card
    add_card(s1, Inches(1.2), Inches(0.8), Inches(10.933), Inches(5.9))

    # Event badge
    tb1 = s1.shapes.add_textbox(Inches(1.8), Inches(1.2), Inches(9.7), Inches(0.5))
    p = tb1.text_frame.paragraphs[0]
    p.text = "MINEARENA 1.0  |  CODE COMMIT — BIET DAVANGERE"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = ACCENT_GOLD

    # Project Title
    tb_title = s1.shapes.add_textbox(Inches(1.8), Inches(1.8), Inches(9.7), Inches(1.2))
    p = tb_title.text_frame.paragraphs[0]
    p.text = "FyreWall AI"
    p.font.size = Pt(44)
    p.font.bold = True
    p.font.color.rgb = ACCENT_CYAN

    p2 = tb_title.text_frame.add_paragraph()
    p2.text = "Autonomous Security Operations & Threat Mitigation Agent"
    p2.font.size = Pt(20)
    p2.font.color.rgb = TEXT_WHITE

    # Metadata Block (Team, Lead, Domain)
    meta_card = add_card(s1, Inches(1.8), Inches(3.4), Inches(9.7), Inches(2.7), fill_color=RGBColor(15, 23, 42))
    tb_meta = s1.shapes.add_textbox(Inches(2.1), Inches(3.6), Inches(9.1), Inches(2.3))
    tf = tb_meta.text_frame
    tf.word_wrap = True

    items = [
        ("Team Name :", "[ Your Team Name ]"),
        ("Team Leader Name :", "[ Team Leader Name ]"),
        ("Team Members :", "[ Member 1, Member 2, Member 3 ]"),
        ("Which domain does your idea address :", "AGENTIC AI & AUTONOMOUS WORKFLOWS")
    ]

    for i, (label, val) in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(10)
        run1 = p.add_run()
        run1.text = f"{label} "
        run1.font.bold = True
        run1.font.size = Pt(15)
        run1.font.color.rgb = ACCENT_GOLD if "domain" in label.lower() else TEXT_MUTED

        run2 = p.add_run()
        run2.text = val
        run2.font.bold = True
        run2.font.size = Pt(16)
        run2.font.color.rgb = ACCENT_CYAN if "domain" in label.lower() else TEXT_WHITE

    # ==========================================
    # SLIDE 2: PROBLEM STATEMENT
    # ==========================================
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_background(s2)
    add_header(s2, "What problem are you solving? Support it with a brief explanation.")

    cards_data_s2 = [
        ("Massive Alert Fatigue", "Enterprise SOC teams receive 10,000+ alerts daily. Up to 45% of high-severity alerts go uninvestigated due to manual triage bottlenecks.", ACCENT_CYAN),
        ("Human Delay vs. Machine Speed", "Attackers move laterally and exfiltrate credentials in minutes; traditional manual security workflows take hours or days to respond.", ACCENT_GOLD),
        ("Context-Blind Infrastructure", "Isolated log monitors lack network topology awareness, failing to map blast radius, identity risks, or choke points before breaches escalate.", ACCENT_CYAN),
        ("High SOC Burnout & Costs", "Tier-1 analysts spend 80% of their time on repetitive rule checks, causing severe talent shortages and surging enterprise liability.", ACCENT_GOLD),
    ]

    for idx, (title, desc, color) in enumerate(cards_data_s2):
        col = idx % 2
        row = idx // 2
        left = Inches(0.8 + col * 5.95)
        top = Inches(1.8 + row * 2.6)
        add_card(s2, left, top, Inches(5.65), Inches(2.3))

        tb = s2.shapes.add_textbox(left + Inches(0.3), top + Inches(0.25), Inches(5.05), Inches(1.8))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = f"• {title}"
        p.font.size = Pt(18)
        p.font.bold = True
        p.font.color.rgb = color

        p_desc = tf.add_paragraph()
        p_desc.space_before = Pt(8)
        p_desc.text = desc
        p_desc.font.size = Pt(14)
        p_desc.font.color.rgb = TEXT_WHITE

    # ==========================================
    # SLIDE 3: PROPOSED SOLUTION & UNIQUENESS
    # ==========================================
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_background(s3)
    add_header(s3, "Describe your solution. How different is it from existing ideas?")

    # Left: The Solution
    add_card(s3, Inches(0.8), Inches(1.8), Inches(5.65), Inches(5.1))
    tb_sol = s3.shapes.add_textbox(Inches(1.1), Inches(2.0), Inches(5.05), Inches(4.7))
    tf_sol = tb_sol.text_frame
    tf_sol.word_wrap = True

    p = tf_sol.paragraphs[0]
    p.text = "FyreWall AI: Autonomous Agentic SOC"
    p.font.size = Pt(19)
    p.font.bold = True
    p.font.color.rgb = ACCENT_CYAN

    sol_bullets = [
        "Continuous Autonomous Agent: Listens to live telemetry, infers threats using local LLM reasoning, and autonomously executes multi-step mitigations.",
        "Dynamic MITRE ATT&CK Mapping: Instantly identifies root causes, techniques (e.g., T1190), and calculates lateral movement blast radius.",
        "Precision Playbook Synthesis: Synthesizes deterministic containment CLI / IaC actions (IP drops, host quarantine, credential revocations).",
        "Autonomous Decision Center: Classifies actions into auto-mitigation or human escalation based on verified confidence thresholds."
    ]
    for b in sol_bullets:
        p_b = tf_sol.add_paragraph()
        p_b.space_before = Pt(10)
        p_b.text = f"✔ {b}"
        p_b.font.size = Pt(13)
        p_b.font.color.rgb = TEXT_WHITE

    # Right: How It Differs From Existing Ideas
    add_card(s3, Inches(6.75), Inches(1.8), Inches(5.75), Inches(5.1))
    tb_diff = s3.shapes.add_textbox(Inches(7.05), Inches(2.0), Inches(5.15), Inches(4.7))
    tf_diff = tb_diff.text_frame
    tf_diff.word_wrap = True

    p = tf_diff.paragraphs[0]
    p.text = "Key Differentiators vs. Legacy SOAR"
    p.font.size = Pt(19)
    p.font.bold = True
    p.font.color.rgb = ACCENT_GOLD

    diff_bullets = [
        ("Rigid Rules vs. Agentic Reasoning", "Existing SOAR platforms break on unknown attacks; FyreWall plans multi-step containment dynamically."),
        ("Pre-Flight Action Simulator", "Test-runs mitigations against a simulated digital twin before live production execution."),
        ("One-Click Instant Rollback Center", "Zero fear of production outages; any agent action can be undone in seconds."),
        ("Mitigation History", "Immutable reasoning logs explain every decision for full CERT-In & enterprise compliance.")
    ]
    for title, desc in diff_bullets:
        p_d = tf_diff.add_paragraph()
        p_d.space_before = Pt(10)
        r1 = p_d.add_run()
        r1.text = f"★ {title}: "
        r1.font.bold = True
        r1.font.size = Pt(13)
        r1.font.color.rgb = ACCENT_CYAN

        r2 = p_d.add_run()
        r2.text = desc
        r2.font.size = Pt(12)
        r2.font.color.rgb = TEXT_WHITE

    # ==========================================
    # SLIDE 4: LIST OF FEATURES OFFERED
    # ==========================================
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_background(s4)
    add_header(s4, "List of features offered by the solution")

    features = [
        ("Autonomous AI Ingestion & Worker", "Self-running background agent polling live alerts, scoring risk, and executing playbooks.", ACCENT_CYAN),
        ("3D Threat Topology & Choke Points", "Interactive Three.js visual force graph exposing lateral movement vectors and blast radius.", ACCENT_GOLD),
        ("Dynamic Playbook Engine", "Auto-generates and validates containment steps (iptables, account disablement, process kills).", ACCENT_CYAN),
        ("Action Simulation Sandbox", "Simulate remediation actions in virtual sandbox prior to applying live firewall or identity rules.", ACCENT_GOLD),
        ("Human-in-the-Loop Approval Queue", "Escalates ambiguous, high-impact alerts to senior engineers with pre-formulated decisions.", ACCENT_CYAN),
        ("Compliance & Posture Center", "Real-time automated compliance auditing against CERT-In, ISO 27001, and CIS benchmarks.", ACCENT_GOLD)
    ]

    for idx, (title, desc, color) in enumerate(features):
        col = idx % 3
        row = idx // 3
        left = Inches(0.8 + col * 3.95)
        top = Inches(1.8 + row * 2.6)
        add_card(s4, left, top, Inches(3.75), Inches(2.3))

        tb = s4.shapes.add_textbox(left + Inches(0.2), top + Inches(0.2), Inches(3.35), Inches(1.9))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = color

        p_desc = tf.add_paragraph()
        p_desc.space_before = Pt(8)
        p_desc.text = desc
        p_desc.font.size = Pt(12.5)
        p_desc.font.color.rgb = TEXT_WHITE

    # ==========================================
    # SLIDE 5: WORKFLOW & TECH STACK
    # ==========================================
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_background(s5)
    add_header(s5, "Workflow & Technology Stack")

    # Left: Workflow Pipeline (Inches 0.8 to 6.3)
    add_card(s5, Inches(0.8), Inches(1.8), Inches(5.65), Inches(5.1))
    tb_wf = s5.shapes.add_textbox(Inches(1.05), Inches(2.0), Inches(5.15), Inches(4.7))
    tf_wf = tb_wf.text_frame
    tf_wf.word_wrap = True

    p = tf_wf.paragraphs[0]
    p.text = "Autonomous Workflow Pipeline"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = ACCENT_CYAN

    wf_steps = [
        ("1. Ingestion", "Stream logs from Wazuh SIEM, cloud endpoints, and SDKs via FastAPI."),
        ("2. Agent Reasoning", "Ollama (Llama 3) analyzes telemetry, MITRE tactics, & blast radius."),
        ("3. Guardrail Check", "Policy guardrails & Simulation Lab verify action safety."),
        ("4. Autonomous Mitigation", "Auto-executes safe commands or pushes high-impact tasks to Approval Queue."),
        ("5. Mitigation History", "Logs reasoning trail to SQLite & readies 1-click rollback snapshot.")
    ]

    for step, detail in wf_steps:
        p_s = tf_wf.add_paragraph()
        p_s.space_before = Pt(8)
        r1 = p_s.add_run()
        r1.text = f"{step}: "
        r1.font.bold = True
        r1.font.size = Pt(13)
        r1.font.color.rgb = ACCENT_GOLD

        r2 = p_s.add_run()
        r2.text = detail
        r2.font.size = Pt(12)
        r2.font.color.rgb = TEXT_WHITE

    # Right: Tech Stack (Inches 6.75 to 12.5)
    add_card(s5, Inches(6.75), Inches(1.8), Inches(5.75), Inches(5.1))
    tb_ts = s5.shapes.add_textbox(Inches(7.05), Inches(2.0), Inches(5.15), Inches(4.7))
    tf_ts = tb_ts.text_frame
    tf_ts.word_wrap = True

    p = tf_ts.paragraphs[0]
    p.text = "Technology Stack"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = ACCENT_GOLD

    tech_categories = [
        ("Agentic AI & Core LLM", "Ollama (Llama 3 Local), Prompt-Engineered Chain-of-Thought, Deterministic JSON Guardrails"),
        ("Backend Services", "FastAPI, Python 3.12, Uvicorn, Asynchronous Worker Loops, REST APIs"),
        ("Frontend & 3D Visuals", "React 19, Vite, Three.js, @react-three/fiber, 3D Force Graph, GSAP, Tailwind CSS"),
        ("Database & Realtime", "SQLite, local event storage, dashboard refresh"),
        ("Security Telemetry", "Wazuh Agent Integration, MITRE ATT&CK Matrix, CERT-In Framework")
    ]

    for cat, items in tech_categories:
        p_c = tf_ts.add_paragraph()
        p_c.space_before = Pt(8)
        r1 = p_c.add_run()
        r1.text = f"• {cat}:\n"
        r1.font.bold = True
        r1.font.size = Pt(13)
        r1.font.color.rgb = ACCENT_CYAN

        r2 = p_c.add_run()
        r2.text = f"  {items}"
        r2.font.size = Pt(12)
        r2.font.color.rgb = TEXT_WHITE

    # ==========================================
    # SLIDE 6: HIGH-LEVEL ARCHITECTURE & USE-CASE DIAGRAM
    # ==========================================
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_background(s6)
    add_header(s6, "High-Level Architecture & Use-Case Diagram")

    # High Level Diagram Visual Layout
    # Row 1: 3 horizontal pipeline stages
    stages = [
        ("1. Telemetry Ingestion", "Wazuh SIEM • Cloud Logs • Web Endpoints\n[FastAPI /api/v1/ingest]", ACCENT_CYAN),
        ("2. Agentic Reasoning Core", "FyreWall AI Worker • Ollama (Llama 3)\n[MITRE ATT&CK • Blast Radius Calc]", ACCENT_GOLD),
        ("3. Verification & Safety", "Simulation Lab • Policy Guardrails\n[Approval Queue for High-Risk Actions]", ACCENT_CYAN),
    ]

    for i, (st, desc, col) in enumerate(stages):
        left = Inches(0.8 + i * 3.95)
        top = Inches(1.8)
        add_card(s6, left, top, Inches(3.75), Inches(2.2))
        tb = s6.shapes.add_textbox(left + Inches(0.2), top + Inches(0.2), Inches(3.35), Inches(1.8))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = st
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = col
        p_d = tf.add_paragraph()
        p_d.space_before = Pt(8)
        p_d.text = desc
        p_d.font.size = Pt(12.5)
        p_d.font.color.rgb = TEXT_WHITE

    # Row 2: Bottom 2 Broad Blocks
    # Action & Execution Layer
    add_card(s6, Inches(0.8), Inches(4.3), Inches(5.65), Inches(2.6))
    tb_exec = s6.shapes.add_textbox(Inches(1.05), Inches(4.5), Inches(5.15), Inches(2.2))
    tf_e = tb_exec.text_frame
    tf_e.word_wrap = True
    p = tf_e.paragraphs[0]
    p.text = "4. Execution & Automated Remediation"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = ACCENT_GOLD

    exec_items = [
        "Dynamic Playbook Execution (iptables DROP, host isolation)",
        "Zero-Downtime Rollback Center (Instant reversal snapshots)",
        "Security Alerts & Case Management"
    ]
    for it in exec_items:
        p_it = tf_e.add_paragraph()
        p_it.space_before = Pt(6)
        p_it.text = f"⚡ {it}"
        p_it.font.size = Pt(12)
        p_it.font.color.rgb = TEXT_WHITE

    # Real-Time SOC Command Center Layer
    add_card(s6, Inches(6.75), Inches(4.3), Inches(5.75), Inches(2.6))
    tb_cmd = s6.shapes.add_textbox(Inches(7.05), Inches(4.5), Inches(5.15), Inches(2.2))
    tf_c = tb_cmd.text_frame
    tf_c.word_wrap = True
    p = tf_c.paragraphs[0]
    p.text = "5. Enterprise SOC Command Center"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = ACCENT_CYAN

    cmd_items = [
        "3D Graph Visualization of Lateral Movement Vectors",
        "Continuous Security Posture & Exposure Score Tracking",
        "Mitigation History & CERT-In Reports"
    ]
    for it in cmd_items:
        p_it = tf_c.add_paragraph()
        p_it.space_before = Pt(6)
        p_it.text = f"🛡 {it}"
        p_it.font.size = Pt(12)
        p_it.font.color.rgb = TEXT_WHITE

    output_path = str(Path(__file__).with_name("FyreWall_MineArena_Presentation.pptx"))
    prs.save(output_path)
    print(f"Presentation saved successfully at: {output_path}")

if __name__ == "__main__":
    create_deck()
