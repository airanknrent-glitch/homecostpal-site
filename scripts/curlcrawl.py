import subprocess, re, json, time, html
from urllib.parse import urljoin, urlparse
B="https://homecostpal.com"; UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
def get(u):
    r=subprocess.run(["curl","-s","-L","-A",UA,"-w","\n%{http_code}",u],capture_output=True); o=r.stdout.decode("utf-8","replace"); body,_,code=o.rpartition("\n"); return int(code or 0),body
seen=set(); q=["/"]; rep=[]; broken=[]; assets=set()
while q:
    p=q.pop(0)
    if p in seen: continue
    seen.add(p); code,b=get(B+p); time.sleep(0.4)
    if code!=200: broken.append((p,code)); continue
    h1=len(re.findall(r"<h1[\s>]",b)); title=html.unescape((re.search(r"<title>(.*?)</title>",b,re.S) or [None,""])[1])
    desc=html.unescape((re.search(r'<meta name="description" content="([^"]*)"',b) or [None,""])[1])
    canon=(re.search(r'<link rel="canonical" href="([^"]*)"',b) or [None,""])[1]
    robots=(re.search(r"<meta name='robots' content='([^']*)'",b) or [None,""])[1]
    nrob=len(re.findall(r'name=.robots.',b)); ncan=len(re.findall(r'rel="canonical"',b)); ndesc=len(re.findall(r'name="description"',b))
    lds=re.findall(r'<script type="application/ld\+json">(.*?)</script>',b,re.S); ok=True; types=[]
    for s in lds:
        try: j=json.loads(s); types+=[g.get("@type") for g in j.get("@graph",[j])]
        except Exception: ok=False
    rep.append((p,h1,len(title),len(desc),ncan,nrob,ndesc,ok,len(lds),canon==B+p or (p=="/" and canon==B+"/"),robots[:8],",".join(types)))
    for href in re.findall(r'href="([^"]+)"',b)+re.findall(r'src="([^"]+)"',b):
        href=html.unescape(href)
        if href.startswith(("mailto:","tel:","#","data:")): continue
        u=urljoin(B+p,href); pu=urlparse(u)
        if pu.netloc=="homecostpal.com":
            if "/wp-content/" in pu.path or "/wp-includes/" in pu.path or pu.path.endswith((".xml",".txt",".json")): assets.add(pu.path)
            elif not pu.path.startswith(("/wp-json","/xmlrpc","/wp-admin","/feed","/comments")) and pu.path not in seen: q.append(pu.path)
for r in rep: print(f"{r[0]:44} h1={r[1]} t{r[2]} d{r[3]} canon={r[4]}{'ok' if r[9] else 'X'} robots={r[5]}({r[10]}) desc={r[6]} ld={r[8]}{'ok' if r[7] else 'BAD'} {r[11][:60]}")
ab=[]
for a in sorted(assets):
    c,_=get(B+a); time.sleep(0.2)
    if c!=200: ab.append((a,c))
print("pages",len(rep),"BROKEN",broken); print("assets",len(assets),"BROKEN ASSETS",ab)
