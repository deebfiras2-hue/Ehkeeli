# Voice test (samples only, NOT for posting)

Text: version B (diacritics on ذَهَب، إِمّه، فِنْجان، صَنْدوق، إِيراد، رِبْح), used for all 6 samples. Version A (no diacritics) was not rendered. Round-trip check: ElevenLabs Scribe v1 (ara). "Word errors" = words differing from text A after stripping diacritics/punctuation (out of 33). No speed-up or music applied after generation.

| file | voice | gender | accent | model | settings | STT word errors | mispronounced / notes | opinion (from transcript only, I cannot hear audio) |
|---|---|---|---|---|---|---|---|---|
| 1-ghaida-v2.mp3 | Ghaida (Wim44P0dU9HtjyzNnFsv) | F | Syrian | multilingual_v2 | stab .45, sim .8, style .3, boost, speed 1.15 (config/voice.json) | 2 | عالصندوق heard as "على الصندوق" (MSA-ised); ذهب/إيراد/ربح/فنجان all correct | Current reference. Words correct, but the v2 model tends to be flatter. Judge by ear. |
| 2-ghaida-v4.mp3 | Ghaida | F | Syrian | eleven_v4 | stab .5, sim .75, style 0, boost, speed 1.05 | 3 | عالصندوق -> "على الصندوق"; تلاتمية -> "تلاتميت" | Same voice on the newer model, should sound more natural. Check by ear. |
| 3-ghaida-v3.mp3 | Ghaida | F | Syrian | eleven_v3 | stab .5, sim .75 (speed/style/boost not accepted by v3 path or ignored) | 3 | "عالصندوق" garbled to "عصّن دس"; تلاتميت | Worst on the tricky word. Likely most expressive but riskier. |
| 4-fadi-v4.mp3 | Fadi - Lebanese Conversational (oJQlz7pz2yWd7MRmDUXm) | M | Lebanese/Levantine, young | eleven_v4 | stab .5, sim .75, style 0, boost, speed 1.05 | 3 | عالصندوق -> "على الصندوق"; تلاتميت | Male option, young and conversational. Words fine. |
| 5-laloosh-v4.mp3 | Laloosh - Upbeat Arabic Reels Voice (zAHOVUiYXuxggpSljiCQ) | F | Lebanese/Levantine, young | eleven_v4 | same | 0 | None. Perfect transcript, including عالصندوق and تلاتمية | Best on accuracy, and "upbeat reels" suits the page. My pick to hear first. |
| 6-salma-v4.mp3 | Salma - Positive, Professional and Warm (a1KZUXKFVFDOb33I1uqr) | F | Lebanese/Levantine, young | eleven_v4 | same | 3 | عالصندوق -> "على الصندوق"; تلاتميت | Warm and professional. Words fine. |

Notes
- All 6 transcripts got ذهب, إمّه, فنجان, إيراد, ربح right, so the diacritics fixed the key words. The remaining diffs are عالصندوق and تلاتمية/تلاتميت, which are dialect spellings that STT normalises, so they are not necessarily mispronounced.
- Voices 4-6 were added to the account library. config/voice.json is unchanged. The ElevenLabs shared library has no male voice that is Levantine, young and top-ranked besides Fadi. Khaled Alnajjar (Palestinian, middle-aged, drMurExmkWVIH5nW8snR) is an alternative.
- Final choice is by ear.
