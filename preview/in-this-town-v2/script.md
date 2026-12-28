# «بهالمدينة…» v2 — In this town trend (PREVIEW ONLY, not queued, not posted)

1080x1920, 30 fps, 33.7 s. Same script as v1. Narrator: Fadi (config/voice.json `fadi`, eleven_v4, settings unchanged, no speed or pitch change).
The only text change is spelling marks on one word so the TTS says it clearly: «راتْبَك» (sukun and fatha; the captions show «راتبك»).
Original blocky three.js town and cast (code in `tools/series/town/`), no game assets, no meme audio.

## Final script (voice text; every line opens with «بهالمدينة…» in the captions)
| # | time | line | gag on screen (v2) |
|---|------|------|--------------------|
| 1 | 0.0–5.9 | بهالمدينة، أوّل ما تقبض راتبك، بتقسمه قبل ما تصرف ولا قرش. | frame 0: wide sunny street, already craning up, title «بهالمدينة…». Hard cut on the first word to the bank («البنك» sign in frame). A giant coin falls during «راتبك» and lands in Sami's hands right AFTER the word (coin sound there). His knees give, he winds up and tosses it on the slicer. It splits into a 50/30/20 pie that tips up to face us. Chips **50 / 30 / 20**. |
| 2 | 5.9–10.0 | بهالمدينة، ما حدا بيقول عن الإيراد إنّه ربح. | shawarma shop: the owner jumps behind a pile of cash. Chip **الإيراد** (green). Three takers walk in from both sides and each grabs a stack, and a big red chip pops for each one in reading order: **إيجار · بضاعة · فواتير**. One brick is left, the owner is sad, and the green chip turns into **الربح** (yellow). |
| 3 | 10.0–15.5 | بهالمدينة، اللي بيشتري بالتقسيط، بيحسب المجموع، مش القسط. | strictly in sequence: (1) push-in on an A-frame board **«95$ بالشهر»**; (2) on «المجموع» the board flips round and its back is a calculator **1,140$**, chip **95$ × 12 = 1,140$**; (3) on «القسط» the camera pulls back, a **كاش 1,000$** sign springs up beside it, and the chip changes to **+140$**. |
| 4 | 15.5–19.8 | بهالمدينة، القهوة اليومية، بتنحسب بالسنة. | coffee kiosk («قهوة»): a «4$» cup grows into a giant cup labelled **1,460$ بالسنة** and Sami bounces off it. Chip **4$ × 365 = 1,460$**. |
| 5 | 19.8–24.7 | بهالمدينة، اللي بيقلّك «حطّها عالحساب»، بتحطّله الفاتورة. | the cousin waves a sandwich, says «put it on my tab» and walks off. On «الفاتورة» a big bill **الفاتورة** springs into his arms, and the boing comes right after the word. |
| 6 | 24.7–28.9 | بهالمدينة، المصاري بتشتغل، وإنت نايم. | (new gag) Sami asleep in a red-and-white hammock between two palms, seen side-on, blissful face, hands behind his head. Next to him a money plant shoots up and sprouts gold coins on «بتشتغل». Small note «معلومة، مش نصيحة». |
| 7 | 28.9–33.7 | وإنت، بأي مدينة عايش؟ | sunset; the cast waves on the street (forearm waves). Cut to the wide street craning up into the frame-0 camera, so the reel loops; title + «تابعنا @ehkeeli.business». |

Maths: 95 × 12 = 1,140 ✓ · 1,140 − 1,000 = 140 ✓ · 4 × 365 = 1,460 ✓ · 50 + 30 + 20 = 100 ✓ (pie slices are 180° / 108° / 72°).
Spelling re-read on screen (every second, full size): بهالمدينة… · البنك · موبايلات · بالشهر · شاورما · قهوة · الإيراد · الربح · إيجار · بضاعة · فواتير ·
كاش · الفاتورة · بالسنة · معلومة، مش نصيحة · تابعنا · all caption words as in the script, shadda kept (أوّل، إنّه، بيقلّك، حطّها، بتحطّله).
Palette: chips/title/captions only #FFD23F #1B1A2E #FAFAF7 #137A52 #D63A3F; the grade pulls shadows toward ink #1B1A2E.

## What changed from v1 (the CEO's two MUST FIX items)
1. **~13 s chip on the «موبايلات» sign + «1,140$» cut by the frame edge**: rule 3 is rebuilt as a sequence on a low A-frame board. The bank
   and phone-shop signs sit higher on their façades, the cameras keep every shop sign either fully in frame (above the chips) or fully out,
   and the title only shows on the open and on the loop shot. Every number is fully inside the frame with the 40 px margin, checked by the tool (2).
2. **The overlap check now sees text painted in 3D** (`tools/overlap_check.js` + `kit.js signBoxes`). Every canvas text records its glyph box,
   which is projected to the screen every checked frame (frustum, facing and occlusion rays). It fails on: DOM text **or its plate**
   (pill/chip/caption bar) touching painted text, two painted texts overlapping, a number not fully inside the 40 px margin, a word sign
   cut by the frame edge while mostly on screen. It runs every 3rd frame and `render.js` exits 2 on any failure.
   Test: `node tools/test_overlap_3d.js THREE_DIR` rebuilds the v1 13 s frame and reports **chip-on-sign CAUGHT, calculator-outside CAUGHT**.
   The old DOM-only check reports 0 problems on that same frame (which is why v1 passed). A fixed layout passes. TEST PASS.
   While building v2 the new check flagged 34 failing sample times in the first sweep alone, problems my eye had missed (e.g. «البنك» half hidden behind the title pill,
   «1,460$» cut at the left edge mid-growth, the cash sign popping in at the right edge at 14.1 s). All fixed.

