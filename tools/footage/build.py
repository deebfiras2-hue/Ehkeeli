#!/usr/bin/env python3
"""Real-footage reel builder (faceless business-story format).
usage: build.py SPEC.json FOOTAGE_DIR WORKDIR OUT.mp4 [--reuse-voice]
SPEC: {"voice": "fadi", "mood": "curious", "text": "...voice text...",
       "hook": {"text": "big line on screen", "until": "phrase where the hook line leaves"},
       "shots": [{"at": "phrase (cut lands on its first char)", "clips": [["clip.mp4", start_s, x_focus 0..1 (optional, 0.5 = centre)], ...]}, ...],
       "numbers": [{"at": "phrase", "until": "phrase", "n": "50%", "label": "small words beside", "tone": "rise|drop|"}],
       "music_track": "assets/music/curious-1.mp3", "no_music": false, "accents": {"pop": "phrase of the big number", "riser": "phrase of the twist"}}
Steps: tools/tts.py (config/voice.json, untouched settings) -> trim silences > 0.3 s (alignment remapped, no tempo change)
 -> cuts on spoken phrases, sub-cut every <= 2.3 s through the shot's clips -> 1080x1920@30 cover-crop
 -> Chromium overlay (overlay.js, overlap check) -> clean audio: voice HP 70 Hz -14 LUFS, NO sfx on cuts (max 2 accents),
 music only if clean (HP 150 / LP 9k, >= 24 dB under voice in speech), stems in WORKDIR/stems; check with qa.sh."""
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

# 6. audio (owner 28 Dec: zero noise). No sfx on cuts. At most 2 accents (pop on the big number, riser before the twist),
#    each >= 18 dB under the voice. Voice: high-pass 70 Hz, de-ess only if sibilance is high, -14 LUFS.
#    Music only if clean: high-pass 150 Hz, low-pass 9 kHz, >= 24 dB under the voice while speaking (sidechain duck), 0.3 s fades.
import numpy as np
SR = 48000
def pcm(f, af="anull"):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32)
def db(x): return 20 * math.log10(max(1e-9, float(np.sqrt(np.mean(np.square(x, dtype=np.float64)))) if len(x) else 1e-9))
def speech_mask(n):
    m = np.zeros(n, bool)
    for x in words: m[int(x["s"] * SR):int(x["e"] * SR)] = True
    return m
stem = os.path.join(work, "stems"); os.makedirs(stem, exist_ok=True)
v0 = os.path.join(work, "voice_hp.wav")
run(["ffmpeg", "-y", "-loglevel", "error", "-i", vt, "-af", "highpass=f=70:poles=2", "-ar", str(SR), v0])
vx = pcm(v0); sib = db(pcm(v0, "highpass=f=5000:poles=2,highpass=f=5000:poles=2")) - db(vx)
deess = sib > -14   # only if sibilance is strong
vchain = "deesser=i=0.25:m=0.5:f=0.5," if deess else ""
vs = os.path.join(stem, "voice.wav")
vd_ = os.path.join(work, "voice_de.wav"); run(["ffmpeg", "-y", "-loglevel", "error", "-i", v0, "-af", vchain + "anull", "-ar", str(SR), vd_])
vl_ = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", run(["ffmpeg", "-hide_banner", "-nostats", "-i", vd_, "-af", "ebur128", "-f", "null", "-"]).stderr)[-1])
# static gain to -14 LUFS (no dynamic loudnorm: it lifts the floor in pauses)
run(["ffmpeg", "-y", "-loglevel", "error", "-i", vd_, "-af", f"volume={-14 - vl_:.2f}dB,aformat=sample_rates={SR}:channel_layouts=stereo,apad,atrim=0:{END:.3f}", "-ar", str(SR), vs])
V = pcm(vs); SM = speech_mask(len(V)); v_speech = db(V[SM])
# accents
acc = spec.get("accents", {}); events = []
if acc.get("pop"):
    _, t = at(acc["pop"]); events.append(("pop", os.path.join(ROOT, "assets/sfx/pop.mp3"), max(0, t - 0.05), 0.45))
if acc.get("riser"):
    _, t = at(acc["riser"]); events.append(("riser", os.path.join(ROOT, "assets/sfx/riser-short.mp3"), max(0, t - 0.9), 0.9))
events = events[:2]
ss_ = os.path.join(stem, "sfx.wav")
if events:
    ins, f = [], ""
    for k, (nm, fp, t, d) in enumerate(events):
        raw = pcm(fp, f"atrim=0:{d},highpass=f=150,lowpass=f=9000"); g = (v_speech - 20) - db(raw[np.abs(raw) > 1e-4] if np.any(np.abs(raw) > 1e-4) else raw)
        ms = int(t * 1000); ins += ["-i", fp]
        f += (f"[{k}:a]atrim=0:{d},asetpts=PTS-STARTPTS,highpass=f=150,lowpass=f=9000,volume={g:.2f}dB,afade=t=in:d=0.02,afade=t=out:st={d-0.15:.2f}:d=0.15,"
              f"aformat=sample_rates={SR}:channel_layouts=stereo,adelay={ms}|{ms}[s{k}];")
    f += "".join(f"[s{k}]" for k in range(len(events))) + f"amix=inputs={len(events)}:normalize=0,apad,atrim=0:{END:.3f}[o]"
    run(["ffmpeg", "-y", "-loglevel", "error"] + ins + ["-filter_complex", f, "-map", "[o]", "-ar", str(SR), ss_])
