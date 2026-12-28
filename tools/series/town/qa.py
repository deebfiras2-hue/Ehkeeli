#!/usr/bin/env python3
"""usage: qa.py REEL.mp4 LINES.json OUTDIR [BUILD_DIR]
-> OUTDIR/contact-sheet.jpg (one frame EVERY SECOND, 360x640 each, time stamped), cover.jpg (frame at 0 s), qa-f0/f0.5/f1.jpg,
   black/freeze detect, loudness, Scribe STT of the FINAL MIX vs the script (score + word-level diff),
   tools/footage/audio_qa.py on BUILD/stems/reel-* (if BUILD_DIR given), overlap.json summary -> OUTDIR/qa.json.
Key from env ELEVENLABS_API_KEY (never printed)."""
import json, os, re, subprocess, sys, difflib, math
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(here + "/../../..")
v, lines, O = sys.argv[1:4]; B = sys.argv[4] if len(sys.argv) > 4 else None
run = lambda c: subprocess.run(c, capture_output=True, text=True, stdin=subprocess.DEVNULL)
D = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v]).stdout)
n = int(math.ceil(D)); tmp = O + "/_cs"; os.makedirs(tmp, exist_ok=True)
for i in range(n):
    t = min(i + .0, D - .05) if i else 0
    run(["ffmpeg", "-y", "-ss", str(t), "-i", v, "-frames:v", "1", "-vf", f"scale=360:640,drawtext=text='{t:.0f} s':fontcolor=white:fontsize=28:x=12:y=600:box=1:boxcolor=0x1B1A2E@0.8", f"{tmp}/{i:02d}.jpg"])
cols = 6; run(["ffmpeg", "-y", "-framerate", "1", "-i", f"{tmp}/%02d.jpg", "-vf", f"tile={cols}x{math.ceil(n / cols)}:padding=6:color=0x1B1A2E", "-frames:v", "1", "-q:v", "3", f"{O}/contact-sheet.jpg"])
for f in os.listdir(tmp): os.remove(f"{tmp}/{f}")
os.rmdir(tmp)
for t in (0, .5, 1): run(["ffmpeg", "-y", "-ss", str(t), "-i", v, "-frames:v", "1", "-q:v", "3", f"{O}/qa-f{t}.jpg"])
run(["ffmpeg", "-y", "-ss", "0", "-i", v, "-frames:v", "1", "-q:v", "2", f"{O}/cover.jpg"])
e = run(["ffmpeg", "-i", v, "-vf", "blackdetect=d=0.05:pix_th=0.08,freezedetect=n=0.002:d=1.5", "-an", "-f", "null", "-"]).stderr
black = re.findall(r"black_start:\S+ black_end:\S+", e); freeze = re.findall(r"freeze_start: \S+", e)
L = run(["ffmpeg", "-hide_banner", "-nostats", "-i", v, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
lufs = float(re.findall(r"I:\s+(-?\d+\.?\d*) LUFS", L)[-1]); tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", L)[-1])
run(["ffmpeg", "-y", "-i", v, "-vn", "-ac", "1", "-ar", "16000", f"{O}/_a.wav"])
r = run(["curl", "-s", "-m", "180", "https://api.elevenlabs.io/v1/speech-to-text", "-H", "xi-api-key: " + os.environ["ELEVENLABS_API_KEY"], "-F", "model_id=scribe_v2", "-F", f"file=@{O}/_a.wav"]); os.remove(f"{O}/_a.wav")
stt = json.loads(r.stdout).get("text", "")
src = open(here + "/../v9/voices.py").read().split("def stt")[0].replace("lines=json.load(open(sys.argv[1]));vd=sys.argv[2];only=sys.argv[3:]", ""); g = {"__file__": here + "/../v9/voices.py"}; exec(src, g)
script = " ".join(l["text"] for l in json.load(open(lines))); a, b = g["norm"](script), g["norm"](stt)
sm = difflib.SequenceMatcher(None, a, b); diff = [{"script": " ".join(a[i1:i2]), "heard": " ".join(b[j1:j2])} for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
out = {"duration": D, "black": black, "freeze_over_1.5s": freeze, "lufs": lufs, "true_peak_dbtp": tp, "stt_final_mix": stt, "stt_score": round(sm.ratio(), 3), "stt_word_diffs": diff,
       "stt_words_right": f"{sum(i2 - i1 for op, i1, i2, j1, j2 in sm.get_opcodes() if op == 'equal')}/{len(a)}"}
if B:
    q = run([sys.executable, root + "/tools/footage/audio_qa.py", v, B + "/stems/reel"]); out["audio_qa"] = json.loads(q.stdout) if q.stdout.strip().startswith("{") else q.stdout + q.stderr
    if os.path.exists(B + "/overlap.json"): ov = json.load(open(B + "/overlap.json")); out["overlap"] = {"checked_frames": ov["checked"], "every_nth": ov["every"], "fails": len(ov["fails"]), "includes_3d_sign_text": True}
json.dump(out, open(f"{O}/qa.json", "w"), ensure_ascii=False, indent=1); print(json.dumps({k: v for k, v in out.items() if k != "audio_qa"}, ensure_ascii=False, indent=1)); print("audio_qa", (out.get("audio_qa") or {}).get("result") if isinstance(out.get("audio_qa"), dict) else out.get("audio_qa"))
