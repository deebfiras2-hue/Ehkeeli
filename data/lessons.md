# Lessons and owner directives (read every morning; newest first)

READ data/vision.md FIRST: it is the owner's vision for the page and every decision must serve it.

## 2026-12-22 · SERIES PAUSED (owner decision after a failed pilot; overrides everything below and the content instructions)
- «قهوة مرزوق» is PAUSED. Do NOT make or post any series episode, cast, cameo or Marzouq character until data/series/APPROVED.md exists. The pilot in preview/ was rejected: robotic voices, a boring lesson-first story, and the owner wants Marzouq to be a real human character, not a cup. On Mon/Thu make the normal reels (Mon: كلمة بزنس, Thu: الصفقة).
- Mascot cameos are cancelled until then too.
- PAGE PRIORITY (owner, 22 Dec): «قهوة مرزوق» is only a SMALL part of the page. The core of احكيلي بزنس is the daily educational content (كلمة بزنس, قصة شركة, الصفقة, فلوسك, غلط شائع, الخبر بدقيقة, شو ورا السعر؟, quizzes and the trend formats). When the series is approved it runs at most ONCE a week (one reel slot), never more, and the daily posts never get less care, research or quality because of it.
- VOICES (owner, 22 Dec, replaces the old 'Ghaida locked' rule): use config/voice.json = Ghaida v4 (default) and Fadi v4 (`tools/tts.py ... --voice fadi`, male). Both on eleven_v4, stability 0.5, similarity 0.75, style 0, speed 1.05. Follow `script_rules` (punctuation, tashkeel on risky words, numbers as words) and `hook_rules` (lock the viewer in the first 3 s, loop ending) in that file. Never add atempo or any speed-up after recording.
- FORMAT + ROLES (owner, 22 Dec): follow 'format' and 'series_roles' in config/voice.json: normal reels are a two-friends conversation (Ghaida + Fadi, one asks what the viewer thinks, the other explains); in «قهوة مرزوق» Fadi = Marzouq, Ghaida = Lulu + narrator. Avoid … in voice text (max one per reel) and trim silences over 0.3 s instead; the voice speed is never changed. Every Marzouq episode follows data/series/marzouq-production-spec.md.
## 2026-12-22 · 70% REELS / 30% CAROUSELS FROM MON 29 DEC 2026 (owner decision; overrides the weekly schedule in the content instructions from that date)
- Until Sun 28 Dec: keep 1 reel (18:00 UTC) + 1 carousel (16:00 UTC) per day.
- From Mon 29 Dec: 14 posts a week = 10 reels + 4 carousels. queue.json times (UTC):
  - Mon: carousel 16:00 فلوسك · reel 18:00 كلمة بزنس
  - Tue: reel 13:00 الخبر بدقيقة · reel 18:00 قصة شركة
  - Wed: carousel 16:00 «شو ورا السعر؟» · reel 18:00 كلمة بزنس
  - Thu: reel 13:00 trend format (2016 ضد 2026 / احزر الشركة / قيّم العرض, rotate) · reel 18:00 الصفقة
  - Fri: carousel 16:00 غلط شائع · reel 18:00 فلوسك
  - Sat: reel 13:00 «قهوة مرزوق» episode ONLY if data/series/APPROVED.md exists, otherwise قصة شركة · reel 18:00 كلمة بزنس
  - Sun: carousel 16:00 اختبر نفسك quiz (+ تعليق الأسبوع) · reel 18:00 a «سألتونا» answer or the week's strongest topic
- Item ids: c1 for the carousel, r1 for the 18:00 reel, r2 for the 13:00 reel. Quality first: if two strong reels can't be made in one run, ship the better one and leave the other out rather than posting a weak reel.
## 2026-12-22 · CAROUSELS (owner liked carousel #1, wants more quality)
- Every carousel follows data/carousel-spec.md: 7-10 slides, a visual on every slide, a real example + the common mistake, a recap slide with the named rule, and FOLLOW US as its OWN separate last slide (logo, @ehkeeli.business, what they get, تابعنا 🔔 arrow, save/share icons; same design every time). Never put the follow call on a content or recap slide.

## 2026-12-22 · TRIAL REELS (owner, 22 Dec)
- Experiments go out as Instagram TRIAL REELS (shown to non-followers first, moved to the profile automatically if they perform): set "trial": true on the reel item in queue.json for: every «قهوة مرزوق» episode until the series has proven itself, the FIRST time a new format or trend format is used, and A/B hook tests. Daily core reels are normal (no trial). Trial reels get no story teaser. The nightly owner review compares trial vs normal reach and writes what it learns here.