else:
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo", "-t", f"{END:.3f}", ss_])
# music
ms_ = os.path.join(stem, "music.wav"); use_music = not spec.get("no_music")
trk = os.path.join(ROOT, spec.get("music_track", "assets/music/curious-1.mp3")); off = float(spec.get("music_start", 0))
MF = "highpass=f=150:poles=2,highpass=f=150:poles=2,lowpass=f=9000:poles=2,lowpass=f=9000:poles=2"
if use_music:   # bed must itself be clean after filtering: < 100 Hz and > 9 kHz both >= 30 dB under the bed
    bed = pcm(trk, f"atrim={off}:{off+END},{MF}")
    if db(pcm(trk, f"atrim={off}:{off+END},{MF},lowpass=f=100,lowpass=f=100")) - db(bed) > -30 or db(pcm(trk, f"atrim={off}:{off+END},{MF},highpass=f=9000,highpass=f=9000")) - db(bed) > -30:
        use_music = False; print("music bed not clean -> no music")
music_gap = None
if use_music:
    base = (v_speech - 20) - db(bed)   # static gain (no dynamic normalising: it would lift the bed's noise floor)
    for _ in range(4):
        fc = (f"[1:a]aformat=sample_rates={SR}:channel_layouts=stereo,atrim={off}:{off+END:.3f},asetpts=PTS-STARTPTS,{MF},"
              f"volume={base:.2f}dB,afade=t=in:d=0.3,afade=t=out:st={END-0.3:.3f}:d=0.3[m];"
              "[0:a]highpass=f=150,lowpass=f=6000[key];"
              "[m][key]sidechaincompress=threshold=0.01:ratio=8:attack=10:release=300:makeup=1:knee=3,apad,atrim=0:" + f"{END:.3f}[o]")
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", vs, "-i", trk, "-filter_complex", fc, "-map", "[o]", "-ar", str(SR), ms_])
        M = pcm(ms_); music_gap = v_speech - db(M[SM[:len(M)]])
        if music_gap >= 24.5: break
        base -= (24.5 - music_gap) + 0.5
    print(f"music {os.path.basename(trk)} {music_gap:.1f} dB under voice while speaking")
else:
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo", "-t", f"{END:.3f}", ms_])
# 7. mix, gain to -14 LUFS integrated, true peak <= -1 dBTP (limiter at -1.5 dBFS, then verified)
def meas(f):
    e = run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.inf]+) dBFS", e)[-1])
mx = os.path.join(work, "mix.wav")
run(["ffmpeg", "-y", "-loglevel", "error", "-i", vs, "-i", ms_, "-i", ss_, "-filter_complex", "[0:a][1:a][2:a]amix=inputs=3:normalize=0,atrim=0:" + f"{END:.3f}[o]", "-map", "[o]", "-ar", str(SR), mx])
g = -14.0 - meas(mx)[0]
for nm in ("voice", "music", "sfx"):   # stems carry the same final gain, so voice+music+sfx = the mix
    p_ = os.path.join(stem, nm + ".wav"); run(["ffmpeg", "-y", "-loglevel", "error", "-i", p_, "-af", f"volume={g:.2f}dB", "-ar", str(SR), p_ + ".g.wav"]); os.replace(p_ + ".g.wav", p_)
fin = os.path.join(work, "final.wav")
run(["ffmpeg", "-y", "-loglevel", "error", "-i", mx, "-af", f"volume={g:.2f}dB,alimiter=limit=0.84:attack=2:release=50:level=disabled:asc=1", "-ar", str(SR), fin])
run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", fin, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-ar", str(SR), "-b:a", "256k", "-movflags", "+faststart", "-shortest", out])
I, TP = meas(out)
audio = {"track": os.path.basename(trk) if use_music else None, "music_under_voice_speech_db": music_gap, "deess": deess, "sibilance_db": round(sib, 1),
         "sfx_events": [{"name": n_, "t": round(t, 2), "dur": d} for n_, _, t, d in events], "lufs": I, "true_peak": TP,
         "speech": [[round(x["s"], 3), round(x["e"], 3)] for x in words]}
json.dump(audio, open(os.path.join(stem, "audio.json"), "w"), indent=1)
json.dump({"end": END, "cuts": [x["t0"] for x in sub], "subshots": sub, "silence_cuts": cuts, "audio": audio}, open(os.path.join(work, "timeline.json"), "w"), indent=1)
print("built", out, f"{END:.2f}s", len(sub), "shots", f"{I} LUFS TP {TP} dBTP")
