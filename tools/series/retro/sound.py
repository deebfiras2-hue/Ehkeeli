"""sound.py BUILD VOICEDIR FXDIR -> BUILD/env.json (lips) and BUILD/mix.wav"""
import sys, json, subprocess, numpy as np; from lines import *
B, V, F = sys.argv[1:4]; SR = 44100; N = int(END * SR); rd = lambda p, af='anull': np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, 'f4').astype(float)
vo = np.zeros(N); env = {k: np.zeros(int(END * 30) + 2) for k in 'zdrp'}
for i, w, tk, t, a, b, _ in LINES:
    x = rd(f'{V}/{i}.{tk}.mp3', 'highpass=f=380,lowpass=f=3100,volume=1.1' if w == 'p' else 'highpass=f=70'); s = x[int(a * SR):int(b * SR)]; x = x * (.1 / np.sqrt((s ** 2).mean())); s0 = int(t * SR); n = min(len(x), N - s0); vo[s0:s0 + n] += x[:n]
    r = np.array([np.sqrt((x[int(k / 30 * SR):int((k + 1.6) / 30 * SR)] ** 2).mean()) for k in range(int(len(x) / SR * 30) - 1)]); r = np.clip((r / np.percentile(r, 92) - .08) * 1.1, 0, 1); f0 = round(t * 30)
    for k, q in enumerate(r):
        if f0 + k < len(env[w]) and a - .05 < k / 30 < b + .1: env[w][f0 + k] = q
json.dump({k: [round(float(q), 3) for q in v] for k, v in env.items()}, open(B + '/env.json', 'w'))
fx = np.zeros(N); C = dict(SHOTS)
def put(n, t, g, a=0, b=None, fo=.05, af='anull'):
    x = rd(f'{F}/{n}.mp3', af)[int(a * SR):int(b * SR) if b else None]; x = x / (abs(x).max() + 1e-9) * g; k = min(len(x), int(fo * SR)); x[-k:] *= np.linspace(1, 0, k); s = int(t * SR); m = min(len(x), N - s); fx[s:s + m] += x[:m]
from fxcues import cues; cues(put, C, POP)
mu = np.zeros(N); m = rd(F + '/music.mp3'); m = m / np.sqrt((m ** 2).mean()); 
def mus(a, b, g, src, fi=.05, fo=.4): n = int((b - a) * SR); x = m[int(src * SR):int(src * SR) + n].copy(); n = len(x); k = int(fi * SR); x[:k] *= np.linspace(0, 1, k); k = int(fo * SR); x[-k:] *= np.linspace(1, 0, k); mu[int(a * SR):int(a * SR) + n] += x * g
mus(C['drip'], C['jet'] - .3, .018, 0); mus(C['sledge'] - .1, C['ugly'], .05, 8, fo=.12); mus(C['card'], C['new'] + .2, .016, 20)
d = np.convolve(abs(vo), np.ones(4410) / 4410, 'same'); mu *= 1 - .5 * np.clip(d / .05, 0, 1); room = np.random.default_rng(1).normal(0, 1, N); room = np.convolve(room, np.ones(60) / 60, 'same') * .004
rev = np.zeros(N)
for dl, g in ((.023, .16), (.041, .11), (.067, .07)): k = int(dl * SR); rev[k:] += vo[:-k] * g
y = vo + rev + fx + mu + room; (np.clip(y * .7, -1, 1) * 32767).astype('i2').tofile(B + '/mix.raw'); g = 6.
for _ in range(4):  # gain up to -14 LUFS under a -1.5 dB limiter
    af = f'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=1,volume={g:.2f}dB,alimiter=limit=.84:level=0:attack=3:release=60,aresample=48000'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', B + '/mix.raw', '-af', af, '-ac', '2', B + '/mix.wav'])
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', B + '/mix.wav', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(o.split('I:')[-1].split()[0]); P = o.split('Peak:')[-1].split()[0]; print(round(g, 2), I, P); g += -14 - I
