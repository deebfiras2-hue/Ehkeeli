#!/usr/bin/env python3
"""Real-footage reel builder (faceless business-story format).
usage: build.py SPEC.json FOOTAGE_DIR WORKDIR OUT.mp4 [--reuse-voice]
SPEC: {"voice": "fadi", "mood": "curious", "text": "...voice text...",
       "hook": {"text": "big line on screen", "until": "phrase where the hook line leaves"},
       "shots": [{"at": "phrase (cut lands on its first char)", "clips": [["clip.mp4", start_s, x_focus 0..1 (optional, 0.5 = centre)], ...]}, ...],
       "numbers": [{"at": "phrase", "until": "phrase", "n": "50%", "label": "small words beside", "tone": "rise|drop|"}]}
Steps: tools/tts.py (config/voice.json, untouched settings) -> trim silences > 0.3 s (alignment remapped, no tempo change)
 -> cuts on spoken phrases, sub-cut every <= 2.3 s through the shot's clips -> 1080x1920@30 cover-crop
 -> Chromium overlay (overlay.js, overlap check) -> voice -14 LUFS + whoosh on every cut + music bed (tools/add_music.py)."""
import json, os, re, subprocess, sys, math
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
spec_p, fdir, work, out = sys.argv[1:5]; reuse = "--reuse-voice" in sys.argv
spec = json.load(open(spec_p)); os.makedirs(work, exist_ok=True)
def run(c, **k): return subprocess.run(c, check=True, capture_output=True, text=True, **k)
FPS = 30; HARAKAT = re.compile(r"[\u064C-\u0652\u0670]")  # keep tanween fatha (تقريباً)

# 1. voice
vp = os.path.join(work, "voice")
if not (reuse and os.path.exists(vp + ".mp3")):
    open(vp + ".txt", "w").write(spec["text"])
    run([sys.executable, f"{ROOT}/tools/tts.py", vp + ".txt", vp, "--voice", spec["voice"]])
al = json.load(open(vp + ".align.json"))["alignment"]
ch, cs, ce = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]

# 2. trim silences > 0.3 s (cut out the middle, keep 0.15 s each side)
sd = run(["ffmpeg", "-hide_banner", "-i", vp + ".mp3", "-af", "silencedetect=noise=-40dB:d=0.3", "-f", "null", "-"]).stderr
ss = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", sd)]; se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", sd)]
vdur = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vp + ".mp3"]).stdout)
cuts = []
for a, b in zip(ss, se):
    if a < 0.05: cuts.append((0, max(0, b - 0.05))); continue   # leading silence: frame 0 speaks
    if b - a > 0.3: cuts.append((a + 0.15, b - 0.15))
keep, p = [], 0.0
for a, b in cuts:
    if a > p: keep.append((p, a))
    p = b
keep.append((p, vdur))
def remap(t):
    r = 0.0
    for a, b in cuts:
        if t >= b: r += b - a
        elif t > a: r += t - a
    return max(0.0, t - r)
