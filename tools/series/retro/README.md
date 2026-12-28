# Retro console style (Hebrew handyman series)

Blender (`bpy`) scenes with low-poly people, photo faces and pixelated clothes.

- People: MakeHuman system assets, CC0. Download `makehuman_system_assets_cc0.zip` from files.makehumancommunity.org and point `MH` to it (see `human.py`).
- `cast.py` Zion, Dor, Ruti. `flat.py` the kitchen, tools and breaking parts. `lines.py` shots, lines, timing. `ep1.py` acting and camera.
- Order: `sound.py BUILD VOICES FX` -> `node maketex.js FONTS BUILD/o BUILD/subs.json` -> `ep1.py BUILD --w 720 --spp 3 --range 0-1661` (skips finished frames; run two halves with `--range 0-1661 --step 2` and `1-1661 --step 2`) -> `compose.py BUILD out.mp4`.
