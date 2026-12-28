# «بهالمدينة…» — In this town trend test (PREVIEW ONLY, not queued, not posted)

1080x1920, 30 fps, 33.6 s. Narrator: Fadi (config/voice.json `fadi`, eleven_v4, settings unchanged, no speed/pitch change).
Original blocky three.js town + cast (code in `tools/series/town/`), no Roblox assets/UI/logo, no meme audio.
Music: new instrumental bed `assets/music/bouncy-1.mp3` (Eleven Music, made for this). SFX: repo pop/snap/whoosh/riser + own synthesised coin/boing.

## Final script (voice text; on screen each line starts «بهالمدينة…»)
| # | time | line | gag on screen |
|---|------|------|---------------|
| 1 | 0.0–5.8 | بهالمدينة، أوّل ما تقبض راتبك، بتقسمه قبل ما تصرف ولا قرش. | wide daylight street → push-in to the bank; a giant coin drops into the guy's hands, he throws it on a slicer, it splits into green/yellow/red wedges; chips **50 / 30 / 20** |
| 2 | 5.8–9.9 | بهالمدينة، ما حدا بيقول عن الإيراد إنّه ربح. | orbit at the shawarma shop: the owner jumps behind a pile of cash; «إيجار» «بضاعة» «فواتير» walk in, each carries a stack off; one brick left, sad owner |
| 3 | 9.9–15.4 | بهالمدينة، اللي بيشتري بالتقسيط، بيحسب المجموع، مش القسط. | push-in on the phone-shop poster «95$ بالشهر»; a calculator pops out «1,140$», a cash sign «كاش 1,000$»; chips **95$ × 12 = 1,140$** and **كاش 1,000$** |
| 4 | 15.4–19.7 | بهالمدينة، القهوة اليومية، بتنحسب بالسنة. | coffee kiosk: a «4$» cup grows into a mountain labelled «1,460$ بالسنة», the guy bounces off it, camera pulls back; chip **4$ × 365 = 1,460$** |
| 5 | 19.7–24.6 | بهالمدينة، اللي بيقلّك «حطّها عالحساب»، بتحطّله الفاتورة. | the cousin waves a sandwich and walks off; a giant «الفاتورة» falls from the sky into his hands (boing) |
| 6 | 24.6–28.8 | بهالمدينة، المصاري بتشتغل، وإنت نايم. | the guy asleep on a park bench (Zzz), a money plant grows and sprouts coins; small «معلومة، مش نصيحة» |
| 7 | 28.8–33.6 | وإنت، بأي مدينة عايش؟ | sunset; the whole cast waves on the street, crane back to the frame-0 camera (loops); «تابعنا @ehkeeli.business» |

Maths: 95 × 12 = 1,140 ✓; 4 × 365 = 1,460 ✓; 50 + 30 + 20 = 100 ✓.
Spelling re-read on screen: بهالمدينة… · البنك · موبايلات · بالشهر · شاورما · قهوة · السوق · إيجار · بضاعة · فواتير · كاش · الفاتورة · معلومة، مش نصيحة · تابعنا · all caption words as in the script (shadda kept: أوّل، إنّه، بيقلّك، حطّها، بتحطّله).

## QA
- Overlap check (tools/overlap_check.js) on 202 frames (every 5th, title/chips/captions/notes): **PASS** (`overlap.json`).
- No black frames; no still stretch > 1.5 s (ffmpeg blackdetect / freezedetect).
- Frames 0 / 0.5 / 1 s: wide sunny street with the bank, phone shop, shawarma shop, coffee kiosk and palms, title «بهالمدينة…»; the voice starts at 0.12 s, first caption at ~0.1 s, the camera already moving (`qa-f0.jpg`, `qa-f0.5.jpg`, `qa-f1.jpg`).
- Loudness −14.1 LUFS, peak −1.5 dBFS. Music 20 dB under the voice, sfx about 12 dB under (coin on «راتبك» at −19 so the word stays clear).
- Voice: lead/tail silence cut, every pause over 0.3 s inside a line cut to 0.25 s, no tempo/pitch change. There is a 0.75 s gag beat after each line (sfx + music, no dead air) so each gag can land.
- Scribe STT per take: r1–r4, r6, r7 = 1.00. r5 = 0.67, but only for spelling: Scribe writes بيقول لك / على الحساب / بتحط له for بيقلّك / عالحساب / بتحطّله, the same spoken words.
- Scribe on the **final mix**: score 0.918. One real miss: «راتك» for «راتبك» in line 1. The same take alone came back as «راتبك» (1.00), so the mix blurs the ب a little. The other differences are dialect spelling only.
  STT: بهالمدينة أول ما تقبض راتك بتقسمه قبل ما تصرف ولا قرش. بهالمدينة ما حدا بيقول عن الإيراد إنه ربح. بهالمدينة اللي بيشتري بالتقسيط بيحسب المجموع مش القسط. بهالمدينة القهوة اليومية بتنحسب بالسنة. بهالمدينة اللي بيقول لك حطها على الحساب بتحط له الفاتورة. بهالمدينة المصاري بتشتغل وأنت نايم. وأنت بأي مدينة عايش؟

## Honest verdict and weak points
Is it as good as the viral originals? Close in format, not yet in polish. The town is bright, readable and clearly "blocky toy town",
the gags are visual and on time, and every rule has a new camera move. Would a stranger watch to the end? Probably for rules 1, 3 and 4
(the coin split, the calculator and the cup mountain are the strongest moments). Weak points:
1. Rendering is plain (no ambient occlusion, bloom or colour grade; SwiftShader CPU render), so it looks flatter and more "default" than the best originals.
2. The acting is stiff: arms swing on a single hinge, no squash/stretch on most moves, and walk cycles are basic.
3. Rule 6 (sleeping on the bench) is the weakest shot: lying on his side, the guy reads as a blue block at phone size.
4. Rule 2: the takers' name tags («إيجار» «بضاعة» «فواتير») are small and hard to read; on-screen chips would help.
5. In the mix, «راتبك» is a bit soft (see STT). A louder take or a later coin hit would fix it.
6. The gap after each line (0.75 s, filled with sfx) is wider than the 0.3 s silence rule, on purpose so the gags land. Tell me if you'd rather it went tighter.
7. Rule 3 is busy: poster, calculator, cash sign and chips all show at once.
Next steps: an AO/bloom pass, a better sleep pose (or a hammock gag), chips for rule 2, and a tighter rule 3.
