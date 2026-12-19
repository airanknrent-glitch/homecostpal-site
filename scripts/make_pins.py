"""Pinterest pins for homecostpal.com.

Run after `node build.js` (scripts/build.sh does it). It:
1. reads dist/.../content.json (every post, calculator and the water help page),
2. gives each page 2-3 pin designs and schedules NEW pins into free daily slots (3 a day, US daytime) in
   plan/pins_schedule.json (committed, so dates never move once set),
3. renders 1000x1500 JPG pins into dist/uploads/hcp-pins/ for any pin whose image is not live on the site yet,
4. writes dist/mu-plugins/hcp-core/content/pins.json, which the plugin turns into one RSS feed per board
   (https://homecostpal.com/pins/<board>.xml). Pinterest "Bulk create Pins > Auto-publish" reads those feeds,
   and a pin appears in a feed only once its scheduled time has passed, so pins go out daily with no laptop.
Every number on a pin comes from the page itself (its quick answer or calculator estimate). No invented claims.
"""
import json, os, re, sys, html, datetime, subprocess
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
CONTENT = os.path.join(DIST, "mu-plugins", "hcp-core", "content", "content.json")
SCHED = os.path.join(ROOT, "plan", "pins_schedule.json")
OUT_JSON = os.path.join(DIST, "mu-plugins", "hcp-core", "content", "pins.json")
IMG_DIR = os.path.join(DIST, "uploads", "hcp-pins")
SITE = "https://homecostpal.com"
FONT = os.path.join(ROOT, "scripts", "fonts")
LOGO = os.path.join(ROOT, "php", "theme", "homecostpal", "assets", "logo-512.png")
SLOTS_UTC = ["15:00", "19:00", "23:00"]  # 10 am, 2 pm, 6 pm US Eastern

BOARDS = {
    "kitchen": ("kitchen-remodel", "Kitchen Remodel Cost & Ideas", "#14523f"),
    "bathroom": ("bathroom-remodel", "Bathroom Remodel on a Budget", "#1d5c7a"),
    "roof": ("roofing", "Roof Replacement & Repair Costs", "#7a3e1d"),
    "rooflife": ("roofing", "Roof Replacement & Repair Costs", "#7a3e1d"),
    "fence": ("fence", "Fence Ideas & Costs", "#4b5a22"),
    "tree": ("tree-yard", "Tree Removal & Yard Care Costs", "#2f5d34"),
    "water": ("water-damage", "Water Damage & Mold Help", "#0b4f6c"),
    "mold": ("water-damage", "Water Damage & Mold Help", "#0b4f6c"),
    "waterheater": ("plumbing", "Water Heater & Plumbing Costs", "#5a3d8a"),
    "tankless": ("plumbing", "Water Heater & Plumbing Costs", "#5a3d8a"),
    "plumbing": ("plumbing", "Water Heater & Plumbing Costs", "#5a3d8a"),
}
PRIORITY = ["water", "mold"]  # money pages first (24/7 water damage calls)


def font(w, size):
    return ImageFont.truetype(os.path.join(FONT, "Inter-%s.otf" % w), size)


def strip(h):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h))).strip()


RNG = r"\$[\d,]+(?:\.\d+)?\s+(?:to|and)\s+\$[\d,]+(?:\.\d+)?"


def money_range(h):
    """First '$X to $Y' range in the page's quick answer / lede: a bold one first (it may carry a unit)."""
    q = re.search(r'<div class="quick">(.*?)</div>', h, re.S)
    for part in ([q.group(1)] if q else []) + [h]:
        m = re.search(r"<b>(%s)(?:\s+(per [^<]+))?</b>" % RNG, part) or re.search(r"(%s)" % RNG, part)
        if m:
            return m.group(1).replace(" and ", " to ")
    return None


def unit_after(h, rng):
    """'per sq ft' / 'per linear foot' right after the range, if the page says so."""
    m = re.search(re.escape(rng).replace("to", "(?:to|and)") + r"(?:</b>)?\s+(per (?:sq ft|square foot|linear foot|linear ft|foot|square|tree|hour))", h)
    return m.group(1) if m else ""


