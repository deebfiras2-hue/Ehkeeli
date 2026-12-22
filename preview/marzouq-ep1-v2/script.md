# قهوة مرزوق · الحلقة 1 (v2) — PREVIEW, not for posting

Length 59.9s (1080x1920, 30fps). Voice: Ghaida only, `config/voice.json` untouched (speed 1.15 set at generation; **no atempo/pitch change afterwards** — filter graph in `src/filtergraph.txt` has 0 atempo). Ghaida narrates and also says Marzouq's/Lulu's/the mother's lines.

## Final words (the script, unchanged — zero word fixes)
### Chunk 1 — starts 0.00s, ends 10.11s
مرزوق باع ذهب إمّه… كرمال يفتح قهوة! إمّه قالتله: يا ابني، هاد تعب عمري. قلّها: يا إمي، بعد شهر برجّعلك ياه دبل!

### Chunk 2 — starts 10.31s, ends 23.27s
أول يوم… الزباين عالباب. فنجان ورا فنجان… وآخر الليل عدّ المصاري: 300 دولار! ركض لعند إمّه: صرنا أغنيا يا إمي!

### Chunk 3 — starts 23.47s, ends 36.66s
بس رفيقته لولو، اللي بتفهم بالأرقام، ضحكت وقالتله: يا مرزوق، هدول إيراد… مش ربح. الإيراد يعني كل اللي دخل عالصندوق… قبل ما تدفع ولا قرش.

### Chunk 4 — starts 36.86s, ends 58.77s
وفجأة… رنّ الجرس. ورقة طويلة… طويلة… طويلة. أوّل فاتورة بحياته. شو رح يضل من الـ 300؟ وكيف رح يرجّع ذهب إمّه؟ الحلقة الجاية… تابعنا لتفهم البزنس ببساطة… احكيلي بزنس

Chunk 4 was regenerated 3 times (take 1 had a sigh «[تتنهد]», take 3 mispronounced ذهب as «دهب»); take 2 kept. Chunks 1–3 passed Scribe first time.

## Beats (global seconds)
0–3.9 hook: Marzouq with gold bundle, half-open shutter, highlighter title · 3.9–7 mother hands over the bundle (bubble) · 7–10.3 Marzouq thumbs-up (bubble, ×2) · 10.3–13.3 shutter up, queue · 13.3–15.3 cups slide, register sfx · 15.3–17.7 counting cash · 17.7–19.4 counter rolls to 300$, jump + confetti · 19.4–23.5 runs to mother, bubble · 23.5–27.7 Lulu enters (smirk) · 27.7–31.6 «300$ ≠ ربح» card · 31.6–36.9 «الإيراد Revenue» card · 36.9–40.3 door bell, Marzouq turns · 40.3–46.9 bill unrolls across the floor, shocked + sweat drop · 46.9–51.9 «300$ − الفواتير = ؟», worried, gold thought-bubble · 51.9–54.5 freeze «يُتبع…» · 54.5–59.9 end card on Marker yellow.

Captions: word-by-word RTL, 1–3 words, active word on the highlighter, y≈1340–1470 (inside safe area). Music: assets/music/uplifting-1.mp3 ducked ~20 dB under voice; sfx ~12 dB under; integrated loudness -14.3 LUFS.

## QA
- Speech-to-text of the final mix matches the script (see `src/final-audio-stt.txt`); only «الـ 300» was heard as «التلاتمية» / «التزنيمة» (STT noise under music; clean in the raw chunk).
- Frames 0/0.5/1 s: hook card + Marzouq + gold present, never empty. 12-frame contact sheet checked.

## Honest weak points
- **59.9 s, not 40–50 s**: Ghaida's natural pauses on «…» are long (≈0.5–1 s). I did not speed up or cut. Trimming pauses would be the lever if you want it shorter.
- Characters are a rig of the sheet's SVG: arms/mouth swap poses (no tweening), so motion is bouncy/pop-style, not fluid animation. Marzouq never turns 3/4 (front view only; «turn» is a mirror flip).
- Hands holding the gold bundle are partly hidden by the cloth; mother is only a brown silhouette (as requested) and looks a bit blocky.
- Lulu is new art in the same flat style but was only checked on the cast poster + scenes, not approved by you.
- «×2» sticker reads «2×» (RTL ordering); bill amounts are «-$??» on purpose (hides the cliffhanger answer).
- Bottom third of the frame is mostly pavement/props because captions and Instagram UI own that area.
- Ghaida pronounces «300» as «تلاتمية» (good Levantine); STT sometimes mishears it.
