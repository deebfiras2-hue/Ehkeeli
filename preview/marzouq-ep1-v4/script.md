# «قهوة مرزوق» · الحلقة 1 (v4): PREVIEW, not for posting

**Reel:** 43.8 s · 1080x1920 · 30 fps · H.264 + AAC · −14.2 LUFS integrated, −1.1 dBFS peak. Voice 0.00–43.06 s, then 0.75 s of end card.
**Voices:** config/voice.json unchanged (eleven_v4, stability .5, sim .75, style 0, speed 1.05). Fadi = Marzouq. Ghaida = narrator + حسّوبة Hassouba. أم مرزوق has no spoken line in this script (she appears in the flashback and as the shadow). One TTS call per line, with timestamps. **No speed or pitch change.** Silences: every pause over 0.14 s inside a line is cut to 0.12 s (sample cuts); lines are butted 0.10–0.26 s apart; the (beat) before line 10 is **0.45 s** of silence + a fly buzzing.

## What changed vs v3 (owner: "funnier, more educational, friendly, no words over each other")
- 70 s → **43.8 s**. No chalkboard: the lesson is THE MONEY JAR on the counter. Revenue fills it, four cost "characters" grab money out, and the counter on the jar runs 300 → 150 → 50 → 0 → −30.
- Comic beats: the freeze-frame record scratch mid-jump · hugging the jar with hearts · cradling and kissing the jar like a baby while Hassouba stares deadpan · the landlord's hand with keys · a coffee-bean sack with greedy eyes hopping in · a grumpy storm cloud whose lightning hand zaps the jar (Marzouq's hair stands up) · broken tea glasses that glue themselves back together, wearing a plaster, to charge him 30$ · sad trombone, crack, cobweb, a fly out of the empty jar · the deadpan calculator · a forehead slap while «أبو شكري» laughs silently through the glass door with a shawarma · hiding from the mother's shadow.
- Rig upgrades (assets/series/marzouq-human/rig.js): IK arms with cartoon stretch, eyes that pop, bigger mouths, a 3/4 body turn, a hand drawn over the head (slap, whisper), Hassouba's half-lidded deadpan, a **new mother** (natural proportions, head the same scale as Hassouba's, warm smile, bun with a grey streak, cardigan, gold bangles), and Abu Shukri. Props in props.js. Cast sheet: assets/series/marzouq-human/cast-v4.png.
- Text system: every text element is tagged and checked on every frame (see the overlap check below).

