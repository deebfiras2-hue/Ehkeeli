# «بهالمدينة…» — our business take on the "In this town…" trend (three.js, headless Chromium)

Original blocky low-poly town and cast, built from code only (no model files, no Roblox assets/UI/logo).
Approach as in the viral code tutorials: three.js scene, a deterministic `setT(t)` (same t → same frame), every frame
screenshotted in headless Chromium with SwiftShader; one shot per rule, timed from the narrator's word timestamps.

## Files
- `kit.js` — brand colours, easing (incl. `spring`), rounded boxes, painted signs (canvas text = browser Arabic shaping), blocky `Dude`
  (painted faces: smile/happy/wow/shock/sad/sly/sleep/blink/bliss), props (coin, wedge, cash, palm, lamp, car).
  v2: `Dude` has elbows, wrists and knees; `pose(p, h1, h2)` gets the actor's pose 1 and 2 frames earlier and adds automatic
  squash & stretch (vertical speed / impact), lean into horizontal moves, head + hat lag, elbow drag and wrist follow-through, forearm waves.
  Every painted text (`fillTextQA`) records its glyph box; `plane()` registers it in `SIGNS`; `signBoxes(scene, cam, W, H)` projects
  each one to the screen (frustum, facing, occlusion rays) for the overlap check.
- `post.js` — the look: own SSAO (half-res normal+depth prepass, bilateral blur), soft UnrealBloom (threshold .96), ACES, warm brand grade
  (shadows toward ink #1B1A2E, highlights toward paper), vignette.
- `town.js` — the set: bank, phone shop, shawarma shop, coffee kiosk, souq stalls, Levantine flat-roof houses with water tanks,
  park + bench, palms, clouds, day→sunset sky (`T.sky`). Actors stand at z≈-3.5 in front of the shops, road z -2..4, park z 7..14.
- `ep1.js` — episode 1 (money rules): cast, props, 7 shots, DOM text layer (title, number chips, captions, small notes).
- `ep1.lines.json` — narrator lines (voice text; numbers as words).
- `prep.py` — joins the takes to `voice.wav` (no tempo/pitch change; pauses > 0.3 s inside a line cut to 0.25 s), scene lengths, `timeline.json`.
- `render.js` — bundles the episode (esbuild), renders frames, runs `tools/overlap_check.js` every 3rd frame (DOM text AND painted
  3D sign text) → `overlap.json`, exits 2 on any failure. `--times a,b --debug` writes stills with every checked box outlined.
- `mix.py` — voice (static gain, slow expander in pauses), music bed band-limited 150 Hz–9 kHz with one static gain + duck,
  max 2 sfx (band-limited, ~17 dB under), -14 LUFS / ≤ -1 dBTP, stems for `tools/footage/audio_qa.py`, mux → mp4.
- `qa.py` — contact sheet of every second, cover, first frames, black/freeze, Scribe STT of the final mix with a word diff,
  audio QA and overlap summary → `qa.json`.
- `test/v1_13s.js` + `tools/test_overlap_3d.js THREE_DIR` — regression test: the v1 13 s bug (chip on the «موبايلات» sign,
  «1,140$» cut by the frame edge) must be caught, a fixed layout must pass.
- `sfx/coin.wav`, `sfx/boing.wav` — synthesised in ffmpeg (own sounds, no meme audio).

## Make an episode
```
S=scratch; mkdir -p $S/three && (cd $S/three && npm i three esbuild)
python3 tools/series/v9/voices.py tools/series/town/epN.lines.json $S/vo     # who:"marzouq" = Fadi (eleven_v4, config/voice.json), Scribe check per take
python3 tools/series/town/prep.py tools/series/town/epN.lines.json $S/vo $S/b
node tools/series/town/render.js $S/b $S/three --ep epN.js --times 0,0.5,1,4   # stills + overlap check first
node tools/series/town/render.js $S/b $S/three --ep epN.js --workers 3          # ~0.55 s/frame on 4 cores (≈9 min for 34 s)
python3 tools/series/town/mix.py $S/b OUT.mp4
python3 tools/series/town/qa.py OUT.mp4 tools/series/town/epN.lines.json OUTDIR $S/b
node tools/test_overlap_3d.js $S/three
```
A new episode = copy `ep1.js` to `epN.js` and write new `shotN(t)` functions; keep the town and the cast in `kit.js`/`town.js`
so every episode is the same town. Rules: frame 0 = wide daylight town + title, already craning; the title shows only on the open and on the loop shot (every
caption line starts with «بهالمدينة…» anyway); new camera move on every rule; numbers in chips (top zone, y 340-640) beside the
captions (y 1190-1330), never on them; shop signs either fully in frame (above the chips) or fully out (the bank and phone-shop signs
sit high on the façades for that); last shot ends on the frame-0 crane so the reel loops. Lesson from v1: a check that only sees DOM
text is blind to text painted in 3D — keep every painted word going through `fillTextQA`/`plane()`.
