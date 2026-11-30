import os, sys, json, subprocess
url, auth, rest = sys.argv[1], sys.argv[2], sys.argv[3]
root = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dist")
files = []
only = sys.argv[4].split(",") if len(sys.argv) > 4 else None
for base, dest in (("mu-plugins", "wp-content/mu-plugins"), ("themes", "wp-content/themes"), ("uploads", "wp-content/uploads")):
    for d, _, fs in os.walk(os.path.join(root, base)):
        for f in fs:
            if f.endswith(".src.js"): continue
            src = os.path.join(d, f); rel = os.path.relpath(src, os.path.join(root, base))
            if only and not any((dest + "/" + rel).endswith(o) or (o.endswith("/") and ("/" + o) in (dest + "/" + rel)) for o in only): continue
            files.append((src, dest + "/" + rel))
ok = 0
for src, rel in files:
    size = os.path.getsize(src)
    h = ["-H", "X-Auth: " + auth, "-H", "X-Auth-Rest: " + rest, "-H", "Tus-Resumable: 1.0.0"]
    r1 = subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "-X", "POST", f"{url}/{rel}?override=true", *h, "-H", f"Upload-Length: {size}", "-H", "Upload-Offset: 0"], capture_output=True, text=True).stdout
    r2 = subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "-X", "PATCH", f"{url}/{rel}?override=true", *h, "-H", "Content-Type: application/offset+octet-stream", "-H", "Upload-Offset: 0", "--data-binary", "@" + src], capture_output=True, text=True).stdout
    good = r1 in ("201", "200") and r2 in ("204", "200")
    ok += good
    print(("OK " if good else "FAIL ") + r1 + "/" + r2 + " " + rel)
print(f"{ok}/{len(files)} uploaded")
