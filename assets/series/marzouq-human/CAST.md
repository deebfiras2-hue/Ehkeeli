# «قهوة مرزوق» cast: reusable characters

These characters come back in later episodes. Always draw them from the shared files below, never redraw or restyle them inside an episode. Picture: `cast-v5.png` (made by `tools/series/v5/cast_sheet.js`).

| Character | Who | Voice | Draw with |
|---|---|---|---|
| مرزوق | café owner, dreamer, loves money | Fadi | `RIG.marzouq(p)` |
| حسّوبة | smart best friend, deadpan, always has her calculator | Ghaida | `RIG.hassouba(p)` (`calc`, `chalk`: 'L' or 'R') |
| أم مرزوق | his mother, sold her gold for the café; also the judge | Rabah, loud and bossy (since v8) | `RIG.mother(p)` (`bag: 1`; as judge `robe: 1, wig: 1`; `angry` 0..1; `propR`) |
| أبو شكري | shawarma neighbour, laughs at everything | silent for now | `RIG.abuShukri(p)` (`laugh`, `shawarma`) |
| أبو الإيجار | the landlord, appears whenever rent is due | Khaled, smug | `RIG.landlord(p)` (`grin`, `keys`) |
| شوال البنّ | greedy coffee sack = cost of coffee | Shami, sarcastic | `PROPS.sack(...)` |
| غيمة الكهربا | grumpy storm cloud = electricity bill; switches the lights off | Khaled, angry | `PROPS.bolt(...)` |
| كاسة الشاي | broken tea glass = breakage / surprise costs | silent | `PROPS.teaGlass(...)` |
| الزباين | customers | silent | `RIG.person(i, p)` |

Every person uses the same pose object: `x, y` (feet), `k` (size), `la`/`ra` (arms, use `RIG.ik`), `face` (`RIG.ex('happy')` ...), `look`, `turn`, `tilt`, `jump`, `walk`, `breath`, `blink`, `talk`. Tween poses with `RIG.kf`.

## 3D cast (owner chose 3D, 22 Dec 2026)
New episodes use the 3D versions in `tools/series/3d/blender/cast.py`: `marzouq()`, `hassouba()`, `judge()` (أم مرزوق), `landlord()`, `sack()`, `cloud()`, `teaglass()`; rooms and props in `sets.py`. Same voices as above. Not made in 3D yet: أبو شكري and the café itself. The table above is the 2D version.

## The board (lesson scene)
`board.js` writes on the café chalkboard (`WORLD.interior()`):
- `BOARD.ledger({...})`: money in, costs, what is left. Change the rows and numbers for a new episode.
- `BOARD.rule({...})`: the «قاعدة مرزوق» card.

Layout inside the café: the board owns the top; Marzouq stands on the right, Hassouba on the left, cost characters in the middle. Everybody stays below the board and nothing covers its text.

## The courtroom «محكمة أم مرزوق»
`court.js` (`COURT`): `room()` + `bench()` + `dock()` + `audience()`, the evidence board wall `wall()` (board in the same place as the café), `cage()`, `gavel()`, and the punishment kitchen `kitchen()` + `kitchenFront()` + `plate()`.
