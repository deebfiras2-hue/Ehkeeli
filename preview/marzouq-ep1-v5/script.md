# «قهوة مرزوق» · الحلقة 1 (v5): PREVIEW, not for posting

45.6 s, 1080x1920, 30 fps, -14.3 LUFS. Same script and voices as v4; line 12 was re-recorded so «قاعدة» is clearer, and the closing line is new: «إذا بدّك تعرف أكتر عن البزنس ومصطلحاته، تابعنا!» The end card shows @ehkeeli.business.

## Changed from v4 (owner feedback)
- The jar is gone. The lesson is on the café chalkboard: الإيراد stays 300$, costs are listed under it, الربح = -30$.
- The scene moves inside the café: board on top, characters below it. Nothing covers text, faces or the shop sign.
- Cost characters are full recurring characters (see assets/series/marzouq-human/CAST.md). New: أبو الإيجار, the landlord.
- The hook stays 2.5 s (was 0.8 s). Menu words and prices fit on the menu. Abu Shukri has feet and is no longer hidden behind the door.

## Checks
- Overlap check: 0 problems on 1369 frames (src/overlap.json).
- Speech-to-text of the final mix matches the script (src/final-audio-stt.txt); the tool only spells some dialect words differently.
- No frozen stretch over 1 s. The four one-frame jumps are the intended scene cuts.

## Weak points
- Nobody has judged the voices by ear yet, line 12 (about 0:32) most of all.
- Marzouq's head covers part of the shop sign when he jumps (picture over picture, about 2 s).
- The board is nearly empty for the first 3 s of the lesson.
