# «بهالمدينة…» — our business take on the "In this town…" trend (three.js, headless Chromium)

Original blocky low-poly town and cast, built from code only (no model files, no Roblox assets/UI/logo).
Approach as in the viral code tutorials: three.js scene, a deterministic `setT(t)` (same t → same frame), every frame
screenshotted in headless Chromium with SwiftShader; one shot per rule, timed from the narrator's word timestamps.

## Files
- `kit.js` — brand colours, easing, rounded boxes, painted signs (canvas text = browser Arabic shaping), blocky `Dude`
  (painted faces: smile/happy/wow/shock/sad/sly/sleep/blink; pose: walk, jump, arms, lie, squash), props (coin, wedge, cash, palm, lamp, car).
- `town.js` — the set: bank, phone shop, shawarma shop, coffee kiosk, souq stalls, Levantine flat-roof houses with water tanks,
  park + bench, palms, clouds, day→sunset sky (`T.sky`). Actors stand at z≈-3.5 in front of the shops, road z -2..4, park z 7..14.
- `ep1.js` — episode 1 (money rules): cast, props, 7 shots, DOM text layer (title, number chips, captions, small notes).
- `ep1.lines.json` — narrator lines (voice text; numbers as words).
- `prep.py` — joins the takes to `voice.wav` (no tempo/pitch change; pauses > 0.3 s inside a line cut to 0.25 s), scene lengths, `timeline.json`.
- `render.js` — bundles the episode (esbuild), renders frames, runs `tools/overlap_check.js` every Nth frame → `overlap.json`.
- `mix.py` — sfx cues from word times, music bed (`assets/music/bouncy-1.mp3`), -14 LUFS, mux → mp4.
- `sfx/coin.wav`, `sfx/boing.wav` — synthesised in ffmpeg (own sounds, no meme audio).

## Make an episode
```
S=scratch; mkdir -p $S/three && (cd $S/three && npm i three esbuild)
python3 tools/series/v9/voices.py tools/series/town/epN.lines.json $S/vo     # who:"marzouq" = Fadi (eleven_v4, config/voice.json), Scribe check per take
python3 tools/series/town/prep.py tools/series/town/epN.lines.json $S/vo $S/b
node tools/series/town/render.js $S/b $S/three --ep epN.js --times 0,0.5,1,4   # stills + overlap check first
node tools/series/town/render.js $S/b $S/three --ep epN.js --workers 3          # ~0.55 s/frame on 4 cores (≈9 min for 34 s)
python3 tools/series/town/mix.py $S/b OUT.mp4
```
A new episode = copy `ep1.js` to `epN.js` and write new `shotN(t)` functions; keep the town and the cast in `kit.js`/`town.js`
so every episode is the same town. Rules: frame 0 = wide daylight town + title; new camera move on every rule; numbers in chips
(top zone, y 340-560) beside the captions (y 1190-1330), never on them; last shot ends on the frame-0 camera so the reel loops.
