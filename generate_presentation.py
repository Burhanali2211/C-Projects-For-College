import os
import io
from PIL import Image, ImageDraw, ImageFont
import pptx
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

# ---------------------------------------------------------
# CONSTANTS & PALETTE (Matching CrowdMenu aesthetic)
# ---------------------------------------------------------
W, H = 3840, 2160  # 4K resolution (16:9 widescreen)

BG_MINT = (230, 241, 238)      # #E6F1EE
BG_CREAM = (246, 243, 236)     # #F6F3EC
CLR_DARK_TEAL = (19, 61, 53)   # #133D35 (Headlines)
CLR_TEAL = (14, 90, 74)        # #0E5A4A (Accents, Eyebrows, Badges)
CLR_GOLD = (217, 155, 38)      # #D99B26 (Amber/Gold highlight)
CLR_BANNER_BG = (254, 245, 217)# #FEF5D9 (Light warm callout)
CLR_CARD_BG = (255, 255, 255)  # #FFFFFF
CLR_TEXT_DARK = (31, 41, 55)   # #1F2937 (Charcoal body)
CLR_TEXT_MUTED = (100, 116, 139)# #64748B (Slate subtext)
CLR_BAR_BG = (232, 227, 213)   # #E8E3D5 (Inactive track)
CLR_CARD_BORDER = (226, 232, 240) # #E2E8F0

# System Fonts
FONT_IMPACT = "C:/Windows/Fonts/impact.ttf"
FONT_SANS_BOLD = "C:/Windows/Fonts/segoeuib.ttf"
FONT_SANS_REG = "C:/Windows/Fonts/segoeui.ttf"
FONT_BAHNSCHRIFT = "C:/Windows/Fonts/bahnschrift.ttf"

def get_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except:
        return ImageFont.load_default()

