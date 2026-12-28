#!/usr/bin/env python3
"""usage: mix.py BUILD_DIR OUT.mp4 [music.mp3]
v2 mix (owner rule 28 Dec: zero background noise). voice.wav untouched in time (no tempo/pitch; static gain only).
- voice: 80 Hz high-pass, static gain to -16 LUFS, slow downward expander in the pauses so the floor there is < -60 dBFS
- music: assets/music/bouncy-1.mp3, high-pass 150 Hz + low-pass 9 kHz (4 poles each), ONE static gain, ducked under the voice
  with a smooth envelope (>= 24 dB under the voice while he speaks, ~19 dB under in the gag beats)
- sfx: max 2 accents in the whole reel (coin AFTER «راتبك», boing when the bill lands, after «الفاتورة»), band-limited 150 Hz-9 kHz,
  ~17 dB under the voice. Cue times = the same formulas as ep1.js (shot1 tLand, shot5 tLand).
- final: static gain to -14 LUFS, 4x-oversampled limiter at -2.2 dBFS (gain re-trimmed after it) -> true peak <= -1 dBTP after AAC. Writes BUILD/stems/reel-{voice,music,sfx}.flac (final gain)
  for tools/footage/audio_qa.py."""
import json, os, re, subprocess, sys
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(here + "/../../..")
B, out = sys.argv[1:3]; music = sys.argv[3] if len(sys.argv) > 3 else root + "/assets/music/bouncy-1.mp3"
TL = json.load(open(B + "/timeline.json")); END = TL["END"]; L = {l["id"]: l for l in TL["lines"]}
WE = lambda i, k: L[i]["words"][min(k, len(L[i]["words"]) - 1)]["e"]
COIN, BOING = here + "/sfx/coin.wav", here + "/sfx/boing.wav"
CUES = [(WE("r1", 4) + .02, COIN), (WE("r5", 6) + .04, BOING)]
SR = 48000; N = int(END * SR)
run = lambda c: subprocess.run(c, check=True, capture_output=True, text=True, stdin=subprocess.DEVNULL)
def dec(f, af="anull"):
    c = ["ffmpeg", "-v", "error", "-i", f, "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(c, check=True, capture_output=True, stdin=subprocess.DEVNULL).stdout, np.float32).astype(np.float64)
def wav(x, f):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", f], input=np.ascontiguousarray(x).tobytes(), check=True)
def lufs_of(x):
    t = B + "/_l.wav"; wav(x, t); e = run(["ffmpeg", "-hide_banner", "-nostats", "-i", t, "-af", "ebur128", "-f", "null", "-"]).stderr; os.remove(t)
    return float(re.findall(r"I:\s+(-?\d+\.?\d*) LUFS", e)[-1])
fit = lambda x: np.pad(x, (0, max(0, N - len(x))))[:N]
BP = "highpass=f=150:poles=2,highpass=f=150:poles=2,lowpass=f=9000:poles=2,lowpass=f=9000:poles=2"
# ---- voice
V = fit(dec(B + "/voice.wav", "highpass=f=80:poles=2"))
V *= 10 ** ((-16 - lufs_of(V)) / 20)
W = int(.01 * SR); k = N // W
rms = np.sqrt(np.mean(V[:k * W].reshape(k, W) ** 2, 1) + 1e-12); db = 20 * np.log10(rms)
act = db > -42
for _ in range(12): act = act | np.roll(act, 1) | np.roll(act, -1)  # +-120 ms hold around speech
ga = np.where(act, 1.0, 10 ** (-24 / 20))
def smooth(g, n): ker = np.ones(n) / n; return np.convolve(np.pad(g, (n, n), mode="edge"), ker, "same")[n:-n]
ga = smooth(ga, 6)  # 60 ms ramps: no clicks, no pumping inside words
V *= np.repeat(ga, W)[:N] if k * W >= N else np.pad(np.repeat(ga, W), (0, N - k * W), mode="edge")
# ---- music: one static gain + duck envelope from the voice activity
M = dec(music, f"atrim=0:{END + .5},{BP}")
M = fit(M); fo = np.ones(N); n = int(1.2 * SR); fo[-n:] = np.linspace(1, 0, n); M *= fo
speech = smooth(act.astype(float), 25)  # 250 ms ramps
duck = 10 ** ((-8 * speech) / 20)
M_static = 10 ** ((-16 - 19 - lufs_of(M)) / 20)  # bed sits 19 dB under the voice level, 27 dB under while ducked
M *= M_static * (np.repeat(duck, W)[:N] if k * W >= N else np.pad(np.repeat(duck, W), (0, N - k * W), mode="edge"))
# ---- sfx (2 accents)
SFX = np.zeros(N)
for t, f in CUES:
    x = dec(f, f"atrim=0:1.2,{BP}"); x = x * 10 ** ((-16 - 17 - lufs_of(np.pad(x, (0, SR)))) / 20)
    a = int(t * SR); m = min(len(x), N - a); SFX[a:a + m] += x[:m]
mix = V + M + SFX
g = 10 ** ((-14 - lufs_of(mix)) / 20)
os.makedirs(B + "/stems", exist_ok=True)
for name, x in (("voice", V), ("music", M), ("sfx", SFX)): wav(x * g, f"{B}/stems/reel-{name}.flac")
mid = B + "/mid.wav"; LIM = f"alimiter=limit={10 ** (-2.2 / 20):.4f}:level=false:attack=1:release=50,aresample=192000,alimiter=limit={10 ** (-2.2 / 20):.4f}:level=false:attack=1:release=50,aresample=48000"
def limited(gain):  # static gain -> limiter (run at 4x rate so inter-sample peaks are caught) -> wav; returns (LUFS, true peak)
    wav(mix * gain, B + "/_pre.wav"); run(["ffmpeg", "-y", "-i", B + "/_pre.wav", "-af", LIM, "-c:a", "pcm_f32le", mid])
    e = run(["ffmpeg", "-hide_banner", "-nostats", "-i", mid, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    return float(re.findall(r"I:\s+(-?\d+\.?\d*) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
for _ in range(3):  # the limiter shaves a little loudness: correct the static gain and re-run
    I, P = limited(g)
    if abs(I + 14) < .15: break
    g *= 10 ** ((-14 - I) / 20)
os.remove(B + "/_pre.wav")
silent = B + "/silent.mp4"; run(["ffmpeg", "-y", "-framerate", "30", "-i", B + "/frames/f%05d.jpg", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "slow", "-r", "30", silent])
run(["ffmpeg", "-y", "-i", silent, "-i", mid, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-ar", "48000", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-t", f"{END}", out])
e = run(["ffmpeg", "-hide_banner", "-nostats", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
print("mixed", out, "cues", [(round(t, 2), os.path.basename(f)) for t, f in CUES], "LUFS", re.findall(r"I:\s+(-?\d+\.?\d*) LUFS", e)[-1], "TP", re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
