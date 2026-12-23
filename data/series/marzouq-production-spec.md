# «قهوة مرزوق» Production standard (owner, 22 Dec 2026). Every episode must meet ALL of this

The owner rejected two pilots. v2 problems to fix: poses popped from one to the next (no real animation), static scenes, the bill was just a flat strip, visuals did not act out the story, Arabic mispronounced, lesson too thin. Goal: a reel people recognise as "their" world, enjoy, learn from, and follow for the next part.

## 1. Animation: smooth, alive, cinematic
- Every movement is TWEENED with easing (ease-out for arrivals, ease-in-out for moves, overshoot/back for pops). Never jump between poses; morph or cross-fade over 4-8 frames.
- Characters are always alive: breathing (1-2% scale loop), blinking every 2-4 s, head tilts, weight shifts, hand gestures on stressed words, lip movement that follows the voice loudness (open/half/closed), eyes that LOOK at what matters (the money, the bill, Lulu).
- Squash and stretch on jumps and surprises; anticipation before big actions (a small dip before the jump).
- Camera: slow push-ins on emotional moments, quick zoom-punch (110% in 4 frames) on reveals and numbers, gentle pan between characters, slight handheld drift on drama. Never a frozen frame longer than 1 s.
- Transitions between scenes: whip-pan, match cut or iris; no hard empty cuts.

## 2. Act out the story: every sentence has its own visual
- Storyboard first: one line of script = one visual beat. Write it into script.md as a table (time, line, what we SEE).
- The visual shows exactly what is said: gold, then the mother's hands hand it over (gold glints with sparkles), shutter rolls up with motion blur, customers queue and step forward one by one, cups slide across the counter with steam, the cash drawer pops open and coins jump, the number rolls up 0 → 300 with ticks.
- THE BILL (signature gag, must be great): the doorbell rings (bell shakes), an envelope slides under the door, Marzouq opens it, the paper starts unrolling… it keeps unrolling down the stairs, out of the frame, the camera follows it down the street (2-3 s), lines of costs flash on it (إيجار، كهربا، بن، رواتب) with prices, paper flutters with a curl at the end. Marzouq's jaw drops, sweat drops pop, his apron droops. Paper-rustle and comedic "boing" sfx, music cuts to silence for 1 beat, then the cliffhanger line.
- Emotions are big and readable: joy = jump + confetti; panic = shake + sweat; thinking = hand on chin + thought bubble.

## 3. Familiar Arab world (people must recognise their street)
- The café looks like a real neighbourhood Arab café: a dallah and Turkish-coffee pots, tea glasses (istikan), a hand-painted Arabic sign «قهوة مرزوق», string lights, plastic chairs outside, a neighbour's falafel/shawarma shop next door, a balcony with laundry and plants, a cat on the step, a motorbike passing. Warm sunset light on day 1, evening lights at closing.
- Small details that make Arabs smile: the mother says «الله يوفقك يا ابني», a customer counts coins, the mother's gold wrapped in a cloth handkerchief, «تفضّل» on the door.
- Region-neutral: nothing that marks one country only; never flags, politics or religion.

## 4. Teach for real (in every episode)
- After the story hook, a clear LESSON block (~15-20 s) by Lulu: the term in Arabic + English, a one-sentence definition, the simple formula on screen with the episode's own numbers (e.g. 100 فنجان × 3$ = 300$ = الإيراد), why it matters / the common mistake, and the named rule «قاعدة مرزوق: …» on a card people can screenshot.
- Numbers animate in like a whiteboard: each part of the formula appears on its beat.

## 5. Sound
- Voice: only the voice the owner chooses in preview/voice-test (no speed-up after recording; diacritics on tricky words; regenerate any chunk with a wrong word).
- Music follows the mood: warm and bouncy for the opening, playful for the lesson, a stop/silence before the bill, a tense sting on the cliffhanger. 18-22 dB under the voice.
- SFX on every action (shutter, steps, cups, coins, cash drawer, doorbell, paper unrolling, crowd murmur) ~12 dB under.

## 6. Make them follow
- Frame 0 is the most dramatic moment with the hook on screen.
- Cliffhanger ends on a question about Marzouq (never about a term), then «الحلقة الجاية يوم …» and the series card «قهوة مرزوق · الحلقة N».
- Caption ends with a question people want to answer (e.g. «لو كنت مكان مرزوق، كنت بتبيع الذهب؟ 👇»).
- Series look stays identical every episode (same characters, café, title card, colours) so people recognise it instantly in the feed.

## 7. QA before anyone sees it
- 16-frame contact sheet + frames at 0, 0.5, 1 s; scrub every beat against the storyboard; check smoothness (no pose pops), the bill sequence, captions in sync, Arabic right to left.
- Speech-to-text of the final audio must match the script word for word.
- Length 40-55 s. Honest weak points written in script.md.