# ---------------------------------------------------------
# DRAWING HELPERS
# ---------------------------------------------------------
def draw_card(draw, box, bg_color, border_color=None, left_pill_color=None, pill_width=22, radius=32):
    x0, y0, x1, y1 = box
    draw.rounded_rectangle([x0, y0, x1, y1], radius=radius, fill=bg_color, outline=border_color, width=2 if border_color else 0)
    if left_pill_color:
        draw.rounded_rectangle([x0, y0, x0 + pill_width, y1], radius=radius, fill=left_pill_color)
        draw.rectangle([x0 + pill_width//2, y0, x0 + pill_width, y1], fill=left_pill_color)
        draw.rectangle([x0 + pill_width, y0 + 1, x1 - 1, y1 - 1], fill=bg_color)

def draw_header(draw, eyebrow_text, title_text, slide_num_str):
    # Eyebrow
    f_eyebrow = get_font(FONT_SANS_BOLD, 46)
    draw.text((240, 150), eyebrow_text, fill=CLR_TEAL, font=f_eyebrow)
    
    # Title in Impact font (Condensed, punchy, identical to CrowdMenu)
    f_title = get_font(FONT_IMPACT, 126)
    draw.text((240, 230), title_text, fill=CLR_DARK_TEAL, font=f_title)
    
    # Gold accent line
    draw.rounded_rectangle([(240, 395), (480, 410)], radius=7, fill=CLR_GOLD)
    
    # Footer
    f_footer = get_font(FONT_SANS_BOLD, 36)
    draw.text((240, 1980), "DESIGN THINKING • MINI PROJECT", fill=CLR_TEXT_MUTED, font=f_footer)
    draw.text((3360, 1980), slide_num_str, fill=CLR_TEXT_MUTED, font=f_footer)

def draw_bottom_banner(draw, text):
    x0, y0, x1, y1 = 240, 1680, 3600, 1860
    draw.rounded_rectangle([x0, y0, x1, y1], radius=24, fill=CLR_BANNER_BG)
    draw.rounded_rectangle([x0, y0, x0 + 18, y1], radius=9, fill=CLR_GOLD)
    
    f_banner = get_font(FONT_SANS_BOLD, 46)
    draw.text((x0 + 60, y0 + 55), text, fill=CLR_DARK_TEAL, font=f_banner)

# ---------------------------------------------------------
# SLIDES GENERATION (4K)
# ---------------------------------------------------------
def build_slide_1():
    im = Image.new('RGB', (W, H), color=BG_MINT)
    draw = ImageDraw.Draw(im)
    
    f_eyebrow = get_font(FONT_SANS_BOLD, 52)
    draw.text((240, 360), "A MINI PROJECT ON", fill=CLR_TEAL, font=f_eyebrow)
    
    # Hero Title in Impact font
    f_title = get_font(FONT_IMPACT, 320)
    draw.text((230, 430), "CAMPUS BANK", fill=CLR_DARK_TEAL, font=f_title)
    
    f_sub = get_font(FONT_SANS_BOLD, 74)
    draw.text((240, 830), "Don't wait in long campus queues.", fill=CLR_TEXT_DARK, font=f_sub)
    draw.text((240, 925), "Transact instantly and securely at the terminal.", fill=CLR_TEXT_DARK, font=f_sub)
    
    # Gold accent line
    draw.rounded_rectangle([(240, 1070), (480, 1086)], radius=8, fill=CLR_GOLD)
    
    # Author Block
    f_name = get_font(FONT_SANS_BOLD, 68)
    f_meta = get_font(FONT_SANS_REG, 48)
    draw.text((240, 1140), "Burhan Ali", fill=CLR_DARK_TEAL, font=f_name)
    draw.text((240, 1230), "BCA · 3rd Semester · Submitted to Saba Ma'am", fill=CLR_TEXT_MUTED, font=f_meta)
    
    # Footer
    f_footer = get_font(FONT_SANS_BOLD, 38)
    draw.text((240, 1980), "DESIGN THINKING • MINI PROJECT", fill=CLR_TEXT_MUTED, font=f_footer)
    draw.text((3360, 1980), "01 / 07", fill=CLR_TEXT_MUTED, font=f_footer)
    return im

def build_slide_2():
    im = Image.new('RGB', (W, H), color=BG_CREAM)
    draw = ImageDraw.Draw(im)
    draw_header(draw, "01 · THE OLD WAY", "MANUAL REGISTERS. SLOW COUNTERS. ZERO SAFEGUARDS.", "02 / 07")
    
    cards = [
        ("ENDLESS QUEUES", 
         "Students lose 20+ minutes of lecture breaks waiting in line just to verify tuition payments, submit fees, or check cash balances.", CLR_TEAL),
        ("CALCULATION ERRORS", 
         "Paper ledgers create arithmetic slips, accidental overdrafts, and misplaced balance records across academic semesters.", CLR_GOLD),
        ("NO PIN PROTECTION", 
         "Physical passbooks and paper slips can be lost or forged with zero automated lockout against unauthorized access.", CLR_TEAL)
    ]
    
    card_w = 1060
    card_h = 920
    y_start = 540
    gap = 90
    
    f_card_title = get_font(FONT_IMPACT, 72)
    f_card_body = get_font(FONT_SANS_REG, 46)
    
    for i, (title, desc, clr) in enumerate(cards):
        x = 240 + i * (card_w + gap)
        draw_card(draw, [x, y_start, x + card_w, y_start + card_h], CLR_CARD_BG, 
                  border_color=CLR_CARD_BORDER, left_pill_color=clr, pill_width=22, radius=36)
        
        draw.text((x + 70, y_start + 85), title, fill=CLR_DARK_TEAL, font=f_card_title)
        
        words = desc.split()
        lines = []
        cur = []
        for w in words:
            test = " ".join(cur + [w])
            if draw.textbbox((0, 0), test, font=f_card_body)[2] > (card_w - 140):
                lines.append(" ".join(cur))
                cur = [w]
            else:
                cur.append(w)
        if cur:
            lines.append(" ".join(cur))
            
        cur_y = y_start + 230
        for l in lines:
            draw.text((x + 70, cur_y), l, fill=CLR_TEXT_DARK, font=f_card_body)
            cur_y += 75
            
    draw_bottom_banner(draw, "The big gap: manual counters rely on slow paperwork with no real-time safeguards or automated security.")
    return im

def build_slide_3():
    im = Image.new('RGB', (W, H), color=BG_MINT)
    draw = ImageDraw.Draw(im)
    draw_header(draw, "02 · THE BIG IDEA", "CAMPUS ATM: SELF-SERVICE BANKING AT A KEYSTROKE.", "03 / 07")
    
    steps = [
        ("1", "AUTHENTICATE", "4-Digit PIN gatekeeper verifies user identity before granting menu access.", CLR_TEAL),
        ("2", "INQUIRE", "Instant two-decimal precision balance readout ($5,000.00) on demand.", CLR_TEAL),
        ("3", "DEPOSIT", "Input validation rejects zero, negative amounts, and accidental characters.", CLR_GOLD),
        ("4", "WITHDRAW", "Real-time overdraft guard blocks transactions exceeding available funds.", CLR_TEAL),
        ("5", "PIN CHANGE", "Protected update requires current PIN match and 4-digit range check.", CLR_TEAL)
    ]
    
    card_w = 600
    card_h = 860
    y_start = 580
    gap = 90
    
    f_badge = get_font(FONT_IMPACT, 72)
    f_step_title = get_font(FONT_IMPACT, 62)
    f_step_body = get_font(FONT_SANS_REG, 42)
    
    for i, (num, title, desc, clr) in enumerate(steps):
        x = 240 + i * (card_w + gap)
        
        # Circle badge centered over card
        circle_r = 75
        circle_cx = x + card_w // 2
        circle_cy = y_start - 10
        draw.ellipse([circle_cx - circle_r, circle_cy - circle_r, circle_cx + circle_r, circle_cy + circle_r], fill=clr)
        bbox = draw.textbbox((0, 0), num, font=f_badge)
        nw, nh = bbox[2] - bbox[0], bbox[3] - bbox[1]
        draw.text((circle_cx - nw/2, circle_cy - nh/2 - 6), num, fill=(255, 255, 255), font=f_badge)
        
        # Card
        draw_card(draw, [x, y_start + 70, x + card_w, y_start + card_h], CLR_CARD_BG, 
                  border_color=CLR_CARD_BORDER, left_pill_color=clr, pill_width=18, radius=32)
        
        # Title centered horizontally inside card
        t_box = draw.textbbox((0, 0), title, font=f_step_title)
        tw = t_box[2] - t_box[0]
        draw.text((x + (card_w - tw)//2, y_start + 130), title, fill=CLR_DARK_TEAL, font=f_step_title)
        
        words = desc.split()
        lines = []
        cur = []
        for w in words:
            test = " ".join(cur + [w])
            if draw.textbbox((0, 0), test, font=f_step_body)[2] > (card_w - 110):
                lines.append(" ".join(cur))
                cur = [w]
            else:
                cur.append(w)
        if cur:
            lines.append(" ".join(cur))
            
        cur_y = y_start + 250
        for l in lines:
            draw.text((x + 55, cur_y), l, fill=CLR_TEXT_DARK, font=f_step_body)
            cur_y += 68
            
    draw_bottom_banner(draw, "Overdraft or bad input? The system safely blocks the error and preserves your funds.")
    return im

def build_slide_4():
    im = Image.new('RGB', (W, H), color=BG_CREAM)
    draw = ImageDraw.Draw(im)
    draw_header(draw, "03 · DESIGN THINKING", "CAMPUS BANKING IN 5 SIMPLE STEPS.", "04 / 07")
    
    stages = [
        ("1", "EMPATHISE", "Understand friction", 
         "Students lose class time in queues. Counter staff suffer manual ledger fatigue.", CLR_TEAL),
        ("2", "DEFINE", "Name real problem", 
         "Campus needs an offline, tamper-proof terminal where students transact safely in seconds.", CLR_TEAL),
        ("3", "IDEATE", "Design smart logic", 
         "Brute-force PIN lockout, input buffer clearing loops, and real-time balance guardrails.", CLR_GOLD),
        ("4", "PROTOTYPE", "Build working engine", 
         "Developed an interactive C console system featuring do-while menu cycles and modular handlers.", CLR_TEAL),
        ("5", "TEST", "Learn from edge cases", 
         "Stress-tested invalid keystrokes ('abc'), negative amounts, overdrafts, and brute-force attempts.", CLR_TEAL)
    ]
    
    card_w = 600
    card_h = 860
    y_start = 580
    gap = 90
    
    f_badge = get_font(FONT_IMPACT, 72)
    f_stage_title = get_font(FONT_IMPACT, 58)
    f_sub = get_font(FONT_SANS_BOLD, 36)
    f_stage_body = get_font(FONT_SANS_REG, 40)
    
    for i, (num, title, sub, desc, clr) in enumerate(stages):
        x = 240 + i * (card_w + gap)
        
        circle_r = 75
        circle_cx = x + card_w // 2
        circle_cy = y_start - 10
        draw.ellipse([circle_cx - circle_r, circle_cy - circle_r, circle_cx + circle_r, circle_cy + circle_r], fill=clr)
        bbox = draw.textbbox((0, 0), num, font=f_badge)
        nw, nh = bbox[2] - bbox[0], bbox[3] - bbox[1]
        draw.text((circle_cx - nw/2, circle_cy - nh/2 - 6), num, fill=(255, 255, 255), font=f_badge)
        
        draw_card(draw, [x, y_start + 70, x + card_w, y_start + card_h], CLR_CARD_BG, 
                  border_color=CLR_CARD_BORDER, left_pill_color=clr, pill_width=18, radius=32)
        
        t_box = draw.textbbox((0, 0), title, font=f_stage_title)
        tw = t_box[2] - t_box[0]
        draw.text((x + (card_w - tw)//2, y_start + 125), title, fill=CLR_DARK_TEAL, font=f_stage_title)
        
        s_box = draw.textbbox((0, 0), sub, font=f_sub)
        sw = s_box[2] - s_box[0]
        draw.text((x + (card_w - sw)//2, y_start + 205), sub, fill=clr, font=f_sub)
        
        words = desc.split()
        lines = []
        cur = []
        for w in words:
            test = " ".join(cur + [w])
            if draw.textbbox((0, 0), test, font=f_stage_body)[2] > (card_w - 105):
                lines.append(" ".join(cur))
                cur = [w]
            else:
                cur.append(w)
        if cur:
            lines.append(" ".join(cur))
            
        cur_y = y_start + 285
        for l in lines:
            draw.text((x + 55, cur_y), l, fill=CLR_TEXT_DARK, font=f_stage_body)
            cur_y += 66
            
    draw_bottom_banner(draw, "It's a loop, not a one-way road. Every edge-case test strengthens the system logic.")
    return im

def build_slide_5():
    im = Image.new('RGB', (W, H), color=BG_MINT)
    draw = ImageDraw.Draw(im)
    draw_header(draw, "04 · THE DIFFERENCE", "OLD MANUAL COUNTER VS CAMPUS MINI-ATM.", "05 / 07")
    
    tbl_x = 240
    tbl_y = 520
    tbl_w = 3360
    tbl_h = 1000
    row_h = 160
    
    col_w1 = 820
    col_w2 = 1270
    col_w3 = 1270
    
    draw.rounded_rectangle([tbl_x, tbl_y, tbl_x + tbl_w, tbl_y + tbl_h], radius=32, fill=(255, 255, 255), outline=CLR_CARD_BORDER, width=2)
    draw.rounded_rectangle([tbl_x, tbl_y, tbl_x + tbl_w, tbl_y + row_h], radius=32, fill=CLR_TEAL)
    draw.rectangle([tbl_x, tbl_y + row_h - 32, tbl_x + tbl_w, tbl_y + row_h], fill=CLR_TEAL)
    
    f_th = get_font(FONT_IMPACT, 64)
    f_td_dim = get_font(FONT_SANS_BOLD, 46)
    f_td = get_font(FONT_SANS_REG, 44)
    f_td_bold = get_font(FONT_SANS_BOLD, 44)
    
    draw.text((tbl_x + 60, tbl_y + 45), "What matters", fill=(255, 255, 255), font=f_th)
    draw.text((tbl_x + col_w1 + 60, tbl_y + 45), "Old Manual Counter", fill=(255, 255, 255), font=f_th)
    draw.text((tbl_x + col_w1 + col_w2 + 60, tbl_y + 45), "Campus Mini-ATM System", fill=(255, 255, 255), font=f_th)
    
    rows_data = [
        ("Authentication", "Signatures & paper slips (easily spoofed)", "4-Digit secret PIN with 3-attempt auto-lock"),
        ("Access Speed", "15–20 minutes waiting in physical queue", "Instant response (< 1 second at terminal)"),
        ("Overdraft Guard", "Human bookkeeping mistakes possible", "Real-time verification (amount > balance blocked)"),
        ("Error Recovery", "Manual scratch-outs and register delays", "while (getchar() != '\\n') flushes bad keys"),
        ("Account Audit", "Delayed manual passbook printing", "Instant mini-statement with balance & status")
    ]
    
    cur_y = tbl_y + row_h
    row_step = (tbl_h - row_h) / len(rows_data)
    for i, (dim, old_val, new_val) in enumerate(rows_data):
        draw.line([(tbl_x, cur_y), (tbl_x + tbl_w, cur_y)], fill=CLR_CARD_BORDER, width=2)
        draw.text((tbl_x + 60, cur_y + 45), dim, fill=CLR_DARK_TEAL, font=f_td_dim)
        draw.text((tbl_x + col_w1 + 60, cur_y + 45), old_val, fill=CLR_TEXT_DARK, font=f_td)
        draw.text((tbl_x + col_w1 + col_w2 + 60, cur_y + 45), new_val, fill=CLR_TEAL, font=f_td_bold)
        cur_y += row_step
        
    draw.line([(tbl_x + col_w1, tbl_y), (tbl_x + col_w1, tbl_y + tbl_h)], fill=CLR_CARD_BORDER, width=2)
    draw.line([(tbl_x + col_w1 + col_w2, tbl_y), (tbl_x + col_w1 + col_w2, tbl_y + tbl_h)], fill=CLR_CARD_BORDER, width=2)
    
    draw_bottom_banner(draw, "The big change: from slow human paperwork to automated real-time protection.")
    return im

def build_slide_6():
    im = Image.new('RGB', (W, H), color=BG_CREAM)
    draw = ImageDraw.Draw(im)
    draw_header(draw, "05 · THE SIMULATION", "TRANSACTION STRESS TEST: APPROVED VS BLOCKED.", "06 / 07")
    
    chart_x = 240
    chart_y = 520
    scenarios = [
        ("Valid Deposit · +$1,500.00", 0.90, CLR_TEAL, "New Balance: $6,500.00"),
        ("Valid Withdrawal · -$1,000.00", 0.70, CLR_TEAL, "New Balance: $5,500.00"),
        ("Overdraft Attempt · -$8,000.00", 0.35, CLR_GOLD, "Blocked: Exceeds Funds"),
        ("Negative Input · -$500.00", 0.20, CLR_GOLD, "Blocked: Amount <= 0"),
        ("Invalid Characters · 'abc'", 0.15, CLR_GOLD, "Blocked: Buffer Cleared")
    ]
    
    f_label = get_font(FONT_SANS_BOLD, 46)
    f_bar_meta = get_font(FONT_SANS_REG, 40)
    f_thresh = get_font(FONT_IMPACT, 42)
    
    cur_y = chart_y + 40
    bar_h = 100
    bar_max_w = 1100
    
    thresh_x = chart_x + 820 + int(bar_max_w * 0.65)
    draw.line([(thresh_x, chart_y + 10), (thresh_x, chart_y + 900)], fill=(120, 140, 135), width=4)
    draw.text((thresh_x - 140, chart_y - 45), "Starting Balance ($5,000)", fill=CLR_DARK_TEAL, font=f_thresh)
    
    for label, ratio, clr, meta in scenarios:
        draw.text((chart_x, cur_y + 20), label, fill=CLR_TEXT_DARK, font=f_label)
        bx0 = chart_x + 820
        bx1 = bx0 + bar_max_w
        draw.rounded_rectangle([bx0, cur_y, bx1, cur_y + bar_h], radius=24, fill=CLR_BAR_BG)
        
        bar_fill_w = int(bar_max_w * ratio)
        draw.rounded_rectangle([bx0, cur_y, bx0 + bar_fill_w, cur_y + bar_h], radius=24, fill=clr)
        draw.text((bx0 + 30, cur_y + 24), meta, fill=(255, 255, 255) if ratio > 0.4 else CLR_TEXT_DARK, font=f_bar_meta)
        cur_y += 180
        
    rc_x = 2360
    rc_w = 1240
    rc_h = 420
    
    f_rc_title = get_font(FONT_IMPACT, 72)
    f_rc_body = get_font(FONT_SANS_REG, 44)
    
    draw_card(draw, [rc_x, chart_y, rc_x + rc_w, chart_y + rc_h], CLR_CARD_BG,
              border_color=CLR_CARD_BORDER, left_pill_color=CLR_TEAL, pill_width=22, radius=36)
    draw.text((rc_x + 70, chart_y + 65), "APPROVED TRANSACTIONS", fill=CLR_DARK_TEAL, font=f_rc_title)
    draw.text((rc_x + 70, chart_y + 170), "Valid amounts safely update balance.", fill=CLR_TEXT_DARK, font=f_rc_body)
    draw.text((rc_x + 70, chart_y + 240), "2 transactions executed successfully.", fill=CLR_TEXT_MUTED, font=f_rc_body)
    
    draw_card(draw, [rc_x, chart_y + 480, rc_x + rc_w, chart_y + 480 + rc_h], CLR_CARD_BG,
              border_color=CLR_CARD_BORDER, left_pill_color=CLR_GOLD, pill_width=22, radius=36)
    draw.text((rc_x + 70, chart_y + 545), "BLOCKED BY SAFEGUARDS", fill=CLR_DARK_TEAL, font=f_rc_title)
    draw.text((rc_x + 70, chart_y + 650), "Overdrafts & corrupt inputs are blocked.", fill=CLR_TEXT_DARK, font=f_rc_body)
    draw.text((rc_x + 70, chart_y + 720), "Account balance kept completely safe.", fill=CLR_TEXT_MUTED, font=f_rc_body)
    
    draw_bottom_banner(draw, "Default test account #100234 · Starting balance $5,000.00 · PIN 1234.")
    return im

def build_slide_7():
    im = Image.new('RGB', (W, H), color=BG_MINT)
    draw = ImageDraw.Draw(im)
    draw_header(draw, "06 · THE TAKEAWAY", "STUDENTS GET SPEED. ACCOUNTS STAY PROTECTED.", "07 / 07")
    
    card_w = 1620
    card_h = 760
    y_start = 540
    
    f_card_h = get_font(FONT_IMPACT, 72)
    f_bullet = get_font(FONT_SANS_REG, 44)
    
    draw_card(draw, [240, y_start, 240 + card_w, y_start + card_h], CLR_CARD_BG,
              border_color=CLR_CARD_BORDER, left_pill_color=CLR_TEAL, pill_width=22, radius=36)
    draw.text((310, y_start + 65), "THE GOOD STUFF", fill=CLR_DARK_TEAL, font=f_card_h)
    
    bullets_good = [
        "• 3-Attempt brute-force lock blocks unauthorized intruders",
        "• Instant offline execution with zero network lag or server crashes",
        "• Buffer sanitization stops keyboard character infinite loops",
        "• Clean modular functions (deposit, withdraw, changePin)"
    ]
    cur_y = y_start + 185
    for b in bullets_good:
        draw.text((310, cur_y), b, fill=CLR_TEXT_DARK, font=f_bullet)
        cur_y += 115
        
    x2 = 240 + card_w + 120
    draw_card(draw, [x2, y_start, x2 + card_w, y_start + card_h], CLR_CARD_BG,
              border_color=CLR_CARD_BORDER, left_pill_color=CLR_GOLD, pill_width=22, radius=36)
    draw.text((x2 + 70, y_start + 65), "THE TRADE-OFFS & NEXT STEPS", fill=CLR_DARK_TEAL, font=f_card_h)
    
    bullets_trade = [
        "• In-memory session state resets on exit (Next: file persistence)",
        "• Single-account demo model (Next: multi-user struct database)",
        "• Console CLI terminal (Next: modern web or mobile GUI)",
        "• Requires campus terminal deployment for physical student kiosk"
    ]
    cur_y = y_start + 185
    for b in bullets_trade:
        draw.text((x2 + 70, cur_y), b, fill=CLR_TEXT_DARK, font=f_bullet)
        cur_y += 115
        
    f_ty = get_font(FONT_IMPACT, 180)
    f_q = get_font(FONT_SANS_BOLD, 74)
    
    draw.text((240, 1420), "THANK YOU", fill=CLR_TEAL, font=f_ty)
    draw.text((240, 1620), "Questions & Code Viva Defense Welcome.", fill=CLR_TEXT_DARK, font=f_q)
    return im

def generate_pdf():
    os.makedirs("generated_slides", exist_ok=True)
    slides = [
        build_slide_1(),
        build_slide_2(),
        build_slide_3(),
        build_slide_4(),
        build_slide_5(),
        build_slide_6(),
        build_slide_7()
    ]
    slide_paths = []
    for i, s in enumerate(slides):
        p = f"generated_slides/slide_{i+1}.png"
        s.save(p, "PNG")
        slide_paths.append(p)
        
    pil_images = [Image.open(p) for p in slide_paths]
    output_pdf_path = "Bank_Management_System_Design_Thinking_PPT.pdf"
    pil_images[0].save(output_pdf_path, "PDF", resolution=150.0, save_all=True, append_images=pil_images[1:])
    pil_images[0].save("Bank_Management_System/Bank_Management_System_Design_Thinking_PPT.pdf", "PDF", resolution=150.0, save_all=True, append_images=pil_images[1:])
    print("Regenerated PDF successfully!")

def generate_pptx():
    prs = pptx.Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]
    
    c_mint = RGBColor(230, 241, 238)
    c_cream = RGBColor(246, 243, 236)
    c_dark_teal = RGBColor(19, 61, 53)
    c_teal = RGBColor(14, 90, 74)
    c_gold = RGBColor(217, 155, 38)
    c_white = RGBColor(255, 255, 255)
    c_text_dark = RGBColor(31, 41, 55)
    c_text_muted = RGBColor(100, 116, 139)
    c_banner_bg = RGBColor(254, 245, 217)
    
    def set_slide_bg(slide, color):
        background = slide.background
        fill = background.fill
        fill.solid()
        fill.fore_color.rgb = color
        
    def add_header(slide, eyebrow, title, slide_num):
        tx_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.55), Inches(11.5), Inches(0.4))
        p = tx_box.text_frame.paragraphs[0]
        p.text = eyebrow
        p.font.name = "Segoe UI"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = c_teal
        
        tx_title = slide.shapes.add_textbox(Inches(0.8), Inches(0.85), Inches(11.8), Inches(0.75))
        p_t = tx_title.text_frame.paragraphs[0]
        p_t.text = title
        p_t.font.name = "Impact"
        p_t.font.size = Pt(32)
        p_t.font.color.rgb = c_dark_teal
        
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.5), Inches(0.8), Inches(0.05))
        shape.fill.solid()
        shape.fill.fore_color.rgb = c_gold
        shape.line.fill.background()
        
        tx_f1 = slide.shapes.add_textbox(Inches(0.8), Inches(6.9), Inches(5.0), Inches(0.3))
        p_f1 = tx_f1.text_frame.paragraphs[0]
        p_f1.text = "DESIGN THINKING • MINI PROJECT"
        p_f1.font.name = "Segoe UI"
        p_f1.font.size = Pt(10)
        p_f1.font.bold = True
        p_f1.font.color.rgb = c_text_muted
        
        tx_f2 = slide.shapes.add_textbox(Inches(11.5), Inches(6.9), Inches(1.0), Inches(0.3))
        p_f2 = tx_f2.text_frame.paragraphs[0]
        p_f2.text = slide_num
        p_f2.alignment = PP_ALIGN.RIGHT
        p_f2.font.name = "Segoe UI"
        p_f2.font.size = Pt(10)
        p_f2.font.bold = True
        p_f2.font.color.rgb = c_text_muted

    def add_banner(slide, text):
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(5.85), Inches(11.733), Inches(0.65))
        shape.fill.solid()
        shape.fill.fore_color.rgb = c_banner_bg
        shape.line.color.rgb = c_gold
        shape.line.width = Pt(1)
        
        tx = slide.shapes.add_textbox(Inches(1.0), Inches(5.88), Inches(11.3), Inches(0.6))
        p = tx.text_frame.paragraphs[0]
        p.text = text
        p.font.name = "Segoe UI"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = c_dark_teal

    # SLIDE 1
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s1, c_mint)
    
    tx = s1.shapes.add_textbox(Inches(0.8), Inches(1.3), Inches(10), Inches(0.4))
    p = tx.text_frame.paragraphs[0]
    p.text = "A MINI PROJECT ON"
    p.font.name = "Segoe UI"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = c_teal
    
    tx2 = s1.shapes.add_textbox(Inches(0.75), Inches(1.5), Inches(11.5), Inches(1.6))
    p2 = tx2.text_frame.paragraphs[0]
    p2.text = "CAMPUS BANK"
    p2.font.name = "Impact"
    p2.font.size = Pt(80)
    p2.font.color.rgb = c_dark_teal
    
    tx3 = s1.shapes.add_textbox(Inches(0.8), Inches(3.0), Inches(11.5), Inches(1.0))
    tf3 = tx3.text_frame
    p3a = tf3.paragraphs[0]
    p3a.text = "Don't wait in long campus queues."
    p3a.font.name = "Segoe UI"
    p3a.font.size = Pt(22)
    p3a.font.bold = True
    p3a.font.color.rgb = c_text_dark
    p3b = tf3.add_paragraph()
    p3b.text = "Transact instantly and securely at the terminal."
    p3b.font.name = "Segoe UI"
    p3b.font.size = Pt(22)
    p3b.font.bold = True
    p3b.font.color.rgb = c_text_dark
    
    bar1 = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(4.2), Inches(0.9), Inches(0.06))
    bar1.fill.solid()
    bar1.fill.fore_color.rgb = c_gold
    bar1.line.fill.background()
    
    tx4 = s1.shapes.add_textbox(Inches(0.8), Inches(4.45), Inches(10), Inches(1.2))
    tf4 = tx4.text_frame
    p4a = tf4.paragraphs[0]
    p4a.text = "Burhan Ali"
    p4a.font.name = "Segoe UI"
    p4a.font.size = Pt(20)
    p4a.font.bold = True
    p4a.font.color.rgb = c_dark_teal
    p4b = tf4.add_paragraph()
    p4b.text = "BCA · 3rd Semester · Submitted to Saba Ma'am"
    p4b.font.name = "Segoe UI"
    p4b.font.size = Pt(14)
    p4b.font.color.rgb = c_text_muted
    
    tx_f1 = s1.shapes.add_textbox(Inches(0.8), Inches(6.9), Inches(5.0), Inches(0.3))
    tx_f1.text_frame.paragraphs[0].text = "DESIGN THINKING • MINI PROJECT"
    tx_f1.text_frame.paragraphs[0].font.size = Pt(10)
    tx_f1.text_frame.paragraphs[0].font.bold = True
    tx_f1.text_frame.paragraphs[0].font.color.rgb = c_text_muted
    tx_f2 = s1.shapes.add_textbox(Inches(11.5), Inches(6.9), Inches(1.0), Inches(0.3))
    tx_f2.text_frame.paragraphs[0].text = "01 / 07"
    tx_f2.text_frame.paragraphs[0].font.size = Pt(10)
    tx_f2.text_frame.paragraphs[0].font.bold = True
    tx_f2.text_frame.paragraphs[0].font.color.rgb = c_text_muted

    # SLIDE 2: THE OLD WAY
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s2, c_cream)
    add_header(s2, "01 · THE OLD WAY", "MANUAL REGISTERS. SLOW COUNTERS. ZERO SAFEGUARDS.", "02 / 07")
    cards_s2 = [
        ("ENDLESS QUEUES", 
         "Students lose 20+ minutes of lecture breaks waiting in line just to verify tuition payments, submit fees, or check cash balances.", c_teal),
        ("CALCULATION ERRORS", 
         "Paper ledgers create arithmetic slips, accidental overdrafts, and misplaced balance records across academic semesters.", c_gold),
        ("NO PIN PROTECTION", 
         "Physical passbooks and paper slips can be lost or forged with zero automated lockout against unauthorized access.", c_teal)
    ]
    for i, (title, desc, clr) in enumerate(cards_s2):
        x = Inches(0.8 + i * 4.0)
        card = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.9), Inches(3.733), Inches(3.6))
        card.fill.solid()
        card.fill.fore_color.rgb = c_white
        card.line.color.rgb = RGBColor(226, 232, 240)
        card.line.width = Pt(1)
        
        pill = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.9), Inches(0.12), Inches(3.6))
        pill.fill.solid()
        pill.fill.fore_color.rgb = clr
        pill.line.fill.background()
        
        tx = s2.shapes.add_textbox(x + Inches(0.25), Inches(2.2), Inches(3.3), Inches(3.0))
        tf = tx.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.name = "Impact"
        pt.font.size = Pt(20)
        pt.font.color.rgb = c_dark_teal
        pb = tf.add_paragraph()
        pb.text = "\n" + desc
        pb.font.name = "Segoe UI"
        pb.font.size = Pt(13)
        pb.font.color.rgb = c_text_dark
    add_banner(s2, "The big gap: manual counters rely on slow paperwork with no real-time safeguards or automated security.")

    # SLIDE 3: THE BIG IDEA
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s3, c_mint)
    add_header(s3, "02 · THE BIG IDEA", "CAMPUS ATM: SELF-SERVICE BANKING AT A KEYSTROKE.", "03 / 07")
    steps = [
        ("1", "AUTHENTICATE", "4-Digit PIN gatekeeper verifies identity before granting menu access.", c_teal),
        ("2", "INQUIRE", "Instant two-decimal precision balance readout ($5,000.00) on demand.", c_teal),
        ("3", "DEPOSIT", "Input validation rejects zero, negative amounts, and non-numeric input.", c_gold),
        ("4", "WITHDRAW", "Real-time overdraft guard blocks transactions exceeding available funds.", c_teal),
        ("5", "PIN CHANGE", "Protected update requires current PIN verification and 4-digit range check.", c_teal)
    ]
    for i, (num, title, desc, clr) in enumerate(steps):
        x = Inches(0.8 + i * 2.4)
        b = s3.shapes.add_shape(MSO_SHAPE.OVAL, x + Inches(0.8), Inches(1.8), Inches(0.55), Inches(0.55))
        b.fill.solid()
        b.fill.fore_color.rgb = clr
        b.line.fill.background()
        p = b.text_frame.paragraphs[0]
        p.text = num
        p.font.name = "Impact"
        p.font.size = Pt(16)
        p.font.color.rgb = c_white
        p.alignment = PP_ALIGN.CENTER
        
        card = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(2.2), Inches(2.15), Inches(3.3))
        card.fill.solid()
        card.fill.fore_color.rgb = c_white
        card.line.color.rgb = RGBColor(226, 232, 240)
        card.line.width = Pt(1)
        
        pill = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(2.2), Inches(0.08), Inches(3.3))
        pill.fill.solid()
        pill.fill.fore_color.rgb = clr
        pill.line.fill.background()
        
        tx = s3.shapes.add_textbox(x + Inches(0.18), Inches(2.4), Inches(1.85), Inches(3.0))
        tf = tx.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.name = "Impact"
        pt.font.size = Pt(15)
        pt.font.color.rgb = c_dark_teal
        pb = tf.add_paragraph()
        pb.text = "\n" + desc
        pb.font.name = "Segoe UI"
        pb.font.size = Pt(11)
        pb.font.color.rgb = c_text_dark
    add_banner(s3, "Overdraft or bad input? The system safely blocks the transaction without altering your balance.")

    # SLIDE 4: DESIGN THINKING
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s4, c_cream)
    add_header(s4, "03 · DESIGN THINKING", "CAMPUS BANKING IN 5 SIMPLE STEPS.", "04 / 07")
    stages = [
        ("1", "EMPATHISE", "Understand friction", 
         "Students lose class time in queues. Counter staff suffer manual ledger fatigue.", c_teal),
        ("2", "DEFINE", "Name real problem", 
         "Campus needs an offline, tamper-proof terminal where students transact safely in seconds.", c_teal),
        ("3", "IDEATE", "Design smart logic", 
         "Brute-force PIN lockout, input buffer clearing loops, and real-time balance guardrails.", c_gold),
        ("4", "PROTOTYPE", "Build working engine", 
         "Developed an interactive C console system featuring do-while menu cycles and modular handlers.", c_teal),
        ("5", "TEST", "Learn from edge cases", 
         "Stress-tested invalid keystrokes ('abc'), negative amounts, overdrafts, and brute-force attempts.", c_teal)
    ]
    for i, (num, title, sub, desc, clr) in enumerate(stages):
        x = Inches(0.8 + i * 2.4)
        b = s4.shapes.add_shape(MSO_SHAPE.OVAL, x + Inches(0.8), Inches(1.8), Inches(0.55), Inches(0.55))
        b.fill.solid()
        b.fill.fore_color.rgb = clr
        b.line.fill.background()
        p = b.text_frame.paragraphs[0]
        p.text = num
        p.font.name = "Impact"
        p.font.size = Pt(16)
        p.font.color.rgb = c_white
        p.alignment = PP_ALIGN.CENTER
        
        card = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(2.2), Inches(2.15), Inches(3.3))
        card.fill.solid()
        card.fill.fore_color.rgb = c_white
        card.line.color.rgb = RGBColor(226, 232, 240)
        card.line.width = Pt(1)
        
        pill = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(2.2), Inches(0.08), Inches(3.3))
        pill.fill.solid()
        pill.fill.fore_color.rgb = clr
        pill.line.fill.background()
        
        tx = s4.shapes.add_textbox(x + Inches(0.18), Inches(2.4), Inches(1.85), Inches(3.0))
        tf = tx.text_frame
        tf.word_wrap = True
        pt = tf.paragraphs[0]
        pt.text = title
        pt.font.name = "Impact"
        pt.font.size = Pt(15)
        pt.font.color.rgb = c_dark_teal
        ps = tf.add_paragraph()
        ps.text = sub
        ps.font.name = "Segoe UI"
        ps.font.size = Pt(10)
        ps.font.bold = True
        ps.font.color.rgb = clr
        pb = tf.add_paragraph()
        pb.text = "\n" + desc
        pb.font.name = "Segoe UI"
        pb.font.size = Pt(11)
        pb.font.color.rgb = c_text_dark
    add_banner(s4, "It's a loop, not a one-way road. Every edge-case test strengthens the system logic.")

    # SLIDE 5: THE DIFFERENCE
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s5, c_mint)
    add_header(s5, "04 · THE DIFFERENCE", "OLD MANUAL COUNTER VS CAMPUS MINI-ATM.", "05 / 07")
    
    rows = 6
    cols = 3
    tbl_shape = s5.shapes.add_table(rows, cols, Inches(0.8), Inches(1.85), Inches(11.733), Inches(3.6))
    table = tbl_shape.table
    table.columns[0].width = Inches(2.8)
    table.columns[1].width = Inches(4.4)
    table.columns[2].width = Inches(4.533)
    
    headers = ["What matters", "Old Manual Counter", "Campus Mini-ATM System"]
    for c_idx, h_text in enumerate(headers):
        cell = table.cell(0, c_idx)
        cell.fill.solid()
        cell.fill.fore_color.rgb = c_teal
        p = cell.text_frame.paragraphs[0]
        p.text = h_text
        p.font.name = "Impact"
        p.font.size = Pt(16)
        p.font.color.rgb = c_white
        
    diff_data = [
        ("Authentication", "Signatures & paper slips (easily spoofed)", "4-Digit secret PIN with 3-attempt auto-lock"),
        ("Access Speed", "15–20 minutes waiting in physical queue", "Instant response (< 1 second at terminal)"),
        ("Overdraft Guard", "Human bookkeeping mistakes possible", "Real-time verification (amount > balance blocked)"),
        ("Error Recovery", "Manual scratch-outs and register delays", "while (getchar() != '\\n') flushes bad keys"),
        ("Account Audit", "Delayed manual passbook printing", "Instant mini-statement with balance & status")
    ]
    for r_idx, (d1, d2, d3) in enumerate(diff_data):
        c0 = table.cell(r_idx + 1, 0)
        c0.fill.solid()
        c0.fill.fore_color.rgb = c_white
        p0 = c0.text_frame.paragraphs[0]
        p0.text = d1
        p0.font.name = "Segoe UI"
        p0.font.size = Pt(12)
        p0.font.bold = True
        p0.font.color.rgb = c_dark_teal
        
        c1 = table.cell(r_idx + 1, 1)
        c1.fill.solid()
        c1.fill.fore_color.rgb = c_white
        p1 = c1.text_frame.paragraphs[0]
        p1.text = d2
        p1.font.name = "Segoe UI"
        p1.font.size = Pt(11)
        p1.font.color.rgb = c_text_dark
        
        c2 = table.cell(r_idx + 1, 2)
        c2.fill.solid()
        c2.fill.fore_color.rgb = c_white
        p2 = c2.text_frame.paragraphs[0]
        p2.text = d3
        p2.font.name = "Segoe UI"
        p2.font.size = Pt(11)
        p2.font.bold = True
        p2.font.color.rgb = c_teal
    add_banner(s5, "The big change: from slow human paperwork to automated real-time protection.")

    # SLIDE 6: THE SIMULATION
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s6, c_cream)
    add_header(s6, "05 · THE SIMULATION", "TRANSACTION STRESS TEST: APPROVED VS BLOCKED.", "06 / 07")
    scenarios = [
        ("Valid Deposit · +$1,500.00", "New Balance: $6,500.00", c_teal, 0.85),
        ("Valid Withdrawal · -$1,000.00", "New Balance: $5,500.00", c_teal, 0.70),
        ("Overdraft Attempt · -$8,000.00", "Blocked: Exceeds Funds", c_gold, 0.35),
        ("Negative Input · -$500.00", "Blocked: Amount <= 0", c_gold, 0.20),
        ("Invalid Characters · 'abc'", "Blocked: Buffer Cleared", c_gold, 0.15)
    ]
    for i, (label, meta, clr, pct) in enumerate(scenarios):
        y = Inches(1.9 + i * 0.72)
        tx = s6.shapes.add_textbox(Inches(0.8), y, Inches(3.2), Inches(0.4))
        p = tx.text_frame.paragraphs[0]
        p.text = label
        p.font.name = "Segoe UI"
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = c_text_dark
        
        bg_bar = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(4.0), y + Inches(0.05), Inches(3.5), Inches(0.35))
        bg_bar.fill.solid()
        bg_bar.fill.fore_color.rgb = RGBColor(232, 227, 213)
        bg_bar.line.fill.background()
        
        fill_bar = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(4.0), y + Inches(0.05), Inches(3.5 * pct), Inches(0.35))
        fill_bar.fill.solid()
        fill_bar.fill.fore_color.rgb = clr
        fill_bar.line.fill.background()
        
        p_f = fill_bar.text_frame.paragraphs[0]
        p_f.text = meta
        p_f.font.name = "Segoe UI"
        p_f.font.size = Pt(9)
        p_f.font.color.rgb = c_white if pct > 0.4 else c_text_dark
        
    rc_w = Inches(4.5)
    c_app = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(8.0), Inches(1.9), rc_w, Inches(1.6))
    c_app.fill.solid()
    c_app.fill.fore_color.rgb = c_white
    c_app.line.color.rgb = RGBColor(226, 232, 240)
    p_app = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(8.0), Inches(1.9), Inches(0.1), Inches(1.6))
    p_app.fill.solid()
    p_app.fill.fore_color.rgb = c_teal
    p_app.line.fill.background()
    
    tx_a = s6.shapes.add_textbox(Inches(8.25), Inches(2.0), Inches(4.1), Inches(1.4))
    tf_a = tx_a.text_frame
    tf_a.paragraphs[0].text = "APPROVED TRANSACTIONS"
    tf_a.paragraphs[0].font.name = "Impact"
    tf_a.paragraphs[0].font.size = Pt(17)
    tf_a.paragraphs[0].font.color.rgb = c_dark_teal
    p_sub_a = tf_a.add_paragraph()
    p_sub_a.text = "Valid amounts safely update balance with 2-decimal precision. Generates instant confirmation."
    p_sub_a.font.name = "Segoe UI"
    p_sub_a.font.size = Pt(11)
    p_sub_a.font.color.rgb = c_text_dark
    
    c_blk = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(8.0), Inches(3.7), rc_w, Inches(1.6))
    c_blk.fill.solid()
    c_blk.fill.fore_color.rgb = c_white
    c_blk.line.color.rgb = RGBColor(226, 232, 240)
    p_blk = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(8.0), Inches(3.7), Inches(0.1), Inches(1.6))
    p_blk.fill.solid()
    p_blk.fill.fore_color.rgb = c_gold
    p_blk.line.fill.background()
    
    tx_b = s6.shapes.add_textbox(Inches(8.25), Inches(3.8), Inches(4.1), Inches(1.4))
    tf_b = tx_b.text_frame
    tf_b.paragraphs[0].text = "BLOCKED BY SAFEGUARDS"
    tf_b.paragraphs[0].font.name = "Impact"
    tf_b.paragraphs[0].font.size = Pt(17)
    tf_b.paragraphs[0].font.color.rgb = c_dark_teal
    p_sub_b = tf_b.add_paragraph()
    p_sub_b.text = "Overdrafts, zero/negative deposits, and string traps are blocked without touching user funds."
    p_sub_b.font.name = "Segoe UI"
    p_sub_b.font.size = Pt(11)
    p_sub_b.font.color.rgb = c_text_dark
    add_banner(s6, "Default test account #100234 · Starting balance $5,000.00 · PIN 1234.")

    # SLIDE 7: THE TAKEAWAY
    s7 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s7, c_mint)
    add_header(s7, "06 · THE TAKEAWAY", "STUDENTS GET SPEED. ACCOUNTS STAY PROTECTED.", "07 / 07")
    
    c1 = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.9), Inches(5.7), Inches(3.1))
    c1.fill.solid()
    c1.fill.fore_color.rgb = c_white
    c1.line.color.rgb = RGBColor(226, 232, 240)
    p1 = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.9), Inches(0.12), Inches(3.1))
    p1.fill.solid()
    p1.fill.fore_color.rgb = c_teal
    p1.line.fill.background()
    
    tx_g = s7.shapes.add_textbox(Inches(1.05), Inches(2.05), Inches(5.3), Inches(2.8))
    tf_g = tx_g.text_frame
    tf_g.paragraphs[0].text = "THE GOOD STUFF"
    tf_g.paragraphs[0].font.name = "Impact"
    tf_g.paragraphs[0].font.size = Pt(20)
    tf_g.paragraphs[0].font.color.rgb = c_dark_teal
    goods = [
        "• 3-Attempt brute-force lock blocks unauthorized intruders",
        "• Instant offline execution with zero network lag or server crashes",
        "• Buffer sanitization stops keyboard character infinite loops",
        "• Clean modular functions (deposit, withdraw, changePin)"
    ]
    for item in goods:
        p = tf_g.add_paragraph()
        p.text = item
        p.font.name = "Segoe UI"
        p.font.size = Pt(11)
        p.font.color.rgb = c_text_dark
        
    c2 = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.9), Inches(5.7), Inches(3.1))
    c2.fill.solid()
    c2.fill.fore_color.rgb = c_white
    c2.line.color.rgb = RGBColor(226, 232, 240)
    p2 = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.9), Inches(0.12), Inches(3.1))
    p2.fill.solid()
    p2.fill.fore_color.rgb = c_gold
    p2.line.fill.background()
    
    tx_t = s7.shapes.add_textbox(Inches(7.05), Inches(2.05), Inches(5.3), Inches(2.8))
    tf_t = tx_t.text_frame
    tf_t.paragraphs[0].text = "THE TRADE-OFFS & NEXT STEPS"
    tf_t.paragraphs[0].font.name = "Impact"
    tf_t.paragraphs[0].font.size = Pt(20)
    tf_t.paragraphs[0].font.color.rgb = c_dark_teal
    trades = [
        "• In-memory session state resets on exit (Next: file persistence)",
        "• Single-account demo model (Next: multi-user struct database)",
        "• Console CLI terminal (Next: modern web or mobile GUI)",
        "• Requires campus terminal deployment for physical student kiosk"
    ]
    for item in trades:
        p = tf_t.add_paragraph()
        p.text = item
        p.font.name = "Segoe UI"
        p.font.size = Pt(11)
        p.font.color.rgb = c_text_dark
        
    tx_ty = s7.shapes.add_textbox(Inches(0.8), Inches(5.2), Inches(11.5), Inches(1.5))
    tf_ty = tx_ty.text_frame
    p_ty = tf_ty.paragraphs[0]
    p_ty.text = "THANK YOU"
    p_ty.font.name = "Impact"
    p_ty.font.size = Pt(50)
    p_ty.font.color.rgb = c_teal
    p_q = tf_ty.add_paragraph()
    p_q.text = "Questions & Code Viva Defense Welcome."
    p_q.font.name = "Segoe UI"
    p_q.font.size = Pt(20)
    p_q.font.bold = True
    p_q.font.color.rgb = c_text_dark
    
    prs.save("Bank_Management_System_Presentation.pptx")
    prs.save("Bank_Management_System/Bank_Management_System_Presentation.pptx")
    print("Regenerated PPTX successfully!")

if __name__ == "__main__":
    generate_pdf()
    generate_pptx()
    print("ALL DONE!")