def topic_of(item):
    t = item["seo"]["title"]
    t = re.split(r"\s+in 20\d\d|\s*\(20\d\d|:|\s\|", t)[0].strip()
    return t


def toc_labels(h):
    labs = re.findall(r'<nav class="toc"[^>]*>(.*?)</nav>', h, re.S)
    if not labs:
        return [strip(x) for x in re.findall(r"<h2[^>]*>(.*?)</h2>", h)][:6]
    out = [strip(x) for x in re.findall(r"<a [^>]*>(.*?)</a>", labs[0])]
    return [x for x in out if x.lower() not in ("calculator", "faq")][:6]


def wrap(draw, text, fnt, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=fnt) <= width:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def fit(draw, text, weight, width, max_lines, start, minimum):
    s = start
    while s >= minimum:
        f = font(weight, s)
        lines = wrap(draw, text, f, width)
        if len(lines) <= max_lines:
            return f, lines
        s -= 4
    f = font(weight, minimum)
    return f, wrap(draw, text, f, width)[:max_lines]


def footer(img, d, color):
    d.rectangle([0, 1380, 1000, 1500], fill="#ffffff")
    d.line([0, 1380, 1000, 1380], fill="#e4e1d8", width=2)
    try:
        lg = Image.open(LOGO).convert("RGBA").resize((76, 76))
        img.paste(lg, (60, 1402), lg)
    except Exception:
        pass
    d.text((154, 1404), "HomeCostPal", font=font("ExtraBold", 40), fill="#14211c")
    d.text((154, 1452), "Free calculators by ZIP code  |  homecostpal.com", font=font("Medium", 24), fill="#55615b")


# Guides whose embedded calculator prices something else (roof repair embeds the replacement calculator): no calculator pin.
NO_CALC_PIN = {"roof-repair-cost"}

def is_calc_page(item):
    return item["type"] == "page" and item["slug"].endswith(("calculator", "estimator"))


CALC_FEATURES = ["Line-by-line cost breakdown", "Prices for your ZIP code", "A source for every price", "Save or print your estimate"]


def pin_cost(item, color, rng, unit):
    img = Image.new("RGB", (1000, 1500), "#f6f4ee"); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1000, 640], fill=color)
    d.text((60, 70), "2026 COST GUIDE", font=font("Bold", 30), fill="#d9efe6")
    f, lines = fit(d, topic_of(item), "ExtraBold", 880, 4, 96, 60)
    y = 130
    for ln in lines:
        d.text((60, y), ln, font=f, fill="#ffffff"); y += int(f.size * 1.15)
    d.rounded_rectangle([60, 560, 940, 900], radius=28, fill="#ffffff", outline="#e4e1d8", width=2)
    calc = is_calc_page(item)
    d.text((100, 600), "Example estimate (U.S. average)" if calc else "Typical cost (U.S.)", font=font("SemiBold", 34), fill="#55615b")
    big = rng.replace(" to ", " - ")
    fb, bl = fit(d, big, "ExtraBold", 800, 1, 120, 60)
    d.text((100, 660), bl[0], font=fb, fill="#14211c")
    sub = unit if unit else ("Change the options for your home" if calc else "Full breakdown and free calculator inside")
    d.text((100, 660 + fb.size + 34), sub, font=font("SemiBold", 32), fill="#55615b")
    labs = CALC_FEATURES if calc else toc_labels(item["content"])[:4]
    y = 960
    if labs:
        d.text((60, y), "What you get:" if calc else "Inside this guide:", font=font("Bold", 38), fill="#14211c"); y += 64
        for lb in labs:
            d.ellipse([66, y + 14, 84, y + 32], fill=color)
            d.text((104, y), lb, font=font("Medium", 36), fill="#28332e"); y += 62
    footer(img, d, color)
    return img