## Storyboard (one line, one visual beat; global seconds)
| # | time | who | line (spoken) | what we SEE |
|---|---|---|---|---|
| 0 | 0.00 | — | — | **Frame 0**: Marzouq beaming in front of his café, arms up, a fan of dollars in his hand, sparkles; top zone: «300$ بأول يوم… وطلع خسران؟» on the highlighter (open loop). Bright from the first frame. |
| 01 | 0.00–4.92 | الراوية | مرزوق باع ذَهَب إِمّه وفتح قهوة. أوّل يوم، تلاتمية دولار! | On «ذهب» (0.90): camera flash → sepia flashback: أم مرزوق hands him her gold in a cloth (glints, twinkle). On «وفتح» (1.58): whip-pan to the café, shutter rolls up, customers queue, coins and bills arc into the big glass jar «الصندوق», which fills while its counter rolls 0 → 300$. Ka-ching + zoom-punch at 4.58. Anticipation dip, then the jump. |
| 02 | 5.06–6.75 | الراوية | بس طلع خسران. | **Record scratch**: everything freezes, Marzouq is in mid-air, desaturated. The camera keeps pushing in slowly. Music cut. |
| 03 | 6.85–8.77 | مرزوق | يا إمي! صرنا أغنيا! | Unfreeze, he lands (squash). The customers walk off. He hugs the jar, cheek on the glass, eyes closed, hearts float up. |
| 04 | 8.93–11.98 | حسّوبة | استنّى يا مرزوق. هدول إِيراد، مش رِبْح. | Hassouba walks in from the left with her calculator, smirking. He looks up confused. She points at the jar on «إيراد» and wags her finger on «مش ربح» (zoom-punch). |
| 05 | 12.08–14.35 | مرزوق | شو الفرق؟ المصاري مصاري! | He lifts the jar and rocks it like a baby, hearts, a **kiss** on «مصاري». Hassouba stares deadpan, then her lids drop. He puts the jar back. |
| 06 | 14.45–18.74 | حسّوبة | الإِيراد، Revenue، هو كل اللي دخل عالصَنْدوق. بس شوف. | She flips the jar label: «الصندوق» → «الإيراد / Revenue» with a highlighter sweep. She taps the jar on «عالصندوق». Marzouq nods proudly. On «بس شوف», a riser plays and the camera pushes in to the jar. |
| 07 | 18.84–23.54 | حسّوبة | الإيجار، مية وخمسين. البنّ، مية. الكهربا، خمسين. | **THE JAR GAG.** (1) The landlord's suit sleeve with jingling keys reaches in, tag «الإيجار -150$», and grabs: **300 → 150**. (2) A coffee-bean sack hops along the counter and grabs, tag «البنّ -100$»: **150 → 50**. (3) A grumpy storm cloud's lightning hand zaps in, tag «الكهربا -50$»: **50 → 0**. Marzouq's hair stands on end. Each grab has a bills burst, a zoom-punch and sfx. Marzouq goes happy → worried → shocked → jaw drop. |
| 08 | 23.64–26.29 | حسّوبة | وكاسات الشاي اللي كسّرتها، تلاتين. | The shards of broken tea glasses fly together into an istikan with a plaster and little legs. It hops onto the rim and takes a bill, tag «كاسات الشاي -30$»: **0 → −30** (red). The jar cracks, a cobweb appears, sad trombone, eyes pop, camera shake. |
| 09 | 26.39–28.25 | مرزوق | يعني ربحت قديش؟ | Back to the two-shot: he leans in (3/4 turn), hand by his mouth, whispering, hopeful eyes. Hassouba is deadpan. |
| beat | 28.25–28.70 | — | (silence) | A fly buzzes out of the empty jar. Hassouba gives a slow blink. No music. |
| 10 | 28.70–30.76 | حسّوبة | ولا شي. خسرت تلاتين دولار. | Fast push into a close-up of Hassouba, deadpan. She raises a big calculator: «0» on «ولا شي», then «-30$» in red on «خسرت». |
| 11 | 30.86–31.73 | مرزوق | يا إمي. | Whip to Marzouq: he slaps his forehead (impact lines, squash, camera shake), sweat drops. Behind the glass door, «أبو شكري» rises up laughing silently with a shawarma (sight gag). |
| 12 | 31.99–36.76 | الراوية | قاعدة مرزوق. الإِيراد مش رِبْح. الرِبْح هو اللي بيضل بالجيبة. | The scene dims. The screenshot card stamps in (middle zone, only the caption besides it): «قاعدة مرزوق» / «**الإيراد** مش ربح» (highlighter + red underline), then «الربح = اللي بيضل بالجيبة» on its word. Warm music. |
| 13 | 36.98–40.79 | الراوية | وبكرا، أم مرزوق جاية تسأل عن ذَهَبها. الحلقة الجاية. | Night falls: blue tint, string lights. Heels sound and the mother's big shadow with her handbag moves across the wall. Marzouq's eyes pop, he ducks behind the counter (gulp), then peeks out sweating. «يُتبع…» stamps in (top zone) on «الحلقة الجاية» with a tense sting. |
| 14 | 40.99–43.06 | الراوية | تابعنا. احكيلي بزنس. | Iris to the Marker-yellow end card: logo + «قهوة مرزوق · الحلقة 1», «تابعنا 🔔» (the bell wiggles) + «احكيلي بزنس», Marzouq bouncing and waving. |

Maths on screen: 300 − 150 − 100 − 50 − 30 = **−30** (150 + 100 + 50 + 30 = 330, and 300 − 330 = −30). The counter only shows in-between numbers while it rolls (about 0.45 s per grab).

## Final words
- **No word changed.** I only added tashkeel or spelling hints: «أُمّ مَرْزوق» in line 13 and **«قَاااعدة»** in line 12.
- Line 13: the first takes were heard as «أم رزق». With the tashkeel, Scribe heard «أم مرزوق».
- **Line 12 (owner check after the first v4 cut):** the owner heard «قعدة» instead of «قاعدة». The model was swallowing the long ā. I tested 16 new takes across 4 spellings:
  - «قَاعِدَة» came back as «كاعدة» 4 of 4 times.
  - «قاعِدِةْ» came back as «قعدة/أعدئ» 3 of 4 times.
  - Adding «هاي» before it worked, but it adds a word.
  - **«قَاااعدة» (stretched alif)** was heard as «قاعدة» in 4 of 4 takes and on every repeat.
  
  I kept the take with the standard voice settings. The first word is now about 0.56 s long (the old take was 0.44 s) and the extra length sits in the «قا» vowel. The voice speed was not changed. The caption still shows «قاعدة», because the stretched spelling is for the voice only.

