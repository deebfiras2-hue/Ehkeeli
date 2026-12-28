"""compose.py BUILD OUT.mp4 : frames + subtitles + card + BUILD/mix.wav. BUILD/o holds the PNGs from maketex.js"""
import sys, subprocess, os; from PIL import Image; from concurrent.futures import ThreadPoolExecutor; from lines import *
B, O = sys.argv[1:3]; N = round(END * 30); os.makedirs(B + '/c', exist_ok=True); sub = {l[0]: Image.open(f'{B}/o/sub_{l[0]}.png').convert('RGBA') for l in LINES}; card = Image.open(B + '/o/card.png').convert('RGB'); c0, c1 = dict(SHOTS)['card'], dict(SHOTS)['later']
def one(f):
    T = f / 30
    if c0 <= T < c1: im = card.copy()
    else:
        p = f'{B}/r/f{f:05d}.jpg'
        while not os.path.exists(p): f -= 1; p = f'{B}/r/f{f:05d}.jpg'
        im = Image.open(p).convert('RGB').resize((1080, 1920), Image.LANCZOS)
        for l in LINES:
            a, b = SP[l[0]]; nx = min([SP[m[0]][0] for m in LINES if SP[m[0]][0] > a], default=1e9); cut = min([t for _, t in SHOTS if t > b] + [END])
            if a - .08 <= T < min(b + .45, nx - .1, cut): im.paste(sub[l[0]], (0, 1500 if l[0] == 'd2' else 1290), sub[l[0]])
    im.save(f'{B}/c/f{round(T * 30):05d}.jpg', quality=94)
with ThreadPoolExecutor(4) as e: list(e.map(one, range(N)))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', B + '/c/f%05d.jpg', '-i', B + '/mix.wav', '-frames:v', str(N), '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(END), '-movflags', '+faststart', O], check=True)
