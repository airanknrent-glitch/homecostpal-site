"""Ping IndexNow (Bing, Yandex, others; Bing feeds ChatGPT search and Copilot): python3 scripts/indexnow.py slug [slug ...]"""
import json, sys, subprocess
KEY = "c1835395d0052de53947bfa6a859a89f"
urls = ["https://homecostpal.com/"] + ["https://homecostpal.com/" + s.strip("/") + "/" for s in sys.argv[1:]] + ["https://homecostpal.com/guides/"]
body = json.dumps({"host": "homecostpal.com", "key": KEY, "keyLocation": "https://homecostpal.com/%s.txt" % KEY, "urlList": urls})
r = subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "-X", "POST", "https://api.indexnow.org/indexnow", "-H", "Content-Type: application/json; charset=utf-8", "--data", body], capture_output=True, text=True)
print("IndexNow", r.stdout, len(urls), "URLs"); sys.exit(0 if r.stdout in ("200", "202") else 1)
