#!/usr/bin/env python3
"""usage: fetch.py OUTDIR NAME "search words" [--n 1] [--min-dur 4]
Searches Pixabay videos (key: env PIXABAY_API_KEY, never printed), downloads the best file
(>=1080 px tall preferred) as OUTDIR/NAME[_k].mp4 and appends source + licence to OUTDIR/sources.json.
Pixabay Content License: free commercial use, no attribution required (we credit anyway)."""
import json, os, sys, urllib.request, urllib.parse
out, name, q = sys.argv[1:4]
n = int(sys.argv[sys.argv.index("--n")+1]) if "--n" in sys.argv else 1
mind = float(sys.argv[sys.argv.index("--min-dur")+1]) if "--min-dur" in sys.argv else 4
skip = int(sys.argv[sys.argv.index("--skip")+1]) if "--skip" in sys.argv else 0
os.makedirs(out, exist_ok=True)
# drop animations / graphics / AI renders: we want real camera footage only
BAD = {"animation", "3d animation", "3d-animation", "animated", "cartoon", "graphic", "illustration", "motion-graphics", "background", "abstract", "vector", "anime", "2d", "ai generated", "ai-generated", "render", "3d", "beautiful wallpaper", "green-screen", "chroma-key", "comics"}
u = "https://pixabay.com/api/videos/?" + urllib.parse.urlencode({"key": os.environ["PIXABAY_API_KEY"], "q": q, "per_page": 30, "safesearch": "true", "order": "popular"})
hits = [h for h in json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=60))["hits"] if h["duration"] >= mind and not BAD & {t.strip().lower() for t in h["tags"].split(",")}]
srcp = os.path.join(out, "sources.json"); src = json.load(open(srcp)) if os.path.exists(srcp) else {}
got = 0
for h in hits[skip:]:
    if got >= n: break
    v = h["videos"]; f = next((v[k] for k in ("large", "medium") if v.get(k, {}).get("url") and v[k]["height"] >= 720), None)
    if not f: continue
    fn = f"{name}{'' if got == 0 else '_'+str(got)}.mp4"
    req = urllib.request.Request(f["url"], headers={"User-Agent": "Mozilla/5.0"})
    open(os.path.join(out, fn), "wb").write(urllib.request.urlopen(req, timeout=120).read())
    src[fn] = {"query": q, "page": h["pageURL"], "file": f["url"], "size": f"{f['width']}x{f['height']}", "duration": h["duration"],
               "tags": h["tags"], "license": "Pixabay Content License (https://pixabay.com/service/license-summary/) - free commercial use, no attribution required"}
    print(fn, f["width"], "x", f["height"], h["duration"], "s", h["tags"]); got += 1
json.dump(src, open(srcp, "w"), indent=1, ensure_ascii=False)
