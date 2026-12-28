#!/usr/bin/env python3
"""usage: mix.py BUILD_DIR OUT.mp4 [music.mp3]
Cues come from timeline.json word times (same formulas as ep1.js). voice.wav untouched in time (no tempo/pitch; gain only) at -16 LUFS,
cartoon sfx (pop, boing, coin, whoosh) ~12 dB under, bouncy music bed ~20 dB under, final -14 LUFS / -1.5 dBTP."""
import json, os, re, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(here + "/../../..")
B, out = sys.argv[1:3]; music = sys.argv[3] if len(sys.argv) > 3 else root + "/assets/music/upbeat-1.mp3"
TL = json.load(open(B + "/timeline.json")); END = TL["END"]; L = {l["id"]: l for l in TL["lines"]}
W = lambda i, k: L[i]["words"][min(k, len(L[i]["words"]) - 1)]["s"]
A = root + "/assets/sfx/"; POP, WH, SNAP, RISE, COIN, BOING = A + "pop.mp3", A + "whoosh-fast.mp3", A + "snap.mp3", A + "riser-short.mp3", here + "/sfx/coin.wav", here + "/sfx/boing.wav"
C = [(l["scene_s"] - .05, WH, -4) for l in TL["lines"][1:]]
tp = W("r1", 3); ts = W("r1", 5); C += [(tp + .55, COIN, -7), (ts, SNAP, -2)] + [(ts + .1 + i * .18, POP, -1) for i in range(3)]
C += [(W("r2", 5), POP, 0)] + [(W("r2", 6) + .1 + i * .35, SNAP, -4) for i in range(3)]
C += [(W("r3", 5) - .1, BOING, -2), (W("r3", 6) + .05, COIN, -2)]
C += [(W("r4", 3), RISE, -3), (W("r4", 4), POP, 0)]
C += [(W("r5", 5) + .2, BOING, 0)]
C += [(W("r6", 2) + .2 + i * .32, COIN, -8) for i in range(5)]
C += [(L["r7"]["e"] + .1, POP, -2)]
run = lambda c: subprocess.run(c, check=True, capture_output=True, text=True, stdin=subprocess.DEVNULL)
import numpy as np
VOICE_I, MUS_I, SFX_I = -16, -36, -28  # music 20 dB under the voice, sfx ~12 dB under
SR = 48000
def dec(f, af=""):  # decode one file to float32 stereo (one ffmpeg call per file: a single multi-input graph stalled)
    c = ["ffmpeg", "-v", "error", "-i", f] + (["-af", af] if af else []) + ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(c, check=True, capture_output=True, stdin=subprocess.DEVNULL).stdout, np.float32).reshape(-1, 2)
N = int(END * SR); mixb = np.zeros((N, 2), np.float32)
def add(x, t, g=1.0): a = int(max(t, 0) * SR); n = min(len(x), N - a); mixb[a:a + n] += x[:n] * g
add(dec(B + "/voice.wav", f"loudnorm=I={VOICE_I}:TP=-2:LRA=11"), 0)
m = dec(music, f"atrim=0:{END},loudnorm=I={MUS_I}:TP=-2:LRA=11"); fo = np.ones(len(m), np.float32); k = int(1.2 * SR); fo[-k:] = np.linspace(1, 0, k); add(m * fo[:, None], 0)
cache = {}
for t, f, db in C:
    if f not in cache: cache[f] = dec(f, f"atrim=0:2,apad=pad_dur=3,loudnorm=I=-16:TP=-2:LRA=7,atrim=0:2")
    add(cache[f], t, 10 ** ((SFX_I + 16 + db) / 20))
pk = np.abs(mixb).max(); mixb *= min(1, .9 / pk) if pk > .9 else 1
mid = B + "/mid.wav"
p = subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", mid], input=mixb.tobytes(), check=True)
def lufs(f):
    e = run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    return float(re.findall(r"I:\s+(-?\d+\.?\d*) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?\d+\.?\d*) dBFS", e)[-1])
I, P = lufs(mid); g = -14 - I
silent = B + "/silent.mp4"; run(["ffmpeg", "-y", "-framerate", "30", "-i", B + "/frames/f%05d.jpg", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-r", "30", silent])
run(["ffmpeg", "-y", "-i", silent, "-i", mid, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", f"volume={g:.2f}dB,alimiter=limit={10**(-1.5/20):.3f}:level=false", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", f"{END}", out])
print("mixed", out, "cues", len(C), "final LUFS/peak", lufs(out))