## Improvements (v1 weak points)
- Look: own SSAO (contact shadows under feet, props and awnings), soft bloom (threshold .96, on highlights only), ACES, a warm grade (warm paper highlights, ink shadows) and a vignette.
- Acting: characters now have elbows, wrists and knees. Each pose sees the actor's last two frames, which gives automatic squash & stretch
  (stretch on fast vertical moves, squash on impact), lean into moves, head and hat lag, elbow drag, wrist follow-through and forearm waves.
  So arms no longer swing on a single hinge. Hand-keyed anticipation on the coin toss, the board flip and the cup.
- Rule 6: the bench is replaced by a hammock + money plant + coins; he reads as a person (face, horizontal body) at phone size.
- Rule 2: big chips «إيجار» «بضاعة» «فواتير» (84 px) in reading order, plus «الإيراد» → «الربح».
- Rule 3: one thing at a time: poster, then calculator (flip), then cash sign.
- «راتبك»: a clearer take (Scribe 1.00 on the take) and the coin hit moved to right after the word.

## QA (numbers in qa.json / overlap.json)
- Overlap check (DOM + 3D painted text) on 338 frames, every 3rd: **PASS, 0 failures**. Earlier sweeps every 0.25 s: PASS.
- No black frames, no freeze > 1.5 s. Frame 0 / 0.5 / 1 s: wide sunny street, title visible, camera already craning, voice from 0.12 s.
- Audio (`tools/footage/audio_qa.py` on the final mp4 + stems): **PASS**. -14.0 LUFS, true peak -1.5 dBTP; 2 sfx events in the whole reel
  (coin after «راتبك», boing after «الفاتورة»), band-limited 150 Hz–9 kHz, ~17 dB under the voice. Music bed is high/low-passed at 150 Hz / 9 kHz,
  one static gain, ducked smoothly: 27.7 dB under the voice while he speaks, about 19 dB under in the gag beats. Voice/sfx floor in pauses:
  digital silence (-180 dBFS, a slow expander), so the only sound in the pauses is the clean bed (-27 to -34 dBFS). Energy < 100 Hz is 15.6 dB
  under the voice, > 9 kHz is 22.1 dB under the mix.
- Scribe STT on the **final mix**: score 0.979, **47/48 words letter-exact**, including «راتبك» (v1: «راتك»). The one difference is spelling only:
  Scribe writes «بيقولك» for «بيقلّك» (the same spoken word in Levantine).
  STT: بهالمدينة أول ما تقبض راتبك بتقسمه قبل ما تصرف ولا قرش. بهالمدينة ما حدا بيقول عن الإيراد إنه ربح. بهالمدينة اللي بيشتري بالتقسيط بيحسب المجموع مش القسط. بهالمدينة القهوة اليومية بتنحسب بالسنة. بهالمدينة اللي بيقولك حطها عالحساب بتحطله الفاتورة. بهالمدينة المصاري بتشتغل وأنت نايم. وأنت بأي مدينة عايش؟

## Would a stranger follow after this? — honest verdict
Yes, mostly, on mute too. Each rule now has one clear idea on screen at a time, the numbers are big and never touch other text, and the
two strongest beats (the poster that flips into a 1,140$ calculator, the cup that becomes a 1,460$ mountain) read in under a second.
Rules 2 and 6 now land: you can see who takes the money, and you can see a man asleep in a hammock while coins grow.
The loop back to frame 0 is seamless. I'd expect a stranger to watch to rule 3 or 4; whether they stay for all 7 is the open question.

What still falls short of the best viral originals:
1. **It is a list, not a story.** Seven unrelated rules with different characters. The best "In this town" originals (and our own best reel,
   23 Dec) build on one character or escalate to a punchline. A v3 could follow Sami through his month (salary → coffee → instalment → cousin)
   so the rules become one story, which is lessons rule 1.
2. **Acting is still "toy-like".** Squash/stretch and drag are automatic and subtle. There are no real key poses, mouth shapes or eye darts,
   walks are a basic cycle, and the takers in rule 2 bunch up and partly hide the owner at the grab.
3. **Rendering is better but CPU-bound** (SwiftShader). AO is half-res and soft, shadows are hard-edged PCF, no depth of field or motion blur,
   so it reads "good indie", not "studio".
4. **Framing**: to keep every shop sign whole and out of the chip zone, several shots look down from fairly high, which leaves a lot of dark road
   in the lower third (under the Instagram caption area, so partly hidden there, but still empty).
5. The 0.75 s gag beat after each line is kept (music only, no noise), so the pace is a little slower than the fastest originals.
6. The cash sign «كاش 1,000$» is the smallest number in the reel (readable at full screen, small on a small phone).