def pin_guide(item, color):
    img = Image.new("RGB", (1000, 1500), "#ffffff"); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1000, 26], fill=color)
    d.text((60, 80), "HOMEOWNER GUIDE", font=font("Bold", 30), fill=color)
    f, lines = fit(d, item["title"], "ExtraBold", 880, 5, 84, 54)
    y = 136
    for ln in lines:
        d.text((60, y), ln, font=f, fill="#14211c"); y += int(f.size * 1.15)
    y += 40
    labs = toc_labels(item["content"])[:6]
    for i, lb in enumerate(labs, 1):
        d.rounded_rectangle([60, y, 940, y + 96], radius=18, fill="#f3f1ea")
        d.ellipse([84, y + 22, 136, y + 74], fill=color)
        n = str(i); fw = d.textlength(n, font=font("Bold", 32))
        d.text((110 - fw / 2, y + 28), n, font=font("Bold", 32), fill="#ffffff")
        d.text((160, y + 26), lb, font=font("SemiBold", 38), fill="#28332e")
        y += 114
        if y > 1250:
            break
    d.text((60, min(y + 10, 1300)), "Prices from dated sources. Read the full guide.", font=font("Medium", 28), fill="#55615b")
    footer(img, d, color)
    return img


def pin_calc(item, color, rng, tool_name, unit=""):
    calc = is_calc_page(item)
    img = Image.new("RGB", (1000, 1500), color); d = ImageDraw.Draw(img)
    d.text((60, 80), "FREE CALCULATOR", font=font("Bold", 30), fill="#d9efe6")
    f, lines = fit(d, tool_name + " Calculator", "ExtraBold", 880, 3, 100, 60)
    y = 130
    for ln in lines:
        d.text((60, y), ln, font=f, fill="#ffffff"); y += int(f.size * 1.15)
    d.text((60, y + 10), "Estimate for your ZIP code in 1 minute", font=font("SemiBold", 38), fill="#d9efe6")
    top = y + 100
    d.rounded_rectangle([60, top, 940, 1330], radius=32, fill="#ffffff")
    fy = top + 50
    for lab in ("ZIP code", "Project size", "Materials / options"):
        d.text((110, fy), lab, font=font("SemiBold", 32), fill="#55615b")
        d.rounded_rectangle([110, fy + 48, 890, fy + 128], radius=14, fill="#f3f1ea", outline="#dcd8cc", width=2)
        fy += 170
    if rng:
        d.text((110, fy + 10), "Example estimate" if calc else "Typical cost (U.S.)", font=font("SemiBold", 32), fill="#55615b")
        fb, bl = fit(d, rng.replace(" to ", " - "), "ExtraBold", 780, 1, 96, 54)
        d.text((110, fy + 56), bl[0], font=fb, fill="#14211c")
        if unit:  # e.g. "per linear foot", so a per-foot range is not read as the price of the whole job
            d.text((110, fy + 56 + fb.size + 24), unit, font=font("SemiBold", 32), fill="#55615b")
    footer(img, d, color)
    return img


def pins_for(item):
    """Returns list of (variant, title, description). Uses only text already on the page."""
    tool = item.get("tool")
    if tool not in BOARDS:
        return []
    rng = money_range(item["content"])
    topic = topic_of(item)
    desc = item["seo"]["desc"]
    is_calc = is_calc_page(item)
    tool_name = topic.replace(" Calculator", "").replace(" Estimator", "") if is_calc else None
    out = []
    if rng:
        out.append(("cost", ("%s: %s" % (topic, rng))[:100]))
    if not is_calc:
        out.append(("guide", item["title"][:100]))
    calc_name = tool_name or topic.replace(" Cost", "").strip() + " Cost"
    no_calc = item["slug"] in NO_CALC_PIN
    if not no_calc:
        out.append(("calc", ("Free %s Calculator: Estimate by ZIP Code" % calc_name)[:100]))
    res = []
    for v, t in out:
        extra = " Prices from dated sources at HomeCostPal." if no_calc else " Free cost calculator with prices for your ZIP code, line by line, at HomeCostPal."
        res.append((v, t, (desc + extra)[:480]))
    return res, rng, unit_after(item["content"], rng) if rng else "", calc_name


# 17 Dec 2026: calculator pins now print the unit ("per linear foot") under the price. Pins scheduled from this date on
# get a new image file name, so the corrected image is rendered and uploaded; pins already released keep their file.
UNIT_FIX_FROM = "2026-12-18"


def img_name(p, c):
    if c["variant"] == "calc" and c["unit"] and p["date"] >= UNIT_FIX_FROM:
        return p["id"] + "-u"
    return p["id"]


