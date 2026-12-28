# Real-footage reel pipeline (tools/footage)

Faceless business-story format: real stock video cut every ~1.5-2.3 s, one narrator (ElevenLabs via tools/tts.py),
word-by-word captions and number cards drawn by headless Chromium, a clean voice, at most 2 sound accents, an optional clean music bed, -14 LUFS.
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
   - Number cards sit in the top third (y 150-640) so they never cover the main subject; captions y 1180-1420.
   - Audio: see AUDIO RULES below. Stems (voice / music / sfx WAV, plus audio.json) go to WORKDIR/stems.
4. **QA**: `tools/footage/qa.sh OUT.mp4 contact.jpg STEMS_PREFIX` (STEMS_PREFIX-voice.flac / -music.flac / -sfx.flac; runs audio_qa.py) (12-frame sheet plus contact_start.jpg with 0/0.5/1 s, blackdetect, LUFS, size)
   and `python3 tools/footage/stt.py OUT.mp4 SPEC.json` (ElevenLabs Scribe vs script). Fix misheard words with tashkeel and rebuild.
   Look at the sheets yourself: faces covered? logos? the same shot too often?

## Rules
Only free-licensed stock (Pixabay / Mixkit / Pexels / Wikimedia CC0 or CC-BY). Never TV/film clips, brand ads, or a logo as the main shot.
Write every clip's URL and licence into the reel's credits.md. Use the brand palette only.

## AUDIO RULES (owner 28 Dec: "both have a NOISE in the background". Zero noise.)
The old build put assets/sfx/whoosh.mp3 on every cut (20+ times in 30 s = constant hiss) over a bed with heavy low rumble. Never again:
1. **No sfx on cuts.** At most 2 deliberate accents per reel, set in the spec: `"accents": {"pop": "phrase of the big number", "riser": "phrase of the twist"}`
   (pop 0.45 s on the number, riser 0.9 s ending on the twist), each high-passed 150 Hz / low-passed 9 kHz and 20 dB under the voice.
2. **Music only if clean.** `"music_track"` (curious-1 or neutral-1 measured cleanest: < 100 Hz about 31-28 dB under the bed, > 9 kHz 58-68 dB under).
   High-pass 150 Hz and low-pass 9 kHz (4-pole), static gain (never dynamic loudnorm: it lifts the noise floor), sidechain duck so it is
   >= 24 dB under the voice while speaking, 0.3 s fade in/out. build.py drops the music by itself if the filtered bed still has rumble or hiss
   (either band less than 30 dB under the bed). `"no_music": true` forces a voice-only mix. If in doubt, no music.
3. **Voice chain:** high-pass 70 Hz, de-ess only if > 5 kHz energy is within 14 dB of the voice, static gain to -14 LUFS, no added noise.
   Final mix -14 LUFS integrated, true peak <= -1 dBTP (limiter, then measured).
4. **Audio QA (audio_qa.py, via qa.sh) must PASS before a reel ships:** (a) every voice pause > 0.25 s: mix < -50 dBFS RMS unless the
   music bed is deliberately audible (then the mix must be the music alone, within 1 dB), noise floor < -60 dBFS; (b) sfx events <= 2;
   (c) mix energy below 100 Hz >= 10 dB under the voice; (d) mix energy above 9 kHz >= 12 dB under the mix; (e) -14 LUFS, TP <= -1 dBTP.
   Keep the stems so anyone can repeat the check.
