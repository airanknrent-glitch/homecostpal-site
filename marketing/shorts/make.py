#!/usr/bin/env python3
"""Render water damage YouTube Shorts (1080x1920) from PIL scenes + voiceover."""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
GREEN = (23, 87, 71)
DARK = (14, 58, 47)
CREAM = (246, 243, 236)
WHITE = (255, 255, 255)
ORANGE = (232, 93, 12)
INK = (24, 32, 38)
MUTED = (200, 222, 214)
FD = "/usr/share/fonts/opentype/inter/"
BRAND = "/home/claude/brand/logo-512.png"


def F(size, w="Bold"):
    return ImageFont.truetype(FD + f"Inter-{w}.otf", size)


def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = wd
    if cur:
        lines.append(cur)
    return lines


def text_block(d, y, text, font, fill, maxw=900, x=None, gap=1.18, align="left"):
    for ln in wrap(d, text, font, maxw):
        tw = d.textlength(ln, font=font)
        xx = (W - tw) / 2 if align == "center" else (x if x is not None else 90)
        d.text((xx, y), ln, font=font, fill=fill)
        y += int(font.size * gap)
    return y


def base(bg=GREEN):
    im = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(im)
    logo = Image.open(BRAND).convert("RGBA").resize((96, 96), Image.LANCZOS)
    im.paste(logo, (90, 130), logo)
    d.text((206, 148), "HomeCostPal", font=F(52), fill=WHITE if bg != CREAM else INK)
    d.text((208, 208), "Free home cost calculators", font=F(30, "Medium"),
           fill=MUTED if bg != CREAM else (90, 100, 105))
    return im, d


def tag(d, y, text, bg=ORANGE, fg=WHITE, size=40):
    f = F(size)
    tw = d.textlength(text, font=f)
    d.rounded_rectangle((90, y, 90 + tw + 56, y + size + 40), radius=(size + 40) // 2, fill=bg)
    d.text((118, y + 18), text, font=f, fill=fg)
    return y + size + 40


def source(d, text, bg=GREEN):
    d.text((90, 1400), text, font=F(34, "Medium"), fill=MUTED if bg != CREAM else (90, 100, 105))


# ---------- scene builders ----------
def s_hook(lines, sub):
    im, d = base(DARK)
    y = 560
    for ln in lines:
        y = text_block(d, y, ln, F(118, "ExtraBold"), WHITE, maxw=920)
    y += 30
    tag(d, y, sub)
    return im


def s_big(kicker, big, desc, src):
    im, d = base()
    y = tag(d, 470, kicker, bg=WHITE, fg=GREEN, size=38) + 70
    size = 150
    while len(wrap(d, big, F(size, "ExtraBold"), 930)) > 2 and size > 96:
        size -= 6
    y = text_block(d, y, big, F(size, "ExtraBold"), WHITE, maxw=930, gap=1.05) + 30
    y = text_block(d, y, desc, F(56, "SemiBold"), CREAM, maxw=900)
    d.text((90, max(1400, y + 60)), src, font=F(34, "Medium"), fill=MUTED)
    return im


def s_list(kicker, items, mark, mark_col, note=None, src=None):
    im, d = base()
    y = tag(d, 430, kicker, bg=WHITE, fg=GREEN, size=38) + 80
    for it in items:
        d.ellipse((90, y + 6, 160, y + 76), fill=mark_col)
        f = F(52)
        tw = d.textlength(mark, font=f)
        d.text((125 - tw / 2, y + 12), mark, font=f, fill=WHITE)
        y = text_block(d, y + 6, it, F(60, "SemiBold"), WHITE, maxw=780, x=195) + 40
    if note:
        text_block(d, y + 10, note, F(44, "Medium"), MUTED, maxw=900)
    if src:
        source(d, src)
    return im


def s_shot(shot, caption):
    im, d = base(CREAM)
    s = Image.open(shot).convert("RGB")
    s = s.crop((0, 0, s.width, min(s.height, int(s.width * 1.55))))
    sw = 760
    s = s.resize((sw, int(s.height * sw / s.width)), Image.LANCZOS)
    x, y = (W - sw) // 2, 330
    frame = Image.new("RGB", (sw + 36, s.height + 36), INK)
    mask = Image.new("L", frame.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *frame.size), radius=48, fill=255)
    im.paste(frame, (x - 18, y - 18), mask)
    m2 = Image.new("L", s.size, 0)
    ImageDraw.Draw(m2).rounded_rectangle((0, 0, *s.size), radius=32, fill=255)
    im.paste(s, (x, y), m2)
    yy = y + s.height + 60
    text_block(d, yy, caption, F(58, "ExtraBold"), INK, maxw=920, align="center")
    return im


def s_cta(question):
    im, d = base(DARK)
    y = text_block(d, 470, question, F(104, "ExtraBold"), WHITE, maxw=920) + 50
    d.rounded_rectangle((90, y, 990, y + 210), radius=40, fill=ORANGE)
    f = F(100, "ExtraBold")
    num = "(469) 840-6587"
    tw = d.textlength(num, font=f)
    d.text(((W - tw) / 2, y + 48), num, font=f, fill=WHITE)
    y += 260
    y = text_block(d, y, "Open 24/7  |  Water extraction, drying and repairs", F(46, "SemiBold"), CREAM, maxw=900)
    y += 40
    text_block(d, y, "Calls connect you with independent local service providers. Free estimates: homecostpal.com",
               F(36, "Medium"), MUTED, maxw=900)
    return im