def live(url):
    r = subprocess.run(["curl", "-s", "-o", "/dev/null", "-I", "-w", "%{http_code}", "-A", "Mozilla/5.0", url], capture_output=True, text=True)
    return r.stdout.strip() == "200"


def main():
    force = "--force" in sys.argv
    offline = "--offline" in sys.argv
    items = json.load(open(CONTENT))["items"]
    sched = json.load(open(SCHED)) if os.path.exists(SCHED) else {"pins": []}
    known = {p["id"]: p for p in sched["pins"]}
    cands = []
    for it in items:
        if it.get("robots", "").startswith("noindex"):
            continue
        r = pins_for(it)
        if not r:
            continue
        variants, rng, unit, calc_name = r
        for v, title, desc in variants:
            if v == "cost" and unit:
                title = (title + " " + unit)[:100]
            pid = "%s-%s" % (it["slug"], v)
            cands.append({"id": pid, "slug": it["slug"], "variant": v, "title": title, "desc": desc, "tool": it["tool"],
                          "rng": rng, "unit": unit, "calc": calc_name, "item": it})
    # schedule new pins: money pages first, then one variant round at a time so a page is not pinned twice in a day
    new = [c for c in cands if c["id"] not in known]
    order = {"cost": 0, "calc": 1, "guide": 2}
    new.sort(key=lambda c: (order[c["variant"]], 0 if c["tool"] in PRIORITY else 1))
    today = datetime.datetime.now(datetime.timezone.utc).date()
    taken = {(p["date"], p["slot"]) for p in sched["pins"]}
    day = today + datetime.timedelta(days=1)  # first free slot from tomorrow on
    for c in new:
        while True:
            free = [s for s in SLOTS_UTC if (day.isoformat(), s) not in taken]
            if free:
                break
            day += datetime.timedelta(days=1)
        slot = free[0]; taken.add((day.isoformat(), slot))
        rec = {"id": c["id"], "slug": c["slug"], "variant": c["variant"], "date": day.isoformat(), "slot": slot}
        sched["pins"].append(rec); known[c["id"]] = rec
    sched["pins"].sort(key=lambda p: (p["date"], p["slot"]))
    json.dump(sched, open(SCHED, "w"), indent=1)
    # render images not yet live
    os.makedirs(IMG_DIR, exist_ok=True)
    out, rendered = [], 0
    byid = {c["id"]: c for c in cands}
    for p in sched["pins"]:
        c = byid.get(p["id"])
        if not c:
            continue  # page removed or renamed: pin stays out of the feed
        board, board_name, color = BOARDS[c["tool"]]
        img_url = "%s/wp-content/uploads/hcp-pins/%s.jpg" % (SITE, img_name(p, c))
        need = force or (not offline and not live(img_url))
        if need:
            it = c["item"]
            if c["variant"] == "cost":
                im = pin_cost(it, color, c["rng"], c["unit"])
            elif c["variant"] == "guide":
                im = pin_guide(it, color)
            else:
                im = pin_calc(it, color, c["rng"], c["calc"], c["unit"])
            im.save(os.path.join(IMG_DIR, img_name(p, c) + ".jpg"), "JPEG", quality=86, optimize=True, progressive=True)
            rendered += 1
        link = "%s/%s/?utm_source=pinterest&utm_medium=social&utm_campaign=%s&utm_content=%s" % (SITE, c["slug"], board, p["variant"])
        out.append({"id": p["id"], "board": board, "board_name": board_name, "title": c["title"], "desc": c["desc"],
                    "link": link, "image": img_url, "time": "%sT%s:00Z" % (p["date"], p["slot"]), "slug": c["slug"]})
    json.dump({"generated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "pins": out}, open(OUT_JSON, "w"), indent=1)
    boards = sorted({(BOARDS[k][0], BOARDS[k][1]) for k in BOARDS})
    nxt = [p for p in out if p["time"] > datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")]
    print("PINS OK: %d pins (%d new scheduled, %d images rendered), %d still to release, last on %s, %d boards"
          % (len(out), len(new), rendered, len(nxt), out[-1]["time"][:10] if out else "-", len(boards)))


if __name__ == "__main__":
    main()
