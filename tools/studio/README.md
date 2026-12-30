# Studio kit: the approved reel style (owner, 28 Dec 2026)
One JSON spec makes one finished reel: one-take voice, real footage + real 3D + 2D boards, word-by-word captions, yellow marker wipes, sound, logo ending, cover and checks.
Approved models to match: posts/2026-12-29/REEL2 (McDonald's story), posts/2026-12-30/REEL2 (Cash Flow, 2D). A complete working spec: `examples/loan-or-partner.json`. Copy its shape.

## FLOW STYLE: THE STYLE OF EVERY REEL (approved by the owner, 30 Dec 2026)
`"style":"flow"` in the spec. Bright page, one small designed scene per spoken phrase (1-3 s), every spoken word appears as it is said (these words ARE the captions), black-and-white cut-out people and objects on colour blocks, and one camera gliding over a long page. Working example: `examples/kodak-cannibalization.json` + its pictures in `examples/kodak-cut/`. Copy its shape. The older scene types below (footage, stage, board, reveal) are only for `style` left out: do not use them for new reels.
**Steps:** 1) script + `--voice-only` as below. 2) cut-outs: `pip install "rembg[cpu]" pillow`, then `cutout.py find` / `make` (usage in its first lines); 5-8 pictures per reel, saved in `WORK/cut/`. LOOK: whole head, no leftover background, no brand logo, modest clothes. 3) spec, `--stills` with one time per scene, LOOK, fix. 4) full render, LOOK at contact.jpg.
**Scene:** `{from, move, bg, els:[...]}`; `move` = how the camera gets there: down, up, left, right, zoom, cut (vary them; cut or zoom for the surprise). `bg` paper (most), yellow, ink. 14-18 scenes per reel, a yellow or ink one every 3-4 scenes. `coverAt` = the second used as cover picture (all words of that scene visible, never the answer).
**Elements** (canvas 1080x1920; x = centre; words count from 0; any element may have `at` and `until`):
- `words {s, rows:[[0,1],[2]], key:[2], y, size, big, color}`: the words of sentence s in rows; `key` = 1-2 big words on a marker block (yellow; `color` green or red). EVERY word of every sentence must be shown once. `strike:[..]`, `strikeAt`.
- `cut {img, x, y (BOTTOM edge), w, ratio (height/width of the picture), shape:{kind:rect|circle, w, h, c}, fade:8, rot, flip, color}`; `fade` hides a cut-off waist.
- `pill {t, x, y, c, size, rot}` label; `big {t, y, size, at, c, rot, out}` one giant word; `ring {x, y, from, to, at, dur, label, raw}` running number (`raw:1` for years); `grid {img, cols, rows, w, y, at, dur}` many copies; `fly {img, at, n}` things flying past; `shop {x, y, img}` a shop builds itself; `chomp {img, food, y, at, dur, n}` the new thing eats the old ones; `swap {y, at, old, neu, oldImg, neuImg}` one bar grows, one shrinks; `card {clip, x, y, w, h}` a framed film clip; `ribbon {y, c, flip}`; `deco {items:[{k:"dots"|"ring"|"$"|"?"|"+", x, y, s, c, r}]}` pale things at the edges, in every scene.
**Rules:** words y 250-560, pictures y 600-1560; nothing on a face; no picture behind words. Every scene has something that moves with the meaning (counts, eats, grows, breaks), not only text; pure text scenes at most 3. No two neighbouring scenes with the same layout. Brand names as plain text only, never a logo.
**Sound:** designed: every sound belongs to something seen, none on a scene change. Spec key "sounds":[{"at":"s1.5","f":"shutter","db":0}], "music":"bed-warm". Rules and the sound list: data/lessons.md, SOUND DESIGN. `--mix-only` renews the sound on an already rendered picture.

## Use
1. `bash tools/studio/setup.sh` (once per run). If it prints an `export REMOTION_BROWSER=...` line, run that line.
2. Footage: `python3 tools/footage/fetch.py WORK/footage NAME "search words" --n 3`. Look at a frame of every clip first: it must show exactly what the words say, no logos, no readable foreign text, no wrong country cues.
3. Write `WORK/spec.json` (clips sit in `WORK/footage/`).
4. `python3 tools/studio/build.py WORK/spec.json WORK/out --voice-only` records 3 takes and prints a score against the script. All under 0.9: respell the misheard word in `say` (tashkeel), delete `WORK/out/voice`, record once more. Maximum 2 rounds.
5. `python3 tools/studio/build.py WORK/spec.json WORK/out --stills 0.5,3,6,...` (one time inside every scene, near its end) makes `reel-cover.jpg` and `stills.jpg` in about a minute. LOOK at both, fix, repeat.
6. `python3 tools/studio/build.py WORK/spec.json WORK/out` makes `reel.mp4`, `reel-cover.jpg`, `contact.jpg`, `qa.json`. `"pass": true` is required. LOOK at contact.jpg and compare `final.stt.txt` with the script.
Run long renders in the background and wait for them; never kill and restart a render that is still progressing.

