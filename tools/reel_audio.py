#!/usr/bin/env python3
"""usage: reel_audio.py silent.mp4 voice.mp3 reel.html OUT.mp4 [--mood upbeat]
voice loudnorm -14 LUFS, sfx 'pop' at every pop cue (~12 dB under voice), muxed; then music bed via add_music.py."""
import re, subprocess, sys, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
silent, voice, html, out = sys.argv[1:5]
mood = sys.argv[6] if len(sys.argv) > 6 and sys.argv[5] == "--mood" else "upbeat"
times = sorted({float(x) for x in re.findall(r'data-k="pop"\s+data-at="([\d.]+)"', open(html).read())})
times = [t for i, t in enumerate(times) if i == 0 or t - times[i-1] > 0.35]
sfx = f"{root}/assets/sfx/pop.mp3"
inputs = ["-i", silent, "-i", voice] + sum([["-i", sfx] for _ in times], [])
fc = "[1:a]loudnorm=I=-14:TP=-1.5:LRA=9,aformat=sample_rates=48000:channel_layouts=stereo[v];"
lab = ["[v]"]
for i, t in enumerate(times):
    ms = int(t * 1000)
    fc += f"[{i+2}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=-12dB,adelay={ms}|{ms}[s{i}];"
    lab.append(f"[s{i}]")
fc += "".join(lab) + f"amix=inputs={len(lab)}:normalize=0:duration=longest,alimiter=limit=0.95[a]"
mid = out + ".mid.mp4"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + inputs + ["-filter_complex", fc, "-map", "0:v", "-map", "[a]",
    "-c:v", "copy", "-c:a", "aac", "-ar", "48000", "-b:a", "192k", "-shortest", mid], check=True)
subprocess.run([sys.executable, f"{root}/tools/add_music.py", mid, out, "--mood", mood, "--seed", "7"], check=True)
os.remove(mid)