## 8. UPDATE 22 Dec (owner feedback on v3: "not the best"; wants it funnier, more educational, friendly, viral; no words over each other)
- LENGTH: 35-45 s per episode, never more. Cut words, never speed up.
- FUNNY: every episode has at least 3 jokes/comic beats (a funny line, a sight gag, a running gag) and big cartoon reactions (jaw drop, sweat, forehead slap, eyes popping). Friendly and warm, never mean. Characters react to each other like real friends and family.
- (Replaced by section 9: the board is back.) EDUCATIONAL WITHOUT A CLASSROOM: no chalkboard scenes. Teach through a funny visual metaphor inside the action (e.g. the money jar that fills with revenue, then cost hands take money out until only the profit, or the loss, is left), with the numbers animating on the objects themselves. One clear lesson, one named rule.
- NAMES (owner asked for funny, typical names): مرزوق (Marzouq, the café owner, Fadi's voice); «حسّوبة» Hassouba (his smart best friend who counts everything; replaces the working name Lulu; Ghaida's voice); «أم مرزوق» (his mother, Ghaida, softer); recurring later: «أبو شكري» (the shawarma neighbour who always gives terrible advice; can appear silently as a sight gag until he has a voice) and «مستر تشينو» (manager of the rival chain café). Never write the old working names.
- LAYOUT ZONES (no text over text, ever): top zone (y 120-420) for the hook/title or one label; middle zone for characters and action; captions only in the bottom zone (y 1330-1500); speech bubbles only in the middle zone, never touching captions or each other; max 2 text elements visible at the same time. Numbers on objects (the jar, the bill) count as the middle zone.
- AUTOMATED OVERLAP CHECK: for every frame you render, read the bounding boxes of all visible text elements in the page (getBoundingClientRect) and fail the render if any two intersect or any text leaves the 1080x1920 frame or the safe area; fix the layout and re-render. Report the check result in script.md.
- VOICE ACTING: short lines, natural interjections (يا حرام، شو هاد؟!، يا إمي…); if the model supports audio tags use at most 2 per episode (e.g. a gulp, a laugh) and never show them in captions.

## 9. UPDATE 22 Dec (owner feedback on v4). This overrides section 8 where they differ
- THE BOARD IS BACK: the lesson happens on the café chalkboard, not on a money jar (the owner liked the board, not the jar). Use assets/series/marzouq-human/board.js. Keep it fun: the cost characters burst in and take the money while Hassouba writes.
- Revenue never changes on screen: الإيراد stays 300$, the costs are listed under it, and only الربح shows what is left. Never let a "Revenue" number go down as costs are paid.
- NOTHING COVERS ANYTHING: the board owns the top, people and cost characters stand below it, captions sit low in the middle. No text over text, faces or the shop sign (render.js checks all three on every frame).
- The hook stays on screen for at least 2 seconds.
- THE CHARACTERS ARE RECURRING: draw every one from the shared files; see assets/series/marzouq-human/CAST.md. Never restyle them per episode.
- ENDING (owner): always say «إذا بدّك تعرف أكتر عن البزنس ومصطلحاته، تابعنا!» and show «تابعنا» with @ehkeeli.business. Since v6 Marzouq says it inside the story (no separate still end card).
- STORY, episode 1 (owner chose, v8, replaces v1-v7): «محكمة أم مرزوق». The mother is the judge, Hassouba the lawyer, the costs are witnesses who take their share, verdict guilty, he washes dishes and says the follow line. No narrator.
- (old, v7) OPENING, episode 1: Marzouq asks the viewer a question («احزروا، قدّيش ربحت؟»), not the v6 chase. The mother's gold flashback sits right before she arrives.
- SINCE v6: cost characters talk (voices in CAST.md, chosen by the owner); cut to close-ups on whoever talks or reacts; no shot stays still for long.
- LOOK (owner, 22 Dec 2026, overrides the 2D look): the series is 3D, made with `tools/series/3d/blender/` (see its README). All rules above on text, board, sound and ending still count. Plan about 3 hours of render time per 45 s.

## 10. UPDATE 23 Dec (owner): FUNNY + REALISTIC + FAMILIAR
- Every episode is built on a REAL problem ordinary Arabs and small shop owners actually have, so the viewer thinks «آه، هاي مشكلتي!» and follows to see more. The comedy is exaggerated; the problem itself is true to life.
- Problems people live: friends and family who never pay («حطّها عالحساب»), discounts for everyone, mixing personal and shop money, selling more but earning less, forgotten small daily costs, buying stock on credit, rent going up, a competitor cutting prices, pricing too low out of shyness, salary gone before the month ends, instalments that cost more than cash.
- Familiar details: the neighbour, the cousin asking for a favour, tea glasses, the generator/electricity bill, WhatsApp orders, the mother's opinion. Settings everyone knows across the Arab world (no single country).
- The lesson is the real fix for that problem, explained simply on the board, with one named rule.
- Before writing an episode, write one line: «المشكلة اللي رح يعرف حالو فيها المشاهد:». If no real person has that problem, pick another.