fc = "".join(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[k{i}];" for i, (a, b) in enumerate(keep)) + "".join(f"[k{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1[o]"
vt = os.path.join(work, "voice_trim.wav")
run(["ffmpeg", "-y", "-loglevel", "error", "-i", vp + ".mp3", "-filter_complex", fc, "-map", "[o]", "-ar", "48000", vt])
cs = [remap(t) for t in cs]; ce = [remap(t) for t in ce]
full = "".join(ch); END = round((ce[-1] + 0.45) * FPS) / FPS

def at(phrase, frm=0):
    i = full.find(phrase, frm)
    if i < 0: sys.exit("phrase not found in voice text: " + phrase)
    return i, cs[i]

# 3. caption words (Latin runs merged so 'Profit Margin' keeps its order inside RTL)
words, w, st, en = [], "", None, None
for i, c in enumerate(ch):
    if c == " ":
        if w: words.append({"w": w, "s": st, "e": en}); w = ""
        continue
    if not w: st = cs[i]
    w += c; en = ce[i]
if w: words.append({"w": w, "s": st, "e": en})
m = []
for x in words:
    if m and re.match(r"^[A-Za-z]", x["w"]) and re.match(r"^[A-Za-z][A-Za-z,.]*$", m[-1]["w"].rstrip("،")):
        m[-1] = {"w": m[-1]["w"].rstrip(",") + " " + x["w"], "s": m[-1]["s"], "e": x["e"]}
    else: m.append(dict(x))
groups, g = [], []
for x in m:
    g.append(x)
    if re.search(r"[،.؟!,]$", x["w"]) or len(g) >= 3: groups.append(g); g = []
if g: groups.append(g)
G = []
for k, g in enumerate(groups):
    t0 = 0.0 if k == 0 else g[0]["s"] - 0.03
    nx = groups[k + 1][0]["s"] - 0.03 if k + 1 < len(groups) else END
    t1 = min(g[-1]["e"] + 0.5, nx) if k + 1 < len(groups) else END
    G.append({"t0": t0, "t1": t1, "words": [{"w": HARAKAT.sub("", x["w"]).strip("،.,"), "s": x["s"], "e": x["e"]} for x in g]})
G[0]["words"][0]["s"] = 0.0

# 4. shots -> sub-shots
pos, starts = 0, []
for s in spec["shots"]:
    i, t = at(s["at"], pos); pos = i + 1; starts.append(0.0 if not starts else t - 0.04)
sub = []
for k, s in enumerate(spec["shots"]):
    a, b = starts[k], (starts[k + 1] if k + 1 < len(starts) else END)
    n = max(1, math.ceil((b - a) / 2.3)); d = (b - a) / n
    for j in range(n):
        c = s["clips"][j % len(s["clips"])]; clip, off = c[0], c[1] + (j // len(s["clips"])) * d
        sub.append({"clip": clip, "off": off, "fx": c[2] if len(c) > 2 else 0.5, "t0": a + j * d, "t1": a + (j + 1) * d})
segs = []
for k, x in enumerate(sub):
    f0, f1 = round(x["t0"] * FPS), round(x["t1"] * FPS)
    sp = os.path.join(work, f"seg{k:02d}.mp4"); segs.append(sp)
    run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{x['off']:.2f}", "-i", os.path.join(fdir, x["clip"]), "-frames:v", str(f1 - f0), "-an",
         "-vf", f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-1080)*{x['fx']}:0,fps=30,setsar=1,format=yuv420p", "-c:v", "libx264", "-crf", "16", "-preset", "fast", sp])
    got = int(run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", sp]).stdout)
    if got < f1 - f0: sys.exit(f"clip too short: {x['clip']} from {x['off']:.1f}s needs {f1-f0} frames, got {got}")
open(os.path.join(work, "segs.txt"), "w").write("".join(f"file '{s}'\n" for s in segs))
bg = os.path.join(work, "bg.mp4")
run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", os.path.join(work, "segs.txt"), "-c", "copy", bg])

# 5. overlay plan + render
pos = 0; nums = []
for x in spec.get("numbers", []):
    i, t0 = at(x["at"], pos); pos = i
    t1 = at(x["until"], i + 1)[1] - 0.05 if x.get("until") else t0 + 2
    nums.append({"t0": t0 - 0.05, "t1": t1, "n": x["n"], "label": x.get("label", ""), "tone": x.get("tone", "")})
hk = spec["hook"]; hook = {"text": hk["text"], "t1": at(hk["until"])[1] - 0.05 if hk.get("until") else 2.0}
plan = {"end": END, "groups": G, "numbers": nums, "hook": hook}
json.dump(plan, open(os.path.join(work, "plan.json"), "w"), ensure_ascii=False, indent=1)
vid = os.path.join(work, "video.mp4")
r = subprocess.run(["node", os.path.join(HERE, "overlay.js"), os.path.join(work, "plan.json"), bg, vid], capture_output=True, text=True)
print(r.stdout.strip(), r.stderr.strip()[-500:])
if r.returncode: sys.exit("overlay failed")

# 6. audio: voice -14 LUFS, whoosh on every cut (~16 dB under), music bed via add_music.py (~20 dB under in speech)
wh = os.path.join(ROOT, "assets/sfx/whoosh.mp3")
if not os.path.exists(wh):
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anoisesrc=d=0.35:c=pink:a=0.6", "-af",
         "highpass=f=400,lowpass=f=3500,afade=t=in:d=0.15,afade=t=out:st=0.17:d=0.18,aformat=channel_layouts=stereo", "-ar", "44100", wh])
ct = [x["t0"] for x in sub[1:]]
ins = ["-i", vid, "-i", vt] + sum([["-i", wh] for _ in ct], [])
f = "[1:a]loudnorm=I=-14:TP=-1.5:LRA=9,aformat=sample_rates=48000:channel_layouts=stereo[v];"
for k, t in enumerate(ct):
    ms = max(0, int((t - 0.12) * 1000)); f += f"[{k+2}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=-16dB,adelay={ms}|{ms}[w{k}];"
f += "[v]" + "".join(f"[w{k}]" for k in range(len(ct))) + f"amix=inputs={len(ct)+1}:normalize=0:duration=first,apad,atrim=0:{END:.3f}[a]"
mid = os.path.join(work, "mid.mp4")
run(["ffmpeg", "-y", "-loglevel", "error"] + ins + ["-filter_complex", f, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-ar", "48000", "-b:a", "192k", mid])
run([sys.executable, f"{ROOT}/tools/add_music.py", mid, out, "--mood", spec.get("mood", "curious"), "--seed", "7", "--pause-offset", str(spec.get("music_offset", 14))])
# 7. final loudness: whole mix to -14 LUFS integrated (gain + true-peak limiter, video copied)
def lufs(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"]).stderr)[-1])
g = -14.0 - lufs(out); tmp = out + ".tmp.mp4"
run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-af", f"volume={g:.2f}dB,alimiter=limit=0.89:level=disabled", "-c:v", "copy", "-c:a", "aac", "-ar", "48000", "-b:a", "192k", "-movflags", "+faststart", tmp]); os.replace(tmp, out)
json.dump({"end": END, "cuts": [0] + ct, "subshots": sub, "silence_cuts": cuts}, open(os.path.join(work, "timeline.json"), "w"), indent=1)
print("built", out, f"{END:.2f}s", len(sub), "shots")
