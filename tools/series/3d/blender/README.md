# «قهوة مرزوق» in 3D (Blender as a Python module)
Setup: `python3 -m venv V && V/bin/pip install bpy numpy pillow` (Python 3.13, bpy 5.3). No GPU needed.

BUILD needs `timeline.json`, `voice.wav`, `cues.json` (made by `tools/series/v9/prep.py`; episode 1 keeps copies in `preview/marzouq-ep1-v9/src`).
1. Stills: `V/bin/python ep1.py BUILD --times 0.5,14.8 --w 432` → `BUILD/qa`.
2. Motion test (8 min): `--w 234 --spp 3 --range 0-1343 --step 3`. Look at contact sheets before the full render.
3. Text layer: `V/bin/python ep1.py BUILD --meta` then `node overlay.js BUILD` (overlap check must say PASS).
4. Full render: `--spp 5 --range 0-1343 --step 2`, then `--range 1-1343 --step 2`. About 8 s a frame on 4 cores, 3 h for 45 s. Finished frames are skipped, so it can be restarted.
5. `python3 compose.py BUILD OUT.mp4` (picture + text + v9 sound mix), `node cover.js FRAME OUT "word" "rest" "series"`.

Files: `kit.py` helpers, `cast.py` the characters, `sets.py` rooms and props, `ep1.py` the episode. A new episode = a new `epN.py`; never restyle the cast in it.
