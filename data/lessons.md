# Lessons and owner directives (read every morning). Cleaned up 22 Dec 2026 by the owner; newest rules go at the TOP of "LESSONS FROM THE NUMBERS".

READ data/vision.md FIRST: it is the owner's vision for the page and every decision must serve it.

## A. SCHEDULE (UTC times for queue.json; item ids c1 = carousel, r1 = 18:00 reel, r2 = 13:00 reel)
- Wed 23 to Sun 27 Dec 2026 (test week, 1 carousel 16:00 + 1 reel 18:00 a day):
  - Wed 23: c1 «شو ورا السعر؟» #1 · r1 كلمة بزنس #2
  - Thu 24: c1 قصة شركة · r1 الصفقة
  - Fri 25: c1 غلط شائع · r1 فلوسك
  - Sat 26: c1 «2016 ضد 2026» (trend format) · r1 الخبر بدقيقة
  - Sun 27: c1 اختبر نفسك quiz (+ تعليق الأسبوع if any) · r1 كلمة بزنس #3
- From MONDAY 28 Dec 2026: 70% reels / 30% carousels (owner decision) = 10 reels + 4 carousels a week:
  - Mon: c1 16:00 فلوسك · r1 18:00 كلمة بزنس
  - Tue: r2 13:00 الخبر بدقيقة · r1 18:00 قصة شركة
  - Wed: c1 16:00 «شو ورا السعر؟» · r1 18:00 كلمة بزنس
  - Thu: r2 13:00 trend format (rotate «2016 ضد 2026» / «احزر الشركة» / «قيّم العرض») · r1 18:00 الصفقة
  - Fri: c1 16:00 غلط شائع · r1 18:00 فلوسك
  - Sat: r2 13:00 «قهوة مرزوق» episode ONLY if data/series/APPROVED.md exists, otherwise قصة شركة · r1 18:00 كلمة بزنس
  - Sun: c1 16:00 اختبر نفسك quiz (+ تعليق الأسبوع) · r1 18:00 «سألتونا» answer or the week's strongest topic
- Quality first: if two strong reels can't be made in one run, ship the better one and leave the other out.

