# Real-footage style test (PREVIEW ONLY, not queued, not posted)

Two 9:16 reels in the faceless business-story format: real stock footage, a cut every 0.7-2.2 s, one narrator, big word-by-word captions, number cards, music bed and a whoosh on every cut.

| | ex1-popcorn.mp4 | ex2-ikea.mp4 |
|---|---|---|
| voice | Fadi (eleven_v4, config/voice.json, settings unchanged) | Ghaida (same) |
| length | 32.3 s | 34.9 s |
| shots | 20 (shortest 0.68 s, longest 2.01 s) | 20 (1.24-2.2 s) |
| term | هامش الربح, Profit Margin | الشراء الاندفاعي, Impulse Buying |

## Ex 1, «ما كنت بتعرف»: popcorn (Fadi)

Hook line on screen 0-2.5 s: **السينما ما بتربح من الفيلم!**

Voice text:
> السينما ما بتربح من الفيلم. بتربح من هاد. والسبب مش اللي بتفكره. من كل تذكرة، تقريباً نصّ المصاري بيروح للاستوديو. بس سطل البوبكورن الكبير؟ كلفته تقريباً دولار واحد. وبينباع بتمانية دولار. وهيك، تقريباً أربعة وتمانين بالمية من سعر الأكل والمشروب بيضل ربح. يعني الفيلم هو الطُّعم، والبوبكورن هو البزنس. هاد اسمه هامش الربح، Profit Margin. مش المهم قديش بتبيع، المهم قديش بيضلّ معك. إنت بتشتري بوبكورن بالسينما؟ احكيلنا، وتابعنا.

Beats on screen: **50%** (share of ticket money to the studio, approx.), **$1** (cost of a large bucket, approx.) then **$8** (selling price), **84%** (profit on food and drink, approx.). Twist: the film is the bait, the popcorn is the business. Question: «إنت بتشتري بوبكورن بالسينما؟»