## Speech-to-text per line (ElevenLabs Scribe v2, kept take; normalised word match)
Spelling-only equivalences: digits = number words, «على ال» = عال, «الكهرباء» = الكهربا, «business» = بزنس, «احكي لي» = احكيلي, «بكرة» = بكرا.
| # | score | Scribe v2 |
|---|---|---|
| 01 | 1.0 | مرزوق باع ذهب أمه وفتح قهوة. أول يوم 300 دولار |
| 02 | 1.0 | بس طلع خسران |
| 03 | 1.0 | يا أمي صرنا أغنياء |
| 04 | 1.0 | استنى يا مرزوق هدول إيراد مش ربح |
| 05 | 1.0 | شو الفرق؟ المصاري مصاري |
| 06 | 1.0 | الإيراد revenue هو كل اللي دخل على الصندوق. بس شوف |
| 07 | 1.0 | الإيجار 150، البن 100، الكهرباء 50 |
| 08 | 1.0 | وكاسات الشاي اللي كسرتها 30 |
| 09 | 1.0 | يعني ربحت قديش؟ |
| 10 | 1.0 | ولا شي خسرت 30 دولار |
| 11 | 1.0 | يا أمي |
| 12 | 0.9* | قاعدة مرزوق: الإيراد مش ربح، الربح هو اللي بيضل بالجيبة |
| 13 | 1.0 | وبكرة أم مرزوق جاية تسأل عن ذهبها. الحلقة الجاية |
| 14 | 1.0 | تابعنا. احكي لي business |

\* 0.9 only because the script text is spelled «قَاااعدة» (a hint for the voice). Every word is right.

**Final mix STT** (src/final-audio-stt.txt, two runs) matches the script word for word, with the same spelling variants. Line 12 is heard as **«قاعدة مرزوق الإيراد مش ربح»** both times. Music and sfx mask no word.
> مرزوق باع ذهب أمه وفتح قهوة. أول يوم 300 دولار. بس طلع خسران. يا أمي صرنا أغنياء. استنى يا مرزوق. هدول إيراد مش ربح. شو الفرق؟ المصاري مصاري. الإيراد revenue هو كل اللي دخل على الصندوق. بس شوف الإيجار 150. البن 100. الكهرباء 50. وكاسات الشاي اللي كسرتها 30. يعني ربحت قديش؟ ولا شي. خسرت 30 دولار. يا أمي. قاعدة مرزوق الإيراد مش ربح. الربح هو اللي بضل بالجيبة. وبكرة أم مرزوق جاية تسأل عن ذهبها. الحلقة الجاية. تابعنا. احكي لي business.

## AUTOMATED OVERLAP CHECK: **PASS** (src/overlap.json)
- tools/series/v4/render.js reads `getBoundingClientRect()` of every visible text element (class `tx`) on **all 1315 frames**. It fails the render (exit code 2) when any of these happens: two elements intersect; more than 2 are visible; one leaves the frame or the safe area (x 40–1040, y 100–1720); or one leaves its zone (top 120–420, middle 420–1330, captions 1330–1500).
- Result: **0 violations, max 2 text elements visible at once.** The check failed 3 times during the build, and I fixed each by changing the layout and re-rendering:
  - a caption was lingering under the first tag (3 elements);
  - the tags poked above the middle zone during the zoom-punches;
  - the rule-card stamp-in and «يُتبع» overshot the frame or their zone.
- Text elements on screen (frames visible): caption 971 · jar plate 806 · tags 44/33/47/75 · calculator 62 · rule card 135 · «يُتبع» 35 · end title 80 · end follow 80 · hook 24.
- Design rule that keeps this at 2: during the jar gag (lines 7–8) the captions are off. The price tags carry exactly the spoken words («الإيجار -150$» while she says الإيجار مية وخمسين). On the end card the card itself carries «تابعنا … احكيلي بزنس». The jar plate fades out before the camera leaves the jar, so no text ever slides out of frame.
- Amounts are 64–86 px in world units, so **93–125 px on screen** during the gag (jar counter 86 → 125 px, tag amounts 64 → 93 px, calculator 60 → 96 px).
- Not counted: painted shop signage that belongs to the set («قهوة مرزوق» sign, menu board, «تفضّل», shop names).

