"""Check live pages after a deploy: python3 scripts/live_check.py slug [slug ...]
Verifies HTTP 200, one H1, title, meta description, one canonical (self), one robots tag (index),
valid JSON-LD with Article + FAQPage, and that every internal link on the page returns 200."""
import subprocess, re, json, sys, html, time
B = "https://homecostpal.com"; UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
def get(u):
    r = subprocess.run(["curl", "-s", "-L", "-A", UA, "-w", "\n%{http_code}", u], capture_output=True)
    o = r.stdout.decode("utf-8", "replace"); body, _, code = o.rpartition("\n"); return int(code or 0), body
bad = 0
for slug in sys.argv[1:]:
    p = "/" + slug.strip("/") + "/"; code, b = get(B + p + "?v=" + str(int(time.time())))
    errs = []
    if code != 200: errs.append("HTTP %s" % code)
    if len(re.findall(r"<h1[\s>]", b)) != 1: errs.append("H1 count != 1")
    t = html.unescape((re.search(r"<title>(.*?)</title>", b, re.S) or [None, ""])[1])
    d = (re.search(r'<meta name="description" content="([^"]*)"', b) or [None, ""])[1]
    if not t: errs.append("no title")
    if not d: errs.append("no description")
    can = re.findall(r'<link rel="canonical" href="([^"]*)"', b)
    if can != [B + p]: errs.append("canonical %s" % can)
    rob = re.findall(r"<meta name='robots' content='([^']*)'", b)
    if len(rob) != 1 or "noindex" in rob[0]: errs.append("robots %s" % rob)
    types = []
    for s in re.findall(r'<script type="application/ld\+json">(.*?)</script>', b, re.S):
        try: j = json.loads(s); types += [g.get("@type") for g in j.get("@graph", [j])]
        except Exception: errs.append("bad JSON-LD")
    for need in ("Article", "FAQPage", "BreadcrumbList"):
        if need not in types: errs.append("missing schema " + need)
    links = sorted(set(u for u in re.findall(r'href="(?:https://homecostpal\.com)?(/[^"#?]*)"', b) if not u.startswith(("/wp-", "/feed", "/xmlrpc"))))
    for u in links:
        c, _ = get(B + u); time.sleep(0.3)
        if c != 200: errs.append("broken link %s (%s)" % (u, c))
    print(("OK  " if not errs else "FAIL") + " " + p + " | " + t[:70] + " | links " + str(len(links)) + (" | " + "; ".join(errs) if errs else ""))
    bad += bool(errs)
sys.exit(1 if bad else 0)
