#!/usr/bin/env python3
"""usage: compose.py BUILD OUT.mp4 : 3D frames (BUILD/r) + text layer (BUILD/o) -> 1080x1920 frames (BUILD/frames), then the v9 mix (voice, sounds, music unchanged)."""
import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..')); B, out = sys.argv[1:3]; os.makedirs(B + '/frames', exist_ok=True); n = len(os.listdir(B + '/o')); miss = [f for f in range(n) if not os.path.exists(f'{B}/r/f{f:05d}.jpg')]
if miss: sys.exit(f'missing 3D frames: {len(miss)} e.g. {miss[:5]}')
def part(q):
    a, m = q; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-start_number', str(a), '-i', B + '/r/f%05d.jpg', '-framerate', '30', '-start_number', str(a), '-i', B + '/o/f%05d.png', '-filter_complex', '[0]scale=1080:1920:flags=lanczos,unsharp=5:5:.45:5:5:0,eq=saturation=1.06:contrast=1.03[v];[v][1]overlay=format=rgb', '-frames:v', str(m), '-start_number', str(a), '-q:v', '2', B + '/frames/f%05d.jpg'], check=True)
s = -(-n // 4); list(ThreadPoolExecutor(4).map(part, [(i, min(s, n - i)) for i in range(0, n, s)])); subprocess.run([sys.executable, root + '/tools/series/v9/mix.py', B, out], check=True)
