#!/usr/bin/env python3
"""Audio QA for a reel (owner rule 28 Dec: zero noise).
usage: audio_qa.py REEL.mp4 STEMS_PREFIX   (stems: PREFIX-voice.flac, PREFIX-music.flac, PREFIX-sfx.flac from build.py)
(a) every voice pause > 0.25 s: mix < -50 dBFS RMS, unless the music bed is deliberately audible there (then the mix must be
    the music alone, within 1 dB); constant noise floor (voice+sfx stems in pauses, and the mix when there is no music) < -60 dBFS
(b) sfx events <= 2   (c) mix energy < 100 Hz >= 10 dB under the voice   (d) mix energy > 9 kHz >= 12 dB under the mix
(e) loudness -14 LUFS (+-0.5), true peak <= -1 dBTP. Exit 1 on any FAIL."""
import re, subprocess, sys, math, json
import numpy as np
SR = 48000; W = int(0.02 * SR)
def pcm(f, af="anull"):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                                        capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)
def db(x): return 20 * math.log10(max(1e-9, math.sqrt(np.mean(x * x)) if len(x) else 1e-9))
reel, pre = sys.argv[1:3]
mix, V, M, S = pcm(reel), pcm(pre + "-voice.flac"), pcm(pre + "-music.flac"), pcm(pre + "-sfx.flac")
n = min(map(len, (mix, V, M, S))); mix, V, M, S = mix[:n], V[:n], M[:n], S[:n]
def frames(x): k = len(x) // W; return np.array([db(x[i * W:(i + 1) * W]) for i in range(k)])
fv, fs, fm = frames(V), frames(S), frames(M)
music_on = db(M) > -70
res, fails = {}, []
# pauses = runs of 20 ms frames where the voice stem is under -45 dBFS, longer than 0.25 s
quiet = fv < -45; pauses, i = [], 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if (j - i) * W / SR > 0.25: pauses.append((i, j))
        i = j
    else: i += 1
rows = []
for a, b in pauses:
    seg = slice(a * W, b * W); sfx_here = fs[a:b].max() > -60
    r = {"t": round(a * W / SR, 2), "dur": round((b - a) * W / SR, 2), "mix": round(db(mix[seg]), 1), "music": round(db(M[seg]), 1),
         "voice_sfx_floor": round(float(np.percentile(frames(V[seg] + (0 if sfx_here else S[seg])), 20)), 1), "sfx_accent": bool(sfx_here)}
    ok = r["voice_sfx_floor"] < -60
    if r["mix"] >= -50 and not sfx_here:
        ok = ok and music_on and r["music"] > -70 and abs(r["mix"] - r["music"]) <= 1.0
    r["ok"] = ok; rows.append(r)
res["a_pauses"] = rows
floor = max([r["voice_sfx_floor"] for r in rows], default=-120)
if not music_on: floor = max(floor, max([r["mix"] for r in rows if not r["sfx_accent"]], default=-120))
res["a_noise_floor_dbfs"] = floor
if not all(r["ok"] for r in rows) or floor >= -60: fails.append("a")
# (b) sfx events: separate bursts above -60 dBFS
on = fs > -60
for k in range(len(on)):   # bridge gaps < 0.3 s inside one accent
    if not on[k] and on[max(0, k - 15):k].any() and on[k + 1:k + 16].any(): on[k] = True
ev = int(np.sum(on[1:] & ~on[:-1]) + (1 if len(on) and on[0] else 0))
res["b_sfx_events"] = ev
if ev > 2: fails.append("b")
# (c) low end vs voice
sp = fv > -45
vspeech = db(np.concatenate([V[i * W:(i + 1) * W] for i in np.where(sp)[0]]))
low = db(pcm(reel, "lowpass=f=100:poles=2,lowpass=f=100:poles=2")[:n])
res["c_below100_vs_voice_db"] = round(low - db(V), 1)
if low - db(V) > -10: fails.append("c")
# (d) high end vs mix
hi = db(pcm(reel, "highpass=f=9000:poles=2,highpass=f=9000:poles=2")[:n])
res["d_above9k_vs_mix_db"] = round(hi - db(mix), 1)
if hi - db(mix) > -12: fails.append("d")
# music vs voice while speaking
res["music_under_voice_in_speech_db"] = round(vspeech - db(np.concatenate([M[i * W:(i + 1) * W] for i in np.where(sp)[0]])), 1) if music_on else None
if music_on and res["music_under_voice_in_speech_db"] < 24: fails.append("music<24dB")
# (e) loudness
e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", reel, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); TP = float(re.findall(r"Peak:\s+(-?[\d.inf]+) dBFS", e)[-1])
res["lufs"], res["true_peak_dbtp"] = I, TP
if abs(I + 14) > 0.5 or TP > -1: fails.append("loudness")
res["result"] = "PASS" if not fails else "FAIL " + ",".join(fails)
print(json.dumps(res, indent=1))
sys.exit(1 if fails else 0)