Fact sources (all stated with تقريباً):
- Studio share ~50%: AMC 10-K filings: film exhibition costs were 54.0% (2015) and 52.9% (2014) of admissions revenue (https://www.sec.gov/Archives/edgar/data/0001411579/000104746916010880/a2227280z10-k.htm). In 2020-21 the share was lower at 43-45% (https://www.sec.gov/Archives/edgar/data/1411579/000155837022002577/amc-20211231x10k.htm). Marketplace says the same thing: studios take the bulk of ticket money (https://www.marketplace.org/2014/08/04/why-does-popcorn-movies-cost-so-much).
- Large bucket costs about $1 and sells for about $8: Yahoo, "Just how big is the markup on movie theater food?", says raw goods cost about $0.90 against an average price of $8.15 (https://www.yahoo.com/movies/just-how-big-is-the-markup-on-movie-food-87128526582.html). ABC News says the popcorn costs cents and the bag 22-35 cents (https://abcnews.go.com/blogs/lifestyle/2014/03/what-does-a-trip-to-the-movies-really-cost-you-2/).
- ~84% margin on concessions: AMC 10-K: food and beverage costs were 16.2% of F&B revenue in 2018 and 2019, so about 84% is left (https://www.sec.gov/Archives/edgar/data/1411579/000141157920000027/amc-20191231x10k.htm). The Hustle's analysis of Cinemark 2018 figures also gets 84% (https://thehustle.co/why-is-movie-theater-popcorn-so-outrageously-expensive).
- Caveat: 84% is gross margin (revenue minus food cost). Staff and rent still come out of it. The voice says «بيضل ربح» ("stays as profit"), which simplifies this. It is defensible as "margin", but a strict reader could object.

## Ex 2, IKEA maze (Ghaida)

Hook line on screen 0-2.5 s: **إيكيا متاهة عن قصد!**

Voice text:
> إيكيا مش متاهة بالغلط. هي متاهة عن قصد. والسبب مش اللي بتفكره. في طريق واحد بس، بيمرّقك على كل قسم. باحث بجامعة لندن لقى إنه تقريباً ستين بالمية من المشتريات ما كانت مخطّطة. هالخدعة اسمها تأثير غروين. على اسم مصمّم أول مول مسكّر بأمريكا، سنة ألف وتسعمية ستة وخمسين. والمفاجأة؟ غروين نفسه تبرّى من المولات بعدين. هاد اسمه الشراء الاندفاعي، Impulse Buying. آخر مرة اشتريت شي ما كنت ناويه؟ احكيلنا، وتابعنا.

Beats on screen: **1** (one path through every department), **60%** (purchases not planned), **1956** (Gruen's first enclosed US mall). Twist: Gruen himself later disowned malls. Question: «آخر مرة اشتريت شي ما كنت ناويه؟»

Fact sources:
- ~60% unplanned: Prof. Alan Penn (UCL) studied IKEA's north London store; reported by RetailWire, "Prof calls IKEA layout tortuous", 27 Jan 2011 (https://www.retailwire.com/discussion/prof-calls-ikea-layout-tortuous/), and by Bumbee Labs, "The Gruen effect: the architecture of the unplanned purchase" (https://bumbeelabs.com/insights/gruen-effect-store-design/). IKEA disputed Penn's conclusions. This is one researcher's estimate from one store, so the voice says تقريباً and "a researcher found".
- One-way path and the Gruen effect: The Hustle, "How Ikea tricks you into buying more stuff" (https://thehustle.co/how-ikea-tricks-you-into-buying-more-stuff), and Bumbee Labs (above).
- Victor Gruen designed Southdale Center (Edina, Minnesota, opened 1956), widely called the first fully enclosed shopping mall in the US. In later life he disowned what malls became (his 1978 London speech). Both facts are well documented. I did not fetch a separate source for them in this run, so check before posting.
- Naming note: the term is more often "Gruen transfer"; "Gruen effect" is also widely used. We say تأثير غروين.

## QA results

| check | ex1 | ex2 |
|---|---|---|
| tools/overlap_check.js (every 3rd frame) | PASS, 323 frames | PASS, 349 frames |
| blackdetect (d 0.1, pix_th 0.10) | 0 black segments | 0 black segments |
| loudness (integrated) | -14.1 LUFS, peak -2.7 dBFS | -14.0 LUFS, peak -2.7 dBFS |
| format | 1080x1920, 30 fps, no bars (cover-crop) | same |
| frame 0 | bright footage, hook line and first caption visible | same |
| stills / Ken Burns | none used (all clips are moving video), so no still lasts more than 2 s | same |
| music | add_music.py: 14 dB under the voice in pauses plus about 8 dB sidechain duck while speaking, so about 20-22 dB under (by design; not measured separately) | same |
| ElevenLabs Scribe vs script | 83.1% word match | 78.6% word match |

STT differences are almost all spelling, not wrong words. Scribe writes popcorn, studio and business in Latin letters and numbers as digits (84%, 8, 1956, 60%), and splits احكيلنا into احكي لنا. Real differences: in ex2, غروين is heard as «گرين» (close to the German pronunciation, acceptable), and ناويه as «ناوي», so the final ه is weak in Ghaida's read. فيه/في and بمرقك/بيمرقك are dialect variants.

Spelling pass (on-screen text): I re-read every caption and card. Tashkeel is stripped from captions on purpose, except tanween in تقريباً. «تبرّى» is the spoken Levantine form; the MSA form is «تبرّأ». A strict editor might want تبرّأ on screen.

Changed during QA: the hook box covered faces in the first shot, so I moved it down to y 820. The first cut ran 36 s and 42 s, so I tightened both scripts. One ex2 shot had a shop's brand sign («TABAK») in view, so I swapped it for shopping carts. Tanween restored in تقريباً.

## Would a stranger stop and watch to the end? Honest weak points

- Ex1 is the stronger one. The hook contradicts what people believe, the couple with popcorn is a real, warm opening shot, and the $1 → $8 → 84% build gives a reason to keep watching. I think it would hold people better than the cartoon reels did.
- Ex2's hook names IKEA, but we can't show IKEA, so the footage is generic furniture showrooms and malls. That gap shows. The big pages use footage of the actual place.
- Stock footage limits: Pixabay's cinema footage is thin (no real crowded auditorium shot; one couple clip is used 4 times in ex1). Several popcorn shots are raw kernels in a pan, not cinema popcorn. Ex2 reuses mall and escalator shots. Pexels was blocked (403) and Mixkit rate-limited us (429), so everything is from Pixabay.
- No camera moves or punch-ins on cuts, and no sound design beyond the whoosh. The big pages often add a zoom punch on each number and a riser before the twist.
- Captions are 3 words max and readable, but every group looks the same. A size or colour accent on the key word of each beat would add punch.
- The number cards sit in the middle of the frame and can cover the subject (the 84% card over the cash).

## AUDIO FIX 28 Dec

Owner: "both have a NOISE in the background". The cause: build.py put whoosh.mp3 on every cut (20+ times in 30 s, which sounds like constant hiss) over a bed with strong low rumble. Both reels are re-rendered with the same scripts, the same footage list and the same voices. The voice was regenerated with tools/tts.py and config/voice.json, with speed and pitch unchanged.

What changed (tools/footage/build.py):
- No sfx on cuts. There are exactly 2 accents per reel: a soft pop (0.45 s) on the big number (ex1 84%, ex2 60%) and a short riser (0.9 s) ending on the twist (ex1 «يعني الفيلم», ex2 «والمفاجأة»). Each one is band-limited to 150 Hz-9 kHz and set 20 dB under the voice.
- Music: ex1 uses curious-1, ex2 uses neutral-1. I measured them as the cleanest beds in the library: below 100 Hz they are 31 and 28 dB under the bed, and above 9 kHz 58 and 68 dB under. (By comparison, tense-1 and upbeat-1 are only 3-4 dB under in the low end.) Each bed is high-passed at 150 Hz and low-passed at 9 kHz (4-pole), uses a static gain with no dynamic normalising, has a sidechain duck and fades in and out over 0.3 s. build.py drops the music if the filtered bed still has rumble or hiss.
- Voice: high-pass at 70 Hz and a static gain to -14 LUFS. De-ess was not needed (the sibilance measure is under the threshold). The old loudnorm (dynamic) was removed because it lifts the floor in pauses.
- Number cards moved to the top third (y 150-640), so they no longer cover the subject. tools/overlap_check.js passed: ex1 330 frames, ex2 350 frames.
- New audio QA: tools/footage/audio_qa.py, run by `tools/footage/qa.sh REEL contact.jpg preview/realfootage-test/stems/exN`. Stems are in preview/realfootage-test/stems/ (exN-voice/music/sfx.flac at final gain, plus exN-audio.json).

| audio QA | ex1-popcorn | ex2-ikea | rule |
|---|---|---|---|
| (a) voice pauses > 0.25 s | 9, all PASS | 15, all PASS | < -50 dBFS, or music alone (within 1 dB) |
| (a) loudest pause (music bed only, deliberately audible) | -33.6 dBFS | -33.9 dBFS | |
| (a) noise floor (voice+sfx in pauses) | -73.0 dBFS | -72.5 dBFS | < -60 |
| (b) sfx events | 2 | 2 | <= 2 |
| (c) mix below 100 Hz vs voice | -16.4 dB | -32.1 dB | <= -10 |
| (d) mix above 9 kHz vs mix | -21.1 dB | -18.7 dB | <= -12 |
| music under voice while speaking | 38.9 dB | 39.0 dB | >= 24 |
| loudness / true peak | -14.2 LUFS / -1.2 dBTP | -14.1 LUFS / -1.3 dBTP | -14 / <= -1 |
| blackdetect, format | 0, 1080x1920 30 fps | 0, same | |
| length | 33.0 s | 34.9 s | |

Note: the pauses are very short (silences over 0.3 s are trimmed), so the bed is audible only in about 0.25 s gaps, at about -34 dBFS. If the owner still hears it, set `"no_music": true` in the spec and rebuild for a voice-only mix. The STT check was not re-run on the new voice takes.