VIDEOS = {
    "v1": {
        "title": "How much does water damage restoration cost?",
        "scenes": [
            (0.0, lambda: s_hook(["Water on your floor?"], "What cleanup costs in 2026")),
            (4.1, lambda: s_big("Most restoration jobs", "$1,344 to $6,059", "Typical water damage restoration bill",
                                "Source: Angi member projects (checked Dec 2026)")),
            (11.5, lambda: s_big("Extract + dry", "$3 to $12 per sq ft", "Depends on how dirty the water is",
                                 "Sources: HomeGuide, SERVPRO / Angi 2026")),
            (17.3, lambda: s_list("What moves the price", ["Clean water (burst pipe): costs the least",
                                                            "Sewage water: costs the most"], "$", ORANGE,
                                  note="Wet area and repairs (drywall, floors) add to the bill.")),
            (22.3, lambda: s_big("Time matters", "24 to 48 hours", "Start drying fast to limit damage and mold",
                                 "Source: homecostpal.com water damage guide")),
            (27.3, lambda: s_shot("m_water.png", "Free estimate for your ZIP code: homecostpal.com")),
            (31.4, lambda: s_cta("Water damage right now?")),
        ],
    },
    "v2": {
        "title": "Does homeowners insurance cover water damage?",
        "scenes": [
            (0.0, lambda: s_hook(["Does insurance cover water damage?"], "Homeowners policy basics")),
            (3.0, lambda: s_list("Usually covered", ["Sudden and accidental damage", "Burst pipe",
                                                     "Washing machine or appliance overflow"], "✓", (46, 160, 110))),
            (9.8, lambda: s_list("Usually NOT covered", ["Slow leaks and seepage", "Flood water",
                                                         "Sewer backup (unless you added coverage)"], "×", ORANGE)),
            (17.4, lambda: s_big("FEMA says", "Most policies exclude flooding", "Flood insurance is a separate policy",
                                 "Source: FEMA, via homecostpal.com insurance guide")),
            (21.2, lambda: s_big("Paying yourself?", "$1,344 to $6,059", "Typical water damage restoration job",
                                 "Source: Angi member projects (checked Dec 2026)")),
            (28.9, lambda: s_shot("m_ins.png", "Check your cost by ZIP code: homecostpal.com")),
            (32.9, lambda: s_cta("Need water damage help now?")),
        ],
    },
    "v3": {
        "title": "Ceiling water damage repair cost",
        "scenes": [
            (0.0, lambda: s_hook(["Water stain on your ceiling?"], "What the repair can cost")),
            (4.0, lambda: s_big("Small patch + paint", "$200 to $500", "Small stain, no structural damage",
                                "Source: HomeGuide (checked Dec 2026)")),
            (8.4, lambda: s_big("Fix leak + new drywall", "$500 to $2,500", "Usual ceiling water damage repair",
                                "Source: HomeGuide (checked Dec 2026)")),
            (15.1, lambda: s_list("Find the source first", ["A leaking pipe", "A bathroom above (toilet, tub, shower)",
                                                            "The roof or flashing"], "!", ORANGE)),
            (20.4, lambda: s_big("Dry it fast", "Wet ceilings can grow mold", "Mold removal: $15 to $30 per sq. ft.",
                                 "Source: HomeGuide (checked Dec 2026)")),
            (25.0, lambda: s_shot("m_ceil.png", "Free estimate for your ZIP code: homecostpal.com")),
            (29.2, lambda: s_cta("Water damage happening now?")),
        ],
    },
}


def dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", path]).decode())


def render(vid, frames_only=False):
    cfg = VIDEOS[vid]
    total = dur(f"{vid}.mp3") + 0.6
    os.makedirs(vid, exist_ok=True)
    starts = [s for s, _ in cfg["scenes"]] + [total]
    parts = []
    for i, (st, fn) in enumerate(cfg["scenes"]):
        png = f"{vid}/s{i}.png"
        fn().save(png)
        if frames_only:
            continue
        d = starts[i + 1] - st
        fr = int(round(d * 30))
        out = f"{vid}/s{i}.mp4"
        tmp = f"{vid}/s{i}.tmp.mp4"
        vf = (f"scale=1188:2112,zoompan=z='min(1+0.0006*on,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
              f":d={fr}:s={W}x{H}:fps=30,fade=t=in:st=0:d=0.2,format=yuv420p")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", png, "-vf", vf, "-frames:v", str(fr),
                        "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", tmp], check=True)
        os.replace(tmp, out)
        parts.append(out)
    if frames_only:
        return
    with open(f"{vid}/list.txt", "w") as fh:
        fh.writelines(f"file '{os.path.basename(p)}'\n" for p in parts)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", f"{vid}/list.txt",
                    "-c", "copy", f"{vid}/video.mp4"], check=True)
    tmp = f"{vid}_final.tmp.mp4"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{vid}/video.mp4", "-i", f"{vid}.mp3",
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
                    "-af", "apad", "-shortest", tmp], check=True)
    os.replace(tmp, f"homecostpal_short_{vid}.mp4")


if __name__ == "__main__":
    mode = sys.argv[1]
    for v in sys.argv[2:]:
        render(v, frames_only=(mode == "frames"))