## Sound
- Music by mood, every bed about 20 dB under the voice (−36 vs −16 LUFS):
  - upbeat-1, bouncy, from 0 to the record scratch (hard stop);
  - curious-2, playful, from the unfreeze through the whole jar gag and line 9;
  - **silence** on the beat, the punchline and the slap;
  - uplifting-1, warm, under the rule card;
  - tense-1 for the night, with sting-tense on «الحلقة الجاية»;
  - upbeat-1 again under the end card.
- 59 sfx cues, each about 12 dB under the voice: twinkle, camera flash, whoosh, shutter, crowd, coins pouring, counter ticks, ka-ching, boing, record scratch, heart pops, footsteps, kiss, label snap, riser, keys jingle, sack hops, zap ×2, glass reassembling, bills grab + hit + tick on each grab, sad trombone, fly buzz, slap, stamp, heels, gulp, pops.
- 15 new sfx were generated with ElevenLabs sound-generation (tools/series/v4/gen_sfx.py → assets/series/marzouq/sfx/).

## QA
- Frames 0 / 0.5 / 1 s: frame-0.0s.jpg, frame-0.5s.jpg, frame-1.0s.jpg.
  - Frame 0 is fully bright (mean luma 152) with the hook card, Marzouq and the dollars. There is no black start.
  - At 1.0 s the soft camera flash is fading into the sepia flashback.
- contact-sheet.jpg (16 frames): every beat matches the storyboard.
- Frame-difference scan (tools/series/v4/qa.py): **no isolated one-frame jumps** (no pose pops) and **no still stretch over 1 s**. The scan first caught a near-frozen end card, so I added a bounce and a bell wiggle.
- Every move is a tween: arms are IK targets interpolated with easing, faces are interpolated parameters, and lips follow voice loudness.
- Honest check, "is this funny, clear, and would I send it to a friend?":
  - **Clear:** yes. The number on the jar dropping to a red −30 is the lesson, and nobody needs a board.
  - **Funny:** the freeze, the baby-cradling kiss, the self-gluing tea glass, the trombone + fly + deadpan calculator, and the slap with Abu Shukri laughing are real comic beats.
  - **Would I send it:** yes, to a friend who just opened a shop. It is stronger than v3 on story, length and readability.

## Honest weak points
1. **Line 12 «قاعدة»** is fixed after the owner's check («قعدة» → «قاعدة»). The new «قا» is a little longer than the rest of Ghaida's delivery. It sounds deliberate, not wrong, but a native listen is still the final check.
2. **Small, quick gags:** the landlord's hand and the bean sack enter from the frame edge and are on screen only about 1.3 s each. They read, but they are small on a phone (the sack sits at the left edge). The broken-glass assembly is a busy cloud of shards for about 1 s before it becomes the glass.
3. **The mother's shadow at night** is a big dark silhouette on the house wall at the left. It reads as "someone with a handbag is coming", but it is soft and partly at the frame edge.
4. **Jar plate after the punchline:** the text on the plate is hidden from line 10 on (so no text slides out of frame during the camera moves). The paper label is blank in the close-ups, at night and on the rule card.
5. **Hug and cradle:** the jar is drawn in front of Marzouq with his hands re-drawn on top. It reads as a hug, but his arms are behind the glass.
6. **Same flat 2D style as before:** the 3/4 turn is a squash of the torso plus shifted features, not a real turnaround.
7. **«أبو شكري»** is small behind the door glass (about 150 px face) for about 1.5 s.
8. The **painted menu board («قهوة 3$ / شاي 1$ / كعك 2$»)** is scenery text that is sometimes visible next to the action. It is outside the check by design.
9. The reel is 28 MB (crf 18).

## Reusable pieces
- `assets/series/marzouq-human/rig.js` (v4 rig: Marzouq, حسّوبة, أم مرزوق, أبو شكري, ik()).
- `props.js` (jar, bills, coins, hands, landlord, sack, bolt, tea glass, fly, hearts, drops).
- `world.js` (street/café, unchanged).
- `cast-v4.png`.
- `tools/series/v4/`:
  - lines.json;
  - voices.py (TTS per line + Scribe pick) and stt_check.py;
  - prep.py (tight assembly, no tempo change);
  - gen_sfx.py;
  - ep1.js (scene script: storyboard → keyframes, sfx cues and music plan, all from one source);
  - render.js (Playwright renderer **with the automated overlap check**, `--check` for a fast check-only pass, `--cover`);
  - mix.py, qa.py, cast_sheet.js.
