#!/usr/bin/env python3
"""usage: prep.py LINES.json VOICEDIR BUILD_DIR
Joins the narrator takes into BUILD/voice.wav with NO speed/pitch change: lead/tail silence cut, every pause > 0.3 s inside
a line shortened to 0.25 s. Each rule is one scene: scene length = max(MIN_SCENE, line + GAG) so the visual gag has a beat
after the line (filled by sfx + music). Writes BUILD/timeline.json {lines:[{id,s,e,scene_s,scene_e,words:[{w,s,e}]}], END}."""
import json, re, subprocess, sys, os
lines = json.load(open(sys.argv[1])); vd, B = sys.argv[2], sys.argv[3]; os.makedirs(B, exist_ok=True)
MIN_SCENE, GAG, LEAD = 3.6, 0.75, 0.12
run = lambda c: subprocess.run(c, check=True, capture_output=True, text=True)
def silences(f):
    e = run(["ffmpeg", "-hide_banner", "-i", f, "-af", "silencedetect=n=-38dB:d=0.3", "-f", "null", "-"]).stderr
    st = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", e)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", e)]
    return list(zip(st, en + [None] * (len(st) - len(en))))
def dur(f): return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).stdout)
SHOW = {"حطّها": "«حطّها", "عالحساب،": "عالحساب»،"}
def show(w):
    w = re.sub(r"[\u064B-\u0650\u0652]", "", w)  # keep shadda only
    if w.startswith("بهالمدينة"): return "بهالمدينة…"
    return SHOW.get(w, w)
segs, out, T = [], [], LEAD
for L in lines:
    f = f"{vd}/{L['id']}.mp3"; D = dur(f); a = json.load(open(f"{vd}/{L['id']}.align.json"))["alignment"]
    ch, cs, ce = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
    words, cur = [], None
    for c, s, e in zip(ch, cs, ce):
        if c.isspace(): cur = None; continue
        if cur is None: cur = {"w": "", "s": s, "e": e}; words.append(cur)
        cur["w"] += c; cur["e"] = e
    v0 = max(0, words[0]["s"] - 0.04); v1 = min(D, words[-1]["e"] + 0.12)
    keep, x = [], v0  # keep-ranges in source time
    for s, e in silences(f):
        if e is None or s <= v0 or e >= v1: continue
        keep.append((x, s + 0.125)); x = e - 0.125
    keep.append((x, v1))
    def m(t):  # source time -> output time
        o = 0
        for a0, a1 in keep:
            if t <= a1: return o + max(0, t - a0)
            o += a1 - a0
        return o
    for a0, a1 in keep: segs.append((f, a0, a1))
    LD = m(v1); s0 = T
    W = [{"w": show(w["w"]), "s": round(s0 + m(w["s"]), 3), "e": round(s0 + m(w["e"]), 3)} for w in words]
    scene = max(MIN_SCENE, LD + GAG) if L["id"] != lines[-1]["id"] else LD + 2.6
    out.append({"id": L["id"], "s": round(s0, 3), "e": round(s0 + LD, 3), "scene_s": round(s0 - (LEAD if not out else 0), 3), "scene_e": round(s0 + scene, 3), "words": W})
    segs.append((None, 0, scene - LD)); T = s0 + scene
END = round(T, 2)
ins, fc, k = [], "", 0
for f, a0, a1 in segs:
    if f: ins += ["-i", f]; fc += f"[{k}:a]aformat=sample_rates=44100:channel_layouts=mono,atrim={a0:.3f}:{a1:.3f},asetpts=PTS-STARTPTS[x{k}];"
    else: ins += ["-f", "lavfi", "-t", f"{a1:.3f}", "-i", "anullsrc=r=44100:cl=mono"]; fc += f"[{k}:a]asetpts=PTS-STARTPTS[x{k}];"
    k += 1
fc = f"anullsrc=r=44100:cl=mono,atrim=0:{LEAD}[lead];" + fc + "[lead]" + "".join(f"[x{i}]" for i in range(k)) + f"concat=n={k+1}:v=0:a=1[a]"
run(["ffmpeg", "-y"] + ins + ["-filter_complex", fc, "-map", "[a]", B + "/voice.wav"])
json.dump({"lines": out, "END": END}, open(B + "/timeline.json", "w"), ensure_ascii=False, indent=1)
print("END", END, [(l["id"], l["s"], l["e"], l["scene_e"]) for l in out])
