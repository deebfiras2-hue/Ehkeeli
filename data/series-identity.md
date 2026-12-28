# Series identities (data/lessons.md rule 10). Same every episode, so people recognise the series in 1 second.

## «غرفة المستثمرين» (The Investor Room), flagship term-teaching series (rule 13). Written 28 Dec 2026 with episode 1.
- SLOTS: Mon r1 + Wed r1 18:00 UTC (from Wed 30 Dec). Ep 1 = Mon 28 Dec r1 (trial).
- ORIGINAL ONLY: our own drawn cast and set. Never a real investor's face/name, never any TV show's name, logo, music or footage.
- CODE: tools/investor_room.js (cast SVGs, set, desk, maamoul-style pie(), runtime IR.anim). Episode 1 build: posts/2026-12-28/src-ir1/ (lines.json, gen.py voices + Scribe best-of-3, combine.py, mouth.py, reel_spec.js, mix.py, cover.js). Copy that folder for the next episode.
- SET: dark studio, Ink #1B1A2E ground with faint slats, three warm Marker #FFD23F spotlight cones on three tall chairs behind a desk with a Marker top edge; the founder stands in front on a lit Marker floor mark.
- CAST (voices from config/voice.json, exact settings, never sped up or pitched):
  - «أبو فيصل»: tough Gulf investor, white ghutra + black agal, thobe, beard, stern brows; always asks the number question. Voice: khaled. Sits in the MIDDLE.
  - «مدام نادين»: sharp brand expert, bob hair, Drop-red blazer, black glasses, raised eyebrow; makes the counter-offer. Voice: ghaida. Sits RIGHT.
  - «الأستاذ حمدي»: Egyptian, round face, moustache, round glasses, Rise-green suit, Marker tie; one short one-liner per episode (no Egyptian voice available, so keep him to ONE short line). Voice: shami. Sits LEFT.
  - FOUNDER: new each episode, nervous, relatable small business (ep 1: «سامر», home maamoul, Marker apron, tray of maamoul). Voice: fadi. founder({apron, hair, skin}) changes the look.
  - NARRATOR: غيداء (the page host from tools/characters.js), voice ghaida; lives in the "narrator corner": a Paper #FAFAF7 grid world with a Marker strip, next to the studio in the same continuous world.
- SIGNATURE: the investor's tense question with a push-in + soft heartbeat (and a pulsing red vignette) -> FREEZE FRAME: flash, record scratch (music cuts), the stage desaturates, Paper frame border, chip «⏸ غرفة المستثمرين · #N» -> whip pan to the narrator corner, Ghaida turns to camera: «استنّى… شو يعني <Term>؟» -> explanation with the founder's own numbers in the corner (curious music bed) -> whip back, colour returns, the stage unfreezes, the investors react, offer card -> end card question «لو إنت <founder>، بتقبل؟ اكتب آه ولا لا» + «تابعنا @ehkeeli.business»; last frame = the wide shot of frame 0 (loop).
- TEXT RULES: max 2 text elements at once (caption + ONE top-zone card/chip, y 120-480); captions y 1362-1490, Marker pill = narrator, Paper pill = characters, 2-4 words; numbers >= 80 px in Baloo Bhaijaan 2, next to words; the formula appears once. Hook (frame 0) = two lines top + series tag chip in the caption zone; no caption during the hook and the end card.
- SERIES TAG: «غرفة المستثمرين · #N» (Marker pill, Ink text).
- COVER: Ink studio, the founder's sweaty close-up, Marker title box (max 3 words, e.g. «قيمة شركتي؟») at y 1000-1230, Paper tag chip under it; inside the 3:4 crop.
- SOUND: tense-1 bed on the stage, cut by the scratch, curious-1 under the explanation; music ~20 dB under the voice, sfx ~12 dB under, master -14 LUFS (mix.py).
- CAPTION: line 1 = «<Arabic term> (<English>)» + hook; 2 short lines; «لو إنت <founder>، بتقبل؟ آه ولا لا 👇»; «معلومة، مش نصيحة مالية»; «الأصوات والرسوم مصنوعة بمساعدة الذكاء الاصطناعي»; #احكيلي_بزنس #غرفة_المستثمرين + 1-3 topic tags.
- EPISODES: #1 Valuation (28 Dec 2026, سامر, maamoul: 50,000$ for 10% = 500,000$; counter 50,000$ for 25% = 200,000$). Next terms (rule 13 order): Equity, Revenue vs Profit, Margin, Royalty, Burn rate, Break-even, CAC, ...