## A2. BIG IDEAS (owner, 22 Dec: "make it educational, viral, a good deed: teach Arabs business"). Build these in.
- «تحدي 30 يوم بزنس» (30-DAY BUSINESS CHALLENGE), 1-30 Jan 2027 (New Year resolution moment): a free mini-course. Every day in January the 18:00 reel is «تحدي 30 يوم · اليوم N»: one core concept in a clear order (revenue, costs, profit, margin, pricing, cash flow, budget, saving, inflation, interest, debt and instalments, credit score, assets vs liabilities, break-even, unit economics, supply and demand, competition, brand, marketing funnel, customer lifetime value, startup funding, equity, valuation, IPO, market share, tax basics, ROI, investing basics (explain only), big recap, graduation). Each episode ends with «اكتب ✅ يوم N بالكومنتات وتحدّى صاحبك». Build docs/challenge.html: the 30 days list (linked to each day's page as they come) and a FREE certificate generator (person types their name, a branded certificate renders in the browser to screenshot/download; nothing is sent anywhere). Announce from 29 Dec (teaser reel + story) so people join on day 1. Plan all 30 topics into data/plan.md by 28 Dec. Other weekly slots continue as normal.
- «أول راتب» (FIRST SALARY) series: what to do with your first salary, how a payslip works, the 50/30/20 split, why money disappears before month end. Education only, never advice.
- «كلمات الشغل» (WORK WORDS): carousels of English business words heard at work and in job interviews (KPI, deadline, budget, revenue, stakeholder…) with Arabic meaning and an example sentence. Built to be saved.
- «مشروعك الأول بـ 500$» (YOUR FIRST PROJECT WITH $500): realistic tiny businesses (food cart, home sweets, phone accessories, online shop): start costs, price, margin, break-even, common mistakes. Careful numbers marked «مثلاً»; never promise income.
- «احسبها» (DO THE MATH) posts: a small business puzzle on screen ("sells 100 cups at 3$, costs 220$: profit?"), people comment their answer, reveal next day or at the end.
- FREE CALCULATORS (https://deebfiras2-hue.github.io/Ehkeeli/tools.html: profit, pricing/margin, savings goal, real cost of instalments): use them in posts on those topics (show the result on screen) and add «الحاسبة مجانية، الرابط بالبايو» to the caption.
- Rotate these into the schedule (replace weaker slots, max one new format a day); the first use of each new format is a trial reel.

## B. VOICES AND REEL FORMAT
- config/voice.json: Ghaida (main) + Fadi (cohost), both eleven_v4, exactly those settings, chosen by the owner by ear. Never change speed or pitch after recording; trim silences > 0.3 s instead. Follow its script_rules (punctuation, tashkeel on risky words, numbers as words, no … except max one per reel) and hook_rules.
- Normal reels: a natural two-friends conversation (one voices what the viewer thinks or reacts, e.g. Fadi: «استنّي، كيف يعني؟», the other explains; alternate who opens). Show who speaks (two bubble colours or name tags غيداء / فادي).
- Retention: frame 0 = hook text + strongest visual, spoken in the first 1.5 s; a loop opened in the first 5 s and closed at the end; a new visual every 1-2 s; a pattern break every 5-7 s; no intro, no dead air; ending loops back or ends on a cliffhanger. Never a black, empty or fading-in first frame.
- Hook variety: never the same hook formula two days in a row (shocking number · "you've been wrong" · question about your money · guess the company · price breakdown · story cold open · ranking).

## C. CAROUSELS
- Follow data/carousel-spec.md: 7-10 slides, a visual on every slide, a real example + the common mistake, a recap slide with the named rule, and FOLLOW US as its OWN separate last slide (same design every time). Never the follow call on a content or recap slide.

## D. SERIES AND FORMATS
- «شو ورا السعر؟» (What's behind the price?): where every dollar of a price everyone knows goes, as one stacked bar (rent, staff, ingredients/parts, platform fee, tax, profit); only sourced breakdowns or clearly labelled estimates «تقديرات تقريبية» with the source; rotate regions.
- Trend formats (max one per day): «2016 ضد 2026» (then vs now prices -> inflation; sourced or labelled estimates; question «إنت شو بتتذكر كان سعره بـ 2016؟»), «احزر الشركة» (3-5 clues, name revealed in the last second), «قيّم العرض» (do the math of a common offer live, score /10; never 'buy this', never name a bank or shop as bad).
- NAMED RULES: every lesson ends with a short memorable rule people can quote and tag (on the recap slide / end card).
- SERIES NUMBERING everywhere (كلمة بزنس #2, شو ورا السعر؟ #1, …) so people binge the profile.
- Covers: one brand look in the grid (same title position, max 5 words, one big number or icon, alternating grounds; no two same-colour covers side by side).

## E. «قهوة مرزوق» (PAUSED)
- PAUSED until data/series/APPROVED.md exists: no episode, no cast, no Marzouq cameo anywhere. Marzouq is a HUMAN character (assets/series/marzouq-human/), never a cup. The old names (K-o-b-i / كوبي, Finjan) must never appear anywhere.
- It is only a SMALL part of the page: once approved, max ONE episode a week (Sat 13:00), always as a TRIAL reel until it has proven itself, and it never takes care or quality away from the daily posts. Production standard: data/series/marzouq-production-spec.md. Roles and voices: config/voice.json series_roles + assets/series/marzouq-human/CAST.md (Fadi = Marzouq, Ghaida = حسّوبة Hassouba, Rabah = أم مرزوق). LOOK: 3D (spec section 9). EPISODE 1 = «محكمة أم مرزوق» in 3D (preview/marzouq-ep1-3d/), the version the owner built and chose; the 2D money-jar v4 is OUTDATED, never use it. EVERY EPISODE shows a REAL, FAMILIAR everyday money problem viewers have themselves (spec section 10). Episodes are 35-45 s, funny (3+ jokes), teach on the café board while the cost characters act it out (no jar), nothing covers text or faces, recurring cast from assets/series/marzouq-human/CAST.md (see sections 8 and 9 of the spec). Story first, then a real lesson block, then a cliffhanger.

## F. TRIAL REELS
- "trial": true on the reel item for experiments: Marzouq episodes (until proven), the FIRST use of any new format or trend format, and A/B hook tests. Daily core reels are normal. Trial reels get no story teaser. The nightly owner review compares trial vs normal reach and writes what it learns below.

## G. STANDING RULES
- Western digits only (1, 2, 3).
- Arabic editor pass before verified=true: re-read every Arabic line as a strict native editor (grammar, natural white Levantine, no mixed dialects, no machine-translation phrasing).
- SEARCH: first caption line = the main Arabic keyword people search + the English term once; "alt_texts" list (one short Arabic description per slide) on every carousel item.
- STORIES: posts/DATE/STORY/<item id>.jpg (1080x1920 teaser with the hook and «شوف البوست الجديد») for every non-trial post.
- AI LABEL: every reel caption carries «الأصوات مصنوعة بمساعدة الذكاء الاصطناعي».
- WEBSITE: docs/ is «قاموس احكيلي بزنس» (https://deebfiras2-hue.github.io/Ehkeeli/): add one page per term/company story each day (title, simple explanation, example, sources, link to the Instagram post, good title + meta description), link it from docs/index.html, keep docs/sitemap.xml and docs/robots.txt current; keep the design.
- Sunday quiz: feature the «تعليق الأسبوع» from data/ideas.md (username + comment) on the last content slide (before the follow slide).

## LESSONS FROM THE NUMBERS (written by the QC job and the nightly owner review; newest first, each with date + evidence)
- 2026-12-26 (QC, 8 posts, followers 2): reels reach 101-315, carousels 1-2 (all 4 carousels invisible). Avg watch: personal money problem 26.3 s (23 Dec, 10 interactions) > deal story 14.6 s > 50/30/20 rule explainer 9.3 s > welcome 3.6 s. Regions so far: Gulf 1, Egypt/pan-Arab 1, rest pan-Arab: too few posts to rank, keep the rotation. Rule: open every reel with the viewer's own money scene, not a rule or a definition; carousels stay secondary until followers grow. 26 Dec pre-flight: reel frame 0 bright with hook, -14.1 LUFS, Scribe matches script; carousel 10/10 slides OK.
- 2026-12-25 (owner review 22:15 UTC): followers 2 (no change). r1 فلوسك #1 (50/30/20): reach 112, views 130, 2 shares, 6 interactions, avg watch 9.4 s of 43 s (22%) after 4 h, vs 26.4 s on the 23 Dec المصاريف reel and 14.6 s on the 24 Dec deal reel: a generic rule explainer holds worse than a story about the viewer's own pain. Rule: open rule/formula reels with a personal scene (Fadi: «راتبي بيخلص يوم 15») and show the answer split only after 8 s; cut to 35 s. Cover (yellow, 50·30·20 + راتبك راح وين؟) checked: centred, readable inside 3:4, on brand; video frame 0 bright with hook (not black). c1 التقسيط: reach 1, views 3 (carousels still invisible). Website: docs/installments.html and docs/budget-50-30-20.html are live (200) but link only to the profile; rule: each page links the exact post permalink from queue.json. Community: no user comments or DMs yet (DMs still #200); first comments are natural white Levantine, no advice.
- 2026-12-25 (QC, 6 posts, followers 2): reels reach 100-315 (views 104-371), carousels reach 1-2. Avg watch: personal money problem 26.4 s (23 Dec, 10 interactions) > deal/company topic 14.6 s (24 Dec, reach 315, 4 interactions) > welcome 3.6 s. Rule: start with the viewer's own money problem, keep deal stories to the viewer's angle; regional balance stays (so far pan-Arab 2, Gulf 1, Egypt/pan-Arab 1: too few posts to rank regions). 25 Dec pre-flight: reel opening bright with hook at frame 0, -14.3 LUFS, Scribe matches script; one cosmetic note: reel frame 0 clips the left of the small line 'راتبك مثلاً 1,000$' under the counter in the 50/30/20 scenes (check overlap next time).
- 2026-12-24 (owner review, 22:15 UTC): followers 2 (+1). Reel r1 الصفقة #1 (استحواذ, أوبر/كريم): reach 257, views 321, 2 saves, 0 shares, 4 interactions, avg watch 14.0 s of 43.6 s (32%) vs 27.5 s on the 23 Dec المصاريف reel (reach 273). Same reach, half the retention: a company-deal topic holds less than a personal money problem. Rule: for deal/company reels open with the viewer's angle ("your taxi app was bought for 3.1B$, who got the money?") and cut to 30-35 s. Cover and frame 0 checked: readable, inside 3:4 crop, bright (not black). Carousel c1 (طلبات IPO): reach 1, views 6; story teasers posted on both. Comments: only the page's own first comments; no user replies yet, DMs still disabled by the owner setting (error #200), so ask the owner to re-enable.
- (24 Dec 2026, QC) Early data (4 posts, account is brand new): the 23 Dec 'المصاريف' reel is the best so far (reach 273, 10 interactions, avg watch 27.5 s) vs the 22 Dec welcome reel (reach 100, avg watch 3.6 s). Carousels reach 1-2 people so far: put the energy into reels and keep the hook in frame 0. Too few posts to draw firm conclusions; revisit after 14 posts.
- 2026-12-23 (owner review, 22:15 UTC): today's reel r1 (المصاريف, story format where Fadi brings his problem) got reach 168, views 220, 2 saves, 7 interactions and avg watch 35.1 s of ~42 s (83%), versus 2.9-3.5 s (6-8%) on the earlier welcome reel. Rule: keep this format (a concrete personal money problem + friend explaining, cover with one big word + English term) for the core reels and do NOT shorten it only to hit 30 s; the 30 s cap rule above is relaxed to 45 s for this format. The carousel (شو ورا السعر؟ #1) got reach 2, views 8 in 6 h: carousels get almost no discovery at 1 follower, so end every carousel caption with a pointer to the same-day reel and put the carousel hook on the story teaser. Cover checked: title centred, readable inside the 3:4 crop, frame 0 bright (not black). Followers = 1 (API).
- 2026-12-23 (QC): 2 posts so far, still too little data (reel reach 98, views 103, avg watch 3.5 s = 8% of 42 s; carousel 0 reach, followers 0 via API). Evidence-free for regions yet. Today's reel r1 runs 42 s, above the 30 s cap in the rule below; next reels: aim for 25-30 s and put the answer to the hook inside the first 8 s.
- 2026-12-22 (owner review): Reel avg watch time was 2.9 s of 48.2 s (6%) with reach 87; the carousel showed 0 reach/views 6 h after posting (insights may lag). Rules: welcome/intro reels max 20 s, the hook line must promise something concrete (a question or a number), not a greeting; keep every reel under 30 s until avg watch time passes 8 s.
- 2026-12-22 (owner review): the reel cover (1080x1920 yellow, title at y 1000-1230) survives the 3:4 grid crop and is readable; frame 0 is bright with the hook visible. Keep that layout. Account follower count reads 0 via API (new page): track reach and views, not followers, until the API reports a count.
- 2026-12-22 (owner review): the website has no page yet for today's term (الإيراد مقابل الربح); docs/ only has index and tools. The desk must add the term page before the next day's post. Only the first comment (by the page itself) exists on both posts; seed one question per post, but never count it as engagement.
- 2026-12-22: QC found the welcome reel faded in from black over its first 4 frames and fixed it. Rule: render frame 0 fully bright with the hook already on screen; never animate in from black or from transparency.