## Spec
- `sentences`: list of `{say, show?, gap?}`. `say` is spoken (emotion tags like [curious] [surprised] [mischievously] [confident] [friendly], tashkeel on hard words, numbers as words). `show` is the caption (correct spelling, SAME number of words). `gap` = seconds of pause before it (default 0.28; 0.4 before a turn). The last sentence is always `[friendly] تابعنا للمزيد من مفاهيم عالم الأعمال.`: the logo ending is added by itself.
- `voice` fadi (default) or ghaida; `music` [before the reveal, after]; `legal` list of small lines on the ending; `take` to force b1/b2/b3.
- **Cue** (used in from/at/until/valueAt/out/revealAt): `s4` = when sentence 4 starts, `s4.2` = its word number 2 (counting from 0), `s4.end`, plus an offset: `s4.2-0.1`. Every visual appears WITH its word.
- `cover` = one scene without `from` (shown complete). `scenes`: the first has no `from`. Common fields: `from`, `lines`, `y` (top of the text, default 258), `note` (small line), `cut: true` (hard cut with a small punch-in), `trans` (`wipe` / `up` / `side`; without it they rotate by themselves).
- `lines`: `{t, style, at, until, size, color}`; style xl / l / m / s, `mark` (THE key word: slams in, stretches with kashida, underlined on stages, yellow box on footage; one per scene, 1-3 words), `strike` (gets crossed out), `en`. `*word*` inside a line puts the marker on that word. Maximum 3 lines on screen. Lines shrink to fit; if one gets tiny, shorten it.
- Scene types
  - `footage`: `clip`, `start`, `focus` (0 left .. 1 right), `zoom` [from,to], `blur`, `gray`, `old`.
  - `stage` (3D): `items`. Floor is y 0, x runs -2.6..2.6, colours yellow brown green red white blue ink gold grey.
    - `{kind:"bar", x, h (0.8-4.6; use heights in true proportion), w, color, label, value, unit, at, valueAt, top (a prop), revealAt}`: with `revealAt` the bar carries a «؟» box until then.
    - `{kind:"prop", name, x, y, scale, color, at, until, spin, float, label}`; names: question house shop person coin coins burger box phone cup truck bag paper milk shirt.
    - `{kind:"coins", x, n, at, dur, label}` coins drop one by one. `{kind:"pie", y, r, at, parts:[{f, color, label, at, out}]}` with fractions adding to 1; `out` pulls that slice away.
  - `board` (2D): `bg` ink / yellow / paper, `rows` `{at, l, v, color, total}` for sums and comparisons, or `cards` (in any scene) `{at, t, good, bad}`.
  - `reveal`: full yellow, `word`, `sub`, `at`. The music stops just before it. Once per reel, for the hidden name or term, about the middle.

## Motion (owner, 30 Dec 2026: "same content, just the motions and editing better, with a narrator still")
Automatic for every spec, nothing to switch on (src/fx.jsx): blur-to-sharp key words, kashida and underline, moving 3D camera, whip transitions with motion blur, shake, flash, dust, grid, glow, grain, riser and near silence before the reveal. Do not turn it off and do not change voice, captions, length or content because of it.
A `stage` never shows text alone: at least one prop or bar appears within 0.5 s of the scene start.
Best use: a small `m`/`l` line, then ONE `mark` word below it; a `valueAt` on every bar; one `reveal` per reel. Stills taken within 0.3 s of a scene change or a new word look blurred: that is the motion, so check stills later in the scene.
The render is slower than before because of the blur: run it in the background.

## What makes it good
- 30-55 s. A new picture every 2-4 s. Mix real footage and 3D/boards: never two boards in a row, never all footage.
- Text between y 250 and y 1500. No text over a face or over the object being talked about. With a face in the shot, put the scene's text under it (`"y": 1010`, smaller sizes) and check a still taken AFTER the last line has appeared.
- Numbers on screen, in the voice and in the caption must be identical. Do the sums twice.