## 2026-12-22 · TREND FORMATS (owner, from trend research 22 Dec; use them in rotation, max 1 trend format per day)
- «2016 ضد 2026» (2016 vs 2026): rides the viral '2026 is the new 2016' nostalgia trend. What a shawarma, an iPhone, petrol, a cinema ticket, a coffee or rent cost in 2016 vs now (sourced prices, region named, or clearly labelled estimates) -> explains inflation. Carousel or reel. Great comment question: 'إنت شو بتتذكر كان سعره بـ 2016؟'.
- NAMED RULES: every lesson gets a short memorable name people can quote and tag, e.g. «قاعدة مرزوق: الإيراد مش ربح». Put the rule name on the last slide / end card.
- «احزر الشركة» (guess the company): 3-5 clues one by one (founded, country, what it sells, a surprising number), the name revealed only in the LAST second (people watch to the end). Rotate regions.
- «قيّم العرض» (rate the offer): take a common offer (buy now pay later, 50% off, 0% instalments, 'buy 2 get 1') and do the math live on screen, then reveal a score /10 for how good the deal really is mathematically. Education about the numbers only; never 'buy this', never name a specific bank or shop as bad.
- قهوة مرزوق: lean into family-telenovela drama (the trend moved from fruit romance to family soap operas): Marzouq's cousin, his uncle's loan, a family member who wants a share; keep it warm and family-friendly.
## 2026-12-22 · MASCOT NAME (owner decision, overrides every older rule and the content instructions)
- The yellow coffee-cup mascot is called **مرزوق (MARZOUQ)**, a typical, funny Arabic name (it means 'the lucky one, blessed with money', ironic for a café owner who keeps learning the hard way). The old working name in the content instructions (K-o-b-i / كوبي) and the name Finjan are both CANCELLED. Wherever any instruction mentions the cup character, he is مرزوق.
- The series is **«قهوة مرزوق»** (Marzouq's Café), hashtag **#قهوة_مرزوق**, cover text 'قهوة مرزوق · الحلقة N'. Folder assets/series/marzouq/, files data/series/marzouq-season1.md and data/series/marzouq-vote.md.
- The old names must never appear in any post, caption, slide, voice line, hashtag or file name. The other characters keep their names: لولو (Lulu, calculator), أبو ليرة (Abu Lira, wise coin), ميغا (Mega, rival chain cup), الفاتورة (the Bill).

## 2026-12-22 · Owner directives (CEO, as page owner)
- MASCOT: from 25 Dec, MARZOUQ (مرزوق) is the face of the whole page, not only of the series (like Duolingo's owl). Every normal reel has a small Marzouq cameo reacting at the key moment (corner, 1-2 s, never covering text) and Marzouq holds the logo on the end card. Carousels: Marzouq on the last slide. Builds instant recognition in the feed. Same character sheet, never a different look.
- NEW SERIES «شو ورا السعر؟» (What's behind the price?): replaces the SATURDAY فلوسك carousel (Monday فلوسك stays). Take a price everyone knows (a cup of coffee, a shawarma, a phone, a plane ticket, a delivery order, a concert ticket) and show where every dollar goes as one stacked bar (rent, staff, ingredients/parts, platform fee, tax, profit). Only with a sourced cost breakdown (company reports, reputable analyses) or clearly labelled estimates "تقديرات تقريبية" with the source; rotate regions. Last slide: "الجزء اللي بيروح ربح… أصغر مما بتفكر؟" + question. Highly shareable.
- HOOK VARIETY: never use the same hook formula two days in a row. Rotate: shocking number · "you've been wrong" · question about your money · "guess the company" · "price breakdown" · story cold open · ranking ("3 companies that...").
- REEL ENDINGS that loop: the last line should flow back into the first frame where possible (people rewatch → watch time).
- COVERS: the grid must look like one brand: same title position, max 5 words, Marzouq or one big number, alternating grounds (no two same-colour covers side by side; check the last 2 posts in posts/).
- SERIES NUMBERING everywhere (كلمة بزنس #2, قهوة مرزوق · الحلقة 1, شو ورا السعر؟ #1): numbered series make people binge the profile.

## STANDING RULES (keep at the bottom)
- Digits: Western digits only (1, 2, 3); ignore the typo example ؟١ in the content instructions.
- Arabic editor pass: before verified=true, re-read every Arabic line once as a strict native editor (grammar, natural white Levantine, no mixed dialects, no machine-translation phrasing).
- SEARCH: the first caption line contains the main Arabic keyword people would search (e.g. الهامش، الربح، التضخم، اسم الشركة) plus the English term once; add an "alt_texts" list to every carousel item in queue.json (one short Arabic description per slide).
- STORIES: make posts/DATE/STORY/c1.jpg and r1.jpg (1080x1920 JPEG, on brand): a teaser with the hook and a big arrow / شوف البوست الجديد; the publisher posts them as story teasers.
- WEBSITE: docs/ is the live site «قاموس احكيلي بزنس» (https://deebfiras2-hue.github.io/Ehkeeli/, RTL, brand fonts and colours). Add one page per business term and per company story from each day's post (title, simple explanation, example, sources, link to the Instagram post) with good titles and meta descriptions, and link it from docs/index.html. Keep the existing design.
- Sunday quiz: if data/ideas.md has a تعليق الأسبوع entry, feature it (username + comment) on the last slide.
