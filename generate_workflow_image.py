from pathlib import Path
import os
from PIL import Image, ImageDraw, ImageFont

def create_workflow_image(output_path="workflow_diagram.png"):
    WIDTH = 1400
    HEIGHT = 1750
    
    # Modern Enterprise Security Palette
    BG_COLOR = (10, 15, 29)         # Deep slate dark mode
    CARD_BG = (17, 24, 39)          # Tailored Slate 900
    CARD_BORDER = (51, 65, 85)      # Slate 700 border
    TEXT_WHITE = (255, 255, 255)    # Pure White
    TEXT_LIGHT = (226, 232, 240)    # Slate 200
    TEXT_MUTED = (148, 163, 184)    # Slate 400
    
    ACCENT_CYAN = (14, 165, 233)    # Sky 500
    ACCENT_AMBER = (245, 158, 11)   # Amber 500
    ACCENT_PURPLE = (168, 85, 247)  # Purple 500
    ACCENT_RED = (239, 68, 68)      # Red 500
    ACCENT_GREEN = (16, 185, 129)   # Emerald 500
    ARROW_COLOR = (56, 189, 248)    # Sky 400

    img = Image.new("RGB", (WIDTH, HEIGHT), BG_COLOR)
    draw = ImageDraw.Draw(img)

    # Fonts
    font_dir = "C:/Windows/Fonts/"
    title_font = ImageFont.truetype(font_dir + "segoeuib.ttf", 44)
    subtitle_font = ImageFont.truetype(font_dir + "segoeui.ttf", 22)
    step_num_font = ImageFont.truetype(font_dir + "segoeuib.ttf", 17)
    step_title_font = ImageFont.truetype(font_dir + "segoeuib.ttf", 25)
    body_font = ImageFont.truetype(font_dir + "segoeui.ttf", 21)
    bullet_font = ImageFont.truetype(font_dir + "segoeui.ttf", 20)
    tag_font = ImageFont.truetype(font_dir + "segoeuib.ttf", 16)
    footer_font = ImageFont.truetype(font_dir + "segoeui.ttf", 18)

    # Subtle ambient gradient circles behind title and bottom
    for r in range(450, 0, -25):
        alpha_factor = (r / 450)
        draw.ellipse([WIDTH//2 - r, 100 - r//3, WIDTH//2 + r, 100 + r//3], fill=(12, 28, 55))
        draw.ellipse([WIDTH//2 - r, HEIGHT - 180 - r//3, WIDTH//2 + r, HEIGHT - 180 + r//3], fill=(8, 35, 35))

    # Header
    title_text = "COMPANY SECURITY PROTECTION WORKFLOW"
    t_bbox = draw.textbbox((0, 0), title_text, font=title_font)
    t_w = t_bbox[2] - t_bbox[0]
    draw.text(((WIDTH - t_w)//2, 50), title_text, font=title_font, fill=TEXT_WHITE)

    sub_text = "How FyreWall AI Safeguards the Business from Cyber Attacks (Step-by-Step)"
    s_bbox = draw.textbbox((0, 0), sub_text, font=subtitle_font)
    s_w = s_bbox[2] - s_bbox[0]
    draw.text(((WIDTH - s_w)//2, 115), sub_text, font=subtitle_font, fill=ACCENT_CYAN)

    def draw_card(x, y, w, h, badge_text, badge_color, title, lines, top_glow=True):
        # Card body
        draw.rounded_rectangle([x, y, x + w, y + h], radius=16, fill=CARD_BG, outline=CARD_BORDER, width=2)
        
        # Color accent strip on top of card
        if top_glow:
            draw.rounded_rectangle([x + 2, y + 2, x + w - 2, y + 6], radius=2, fill=badge_color)

        # Badge pill
        b_bbox = draw.textbbox((0, 0), badge_text, font=step_num_font)
        bw = b_bbox[2] - b_bbox[0] + 28
        bh = 32
        bx = x + 24
        by = y + 18
        
        pill_bg = (badge_color[0]//5 + 10, badge_color[1]//5 + 10, badge_color[2]//5 + 10)
        draw.rounded_rectangle([bx, by, bx + bw, by + bh], radius=16, fill=pill_bg, outline=badge_color, width=1)
        draw.text((bx + 14, by + 5), badge_text, font=step_num_font, fill=badge_color)

        # Title
        draw.text((bx + bw + 16, by + 3), title, font=step_title_font, fill=TEXT_WHITE)

        # Content text lines
        cur_y = y + 70
        for line in lines:
            if line.startswith("•"):
                draw.text((x + 36, cur_y), "•", font=bullet_font, fill=badge_color)
                draw.text((x + 58, cur_y), line[1:].strip(), font=bullet_font, fill=TEXT_LIGHT)
            else:
                draw.text((x + 26, cur_y), line, font=body_font, fill=TEXT_LIGHT)
            cur_y += 32

    def draw_down_arrow(cx, y1, y2, color=ARROW_COLOR):
        draw.line([(cx, y1), (cx, y2)], fill=color, width=3)
        draw.polygon([(cx - 8, y2 - 12), (cx + 8, y2 - 12), (cx, y2 + 2)], fill=color)

    card_w = 980
    card_x = (WIDTH - card_w) // 2
    gap = 40

    # Step 1
    y1 = 175
    h1 = 145
    draw_card(card_x, y1, card_w, h1, 
              "STEP 01", ACCENT_CYAN, "24/7 Watch & Continuous Monitoring",
              ["Company Computers, Laptops, Cloud & Office Network are monitored",
               "continuously like an automated digital security guard."])

    draw_down_arrow(WIDTH // 2, y1 + h1, y1 + h1 + gap)

    # Step 2
    y2 = y1 + h1 + gap
    h2 = 145
    draw_card(card_x, y2, card_w, h2,
              "STEP 02", ACCENT_AMBER, "Suspicious Activity Detected",
              ["An unknown person tries to break into company accounts, or a malicious",
               "suspicious file starts running on an employee's computer."])

    draw_down_arrow(WIDTH // 2, y2 + h2, y2 + h2 + gap)

    # Step 3
    y3 = y2 + h2 + gap
    h3 = 165
    draw_card(card_x, y3, card_w, h3,
              "STEP 03", ACCENT_PURPLE, "Smart AI Investigation",
              ["The AI Security Brain instantly analyzes the threat payload:",
               "• Is this a real danger to the company?",
               "• Which company devices or sensitive files could be harmed?"])

    draw_down_arrow(WIDTH // 2, y3 + h3, y3 + h3 + gap)

    # Step 4
    y4 = y3 + h3 + gap
    h4 = 145
    draw_card(card_x, y4, card_w, h4,
              "STEP 04", ACCENT_CYAN, "Safety Simulation & Impact Check",
              ["Before taking any defensive action, the system safely tests:",
               "• Will stopping this threat disrupt normal daily business work?"])

    # Branch Split
    split_y = y4 + h4
    branch_top_y = split_y + 36
    cx = WIDTH // 2
    draw.line([(cx, split_y), (cx, branch_top_y)], fill=ARROW_COLOR, width=3)

    left_cx = WIDTH // 2 - 255
    right_cx = WIDTH // 2 + 255

    # Horizontal connector
    draw.line([(left_cx, branch_top_y), (right_cx, branch_top_y)], fill=ARROW_COLOR, width=3)
    
    # Tag Pills
    tag_y = branch_top_y + 16
    draw_down_arrow(left_cx, branch_top_y, tag_y)
    draw_down_arrow(right_cx, branch_top_y, tag_y)

    # Left Tag: LOW RISK / CLEAR DANGER
    lt_text = "LOW RISK / CLEAR DANGER"
    lt_bbox = draw.textbbox((0, 0), lt_text, font=tag_font)
    lt_w = lt_bbox[2] - lt_bbox[0] + 30
    draw.rounded_rectangle([left_cx - lt_w//2, tag_y + 6, left_cx + lt_w//2, tag_y + 38], radius=16, fill=(45, 15, 20), outline=ACCENT_RED, width=2)
    draw.text((left_cx - lt_w//2 + 15, tag_y + 11), lt_text, font=tag_font, fill=ACCENT_RED)

    # Right Tag: HIGH-SENSITIVITY ASSET
    rt_text = "HIGH-SENSITIVITY ASSET"
    rt_bbox = draw.textbbox((0, 0), rt_text, font=tag_font)
    rt_w = rt_bbox[2] - rt_bbox[0] + 30
    draw.rounded_rectangle([right_cx - rt_w//2, tag_y + 6, right_cx + rt_w//2, tag_y + 38], radius=16, fill=(45, 30, 10), outline=ACCENT_AMBER, width=2)
    draw.text((right_cx - rt_w//2 + 15, tag_y + 11), rt_text, font=tag_font, fill=ACCENT_AMBER)

    draw_down_arrow(left_cx, tag_y + 38, tag_y + 65)
    draw_down_arrow(right_cx, tag_y + 38, tag_y + 65)

    # Side-by-side Step 5A and 5B
    col_w = 465
    y5 = tag_y + 65
    h5 = 195

    # Step 5A
    draw_card(left_cx - col_w//2, y5, col_w, h5,
              "STEP 05A", ACCENT_RED, "Instant Auto-Block",
              ["• Blocks the hacker immediately.",
               "• Locks down infected computer.",
               "• Stops data theft in seconds."])

    # Step 5B
    draw_card(right_cx - col_w//2, y5, col_w, h5,
              "STEP 05B", ACCENT_AMBER, "Human Approval Queue",
              ["• Alerts company security officer.",
               "• 1-Click button to approve action.",
               "• Prevents critical downtime."])

    # Merge arrows back together
    merge_top_y = y5 + h5
    merge_mid_y = merge_top_y + 32
    draw.line([(left_cx, merge_top_y), (left_cx, merge_mid_y)], fill=ARROW_COLOR, width=3)
    draw.line([(right_cx, merge_top_y), (right_cx, merge_mid_y)], fill=ARROW_COLOR, width=3)
    draw.line([(left_cx, merge_mid_y), (right_cx, merge_mid_y)], fill=ARROW_COLOR, width=3)

    y6_arrow_start = merge_mid_y
    y6 = merge_mid_y + 42
    draw_down_arrow(cx, y6_arrow_start, y6)

    # Step 6
    h6 = 185
    draw_card(card_x, y6, card_w, h6,
              "STEP 06", ACCENT_GREEN, "Secure & Restore",
              ["• The company remains protected and safe.",
               "• A complete incident report is recorded.",
               "• 1-Click Rollback is ready if anything needs to be undone."])

    # Footer
    footer_text = "FyreWall Autonomous SOC • 24/7 Enterprise Threat Mitigation & Business Continuity"
    f_bbox = draw.textbbox((0, 0), footer_text, font=footer_font)
    f_w = f_bbox[2] - f_bbox[0]
    draw.text(((WIDTH - f_w)//2, y6 + h6 + 35), footer_text, font=footer_font, fill=TEXT_MUTED)

    # Save PNG and JPG versions
    img.save(output_path, quality=95)
    jpg_path = output_path.replace(".png", ".jpg")
    img.save(jpg_path, quality=95)
    print(f"Workflow diagrams created:\n- {output_path}\n- {jpg_path}")

if __name__ == "__main__":
    create_workflow_image(str(Path(__file__).with_name("workflow_diagram.png")))
