#!/usr/bin/env python3
"""usage: qa.py REEL.mp4 LINES.json OUTDIR -> contact-sheet.jpg (12 frames), f0/f0.5/f1 jpgs, black/freeze detect, Scribe STT of the mix vs script -> qa.json"""
import json, os, re, subprocess, sys, difflib
here = os.path.dirname(os.path.abspath(__file__)); v, lines, O = sys.argv[1:4]
run = lambda c: subprocess.run(c, capture_output=True, text=True, stdin=subprocess.DEVNULL)
D = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v]).stdout)
ts = [round(D * (i + .5) / 12, 2) for i in range(12)]
for i, t in enumerate(ts): run(["ffmpeg", "-y", "-ss", str(t), "-i", v, "-frames:v", "1", "-vf", "scale=360:640", f"{O}/_cs{i:02d}.jpg"])
run(["ffmpeg", "-y", "-i", f"{O}/_cs%02d.jpg", "-vf", "tile=6x2:padding=6:color=#1B1A2E", "-q:v", "3", f"{O}/contact-sheet.jpg"]); [os.remove(f"{O}/_cs{i:02d}.jpg") for i in range(12)]
for t in (0, .5, 1): run(["ffmpeg", "-y", "-ss", str(t), "-i", v, "-frames:v", "1", "-q:v", "3", f"{O}/qa-f{t}.jpg"])
e = run(["ffmpeg", "-i", v, "-vf", "blackdetect=d=0.05:pix_th=0.08,freezedetect=n=0.002:d=1.5", "-an", "-f", "null", "-"]).stderr
black = re.findall(r"black_start:\S+ black_end:\S+", e); freeze = re.findall(r"freeze_start: \S+", e)
L = run(["ffmpeg", "-hide_banner", "-nostats", "-i", v, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
lufs = float(re.findall(r"I:\s+(-?\d+\.?\d*) LUFS", L)[-1])
run(["ffmpeg", "-y", "-i", v, "-vn", "-ac", "1", "-ar", "16000", f"{O}/_a.wav"])
r = run(["curl", "-s", "-m", "180", "https://api.elevenlabs.io/v1/speech-to-text", "-H", "xi-api-key: " + os.environ["ELEVENLABS_API_KEY"], "-F", "model_id=scribe_v2", "-F", f"file=@{O}/_a.wav"]); os.remove(f"{O}/_a.wav")
stt = json.loads(r.stdout).get("text", "")
src = open(here + "/../v9/voices.py").read().split("def stt")[0].replace("lines=json.load(open(sys.argv[1]));vd=sys.argv[2];only=sys.argv[3:]", ""); g = {"__file__": here + "/../v9/voices.py"}; exec(src, g)
script = " ".join(l["text"] for l in json.load(open(lines))); score = difflib.SequenceMatcher(None, g["norm"](script), g["norm"](stt)).ratio()
out = {"duration": D, "black": black, "freeze_over_1.5s": freeze, "lufs": lufs, "stt": stt, "stt_score": round(score, 3)}
json.dump(out, open(f"{O}/qa.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(out, ensure_ascii=False, indent=1))
