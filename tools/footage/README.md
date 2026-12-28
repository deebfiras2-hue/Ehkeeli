# Real-footage reel pipeline (tools/footage)

Faceless business-story format: real stock video cut every ~1.5-2.3 s, one narrator (ElevenLabs via tools/tts.py),
word-by-word captions and number cards drawn by headless Chromium, whoosh on every cut, music bed, -14 LUFS.
First used for preview/realfootage-test (28 Dec 2026).

## Steps
1. **Footage**: `python3 tools/footage/fetch.py WORKDIR/footage NAME "search words" --n 3 [--skip K] [--min-dur 4]`
   Pixabay API (env `PIXABAY_API_KEY`, never printed). It skips animations, graphics, 3D and green-screen clips by tag,
   and writes `sources.json` (page, file URL, licence) for credits.md. Pixabay Content License: commercial use OK,
   no attribution required. Look at a thumbnail sheet before you pick clips: many hits are off-topic.
   Pexels pages are blocked (403) from the cloud; Mixkit pages rate-limit (429).
2. **Spec** (JSON; see examples-ex1-popcorn.json, examples-ex2-ikea.json): voice text, hook line, shots keyed to a spoken
   phrase (`at`) with clip list `[file, start_s, x_focus]`, and number cards (`at` / `until` phrases).
   Phrases must match the voice text exactly (tashkeel included).
3. **Build**: `python3 tools/footage/build.py SPEC.json FOOTAGE_DIR WORKDIR OUT.mp4 [--reuse-voice]`
   - TTS with config/voice.json settings, unchanged. Silences > 0.3 s are cut (no tempo change) and the alignment is remapped.
   - Cuts land on phrases. A shot longer than 2.3 s is auto-split across its clips. 1080x1920 cover-crop at 30 fps, no bars.
   - overlay.js: Chromium transparent frames (Baloo Bhaijaan 2 800, Ink #1B1A2E boxes, Marker #FFD23F active word),
     captions at y 1180-1420, number cards y 480-1120, hook y 820 (0 s to the `until` phrase), @ehkeeli.business tag top-left.
     It runs tools/overlap_check.js every 3rd frame and fails the build on any overlap.
   - Audio: voice loudnorm -14, whoosh (assets/sfx/whoosh.mp3; synthesised from noise only if missing) -16 dB on every cut, tools/add_music.py
     bed (~20 dB under in speech), then the whole mix is gained to -14 LUFS with a limiter.
4. **QA**: `tools/footage/qa.sh OUT.mp4 contact.jpg` (12-frame sheet plus contact_start.jpg with 0/0.5/1 s, blackdetect, LUFS, size)
   and `python3 tools/footage/stt.py OUT.mp4 SPEC.json` (ElevenLabs Scribe vs script). Fix misheard words with tashkeel and rebuild.
   Look at the sheets yourself: faces covered? logos? the same shot too often?

## Rules
Only free-licensed stock (Pixabay / Mixkit / Pexels / Wikimedia CC0 or CC-BY). Never TV/film clips, brand ads, or a logo as the main shot.
Write every clip's URL and licence into the reel's credits.md. Use the brand palette only.
