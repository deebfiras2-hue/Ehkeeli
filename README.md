# احكيلي بزنس (EHKEELI BUSINESS)
Faceless Arabic Instagram page (@ehkeeli.business) that makes business, money and the economy simple. One reel + one carousel per day, published automatically from `posts/YYYY-MM-DD/queue.json`.

Brand: Marker #FFD23F, Ink #1B1A2E, Paper #FAFAF7, Rise #137A52, Drop #D63A3F. Fonts: Baloo Bhaijaan 2 (headlines), IBM Plex Sans Arabic (body). Icon: speech bubble with three rising bars (assets/logo).

Pipeline: `tools/render_carousel.js` (HTML slides -> JPEG via Chromium), `tools/tts.py` (ElevenLabs voice with timestamps, config/voice.json; --voice fadi for the male voice), `tools/reel_render.js` (HTML timeline -> frames -> ffmpeg), `tools/reel_audio.py` (loudnorm, sfx, music via `tools/add_music.py`). Per-day sources live in `posts/DATE/src/`. Topics tracked in `data/used-topics.json`, term order in `data/terms-roadmap.json` (next term: #2).

## Latest posts
- 2026-12-28: carousel فلوسك #2 الراتب الإجمالي Gross والصافي Net; reel كلمة بزنس #4 السعر Price. Pages docs/price.html, docs/net-salary.html, docs/quiz-1.html, docs/challenge.html (30-day challenge + free certificate generator). reel_render.js now strips fatha/kasra from the alignment so tashkeel words match the spec.
- 2026-12-27: carousel اختبر نفسك #1 (quiz); reel كلمة بزنس #3 التكلفة Cost (penny example). Page docs/cost.html; permalinks added to older docs pages.
- 2026-12-26: carousel 2016 ضد 2026 #1 (التضخم Inflation, BLS prices); reel الخبر بدقيقة #1 الفايدة ارتفعت (Interest Rate). Pages docs/2016-vs-2026-prices.html, docs/interest-rate-news.html.
- 2026-12-25: carousel غلط شائع #1 التقسيط مش مجاني (Cost of Credit); reel فلوسك #1 قاعدة 50/30/20 (Budget). Pages docs/installments.html, docs/budget-50-30-20.html.
- 2026-12-24: carousel قصة شركة #1 طلبات Talabat IPO; reel الصفقة #1 استحواذ Acquisition (أوبر وكريم 3.1B$). Pages docs/talabat.html, docs/acquisition.html. slide_lib page counter fixed for RTL.
- 2026-12-23: carousel شو ورا السعر؟ #1 (كاسة قهوة 4$); reel كلمة بزنس #2 المصاريف Expenses (two voices, 35 s). Reel renderer now supports per-speaker caption styles (scene `who`).
- 2026-12-22: carousel كلمة بزنس #1 الإيراد Revenue والربح Profit; reel ترحيب "إنت بتقول احكيلي بزنس… ونحنا منحكيلك".

## Series «قهوة مرزوق» (pilot preview 2026-12-22, not posted)
Characters: `assets/series/marzouq/` (`chars.js` generates the SVG parts, `parts/*.svg`, `sheet.svg`, `cast.png`, `sfx/`). Voices: `config/series-voices.json`. Pipeline: `tools/series/gen_voices.py` / `retry_voice.py` (ElevenLabs lines + Scribe check) -> `render.js` (timeline.js + ep1.page.js, Playwright frames) -> `mix.py` (voices, sfx, music ducking, -14 LUFS) ; `cover.js` for covers; `build_assets.js` for the cast poster. Episode 1 preview: `preview/marzouq-ep1/`.

## Series «قهوة مرزوق» v2 (human characters, preview only 2026-12-22)
`assets/series/marzouq-human/characters.js` (Marzouq extracted from the sheet + Lulu + mother + gold; `tools/series/cast2.js` makes a poster), scene engine `tools/series/v2/page.js`, `render.js` (frames/cover), `mix.py` (no tempo change). Preview: `preview/marzouq-ep1-v2/` (not for posting).
