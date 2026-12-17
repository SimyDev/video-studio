# Notes: 2026-12-17_is-shedeur-sanders-the-next-brock-purdy

**House film:** `videos/sports/_house-hyper` (hyper kit)
**Look:** D, Varsity patch (`looks/v1-3/d`), its `look.py` copied in unchanged; `world.js` started from the still's.

**The idea:** every number is sewn onto a varsity jacket: chenille numbers in felt borders, names in satin script, wins as chenille stars, the rest in felt, thread and pin-back buttons.

## Versions

### v1 (2026-12-17)
Built from the 11-row scene list, row by row, 68.3 s, 11 shots, nothing cut from the recording. Stats check off (`data/unchecked`).

The world: Shedeur's brown jacket, Brady's (navy, red and silver) and Purdy's (scarlet and gold), lit by one lamp from the upper left. The camera moves over the jackets and whips between shots, with motion smear.

| # | Shot | What it shows |
|---|---|---|
| 1 | hook | The picked still: 144 in chenille, "Shedeur" in satin, the felt strip, and the THE NEXT PURDY? button. This is the thumbnail. |
| 2 | hot | Close on the cream leather sleeve: a round felt patch, 81% counting up while a satin ring is sewn 81% of the way round, with "2 starts in" stitched under it. |
| 3 | slide | The left panel. "Sanders" in satin, a TOP 5 button by the collar, then an orange thread runs all the way down the jacket to ROUND 5 at the waistband. |
| 4 | rookie | The sleeve at an angle with its cuff and a woven ROOKIE SEASON · 2025 label: 7 chenille stripes for touchdowns, 10 felt stripes for interceptions. |
| 5 | brady | Brady's navy jacket. A SEEN THIS BEFORE? button, then 199 sewn on with "Brady" in satin, then RECORD AS A STARTER: 11-3 with 11 stars and 3 empty outlines. |
| 6 | purdy | Purdy's scarlet jacket. "Purdy", then the camera sinks to 262 ("dead last") and comes back up for the TOOK OVER WEEK 13 and SAME AS SHEDEUR buttons, 5 gold stars and 5-0. |
| 7 | now | Back on his chest, then down past the patch ("went down"): 2 footballs with a star each, 2 STARTS · 2 WINS, 3 TD with 3 stripes, and 0 INT over an empty stitched box. |
| 8 | streak | 16 cross-stitches sewn in an unbroken row, a needle at the head of the row, 16 counting up, and a BROWNS RECORD button. |
| 9 | twist | Three felt pennants, each as long as its draft pick. Brady's and Purdy's slide in "out of nowhere", the light dims on them and settles on his, then the PROJECTED TOP 5 button and a chenille DOUBTED. |
| 10 | race | Close on his 2 wins ("tiny sample"), then out to BROWNS 8-5: 8 chenille discs for wins and 5 felt discs for losses. Then the AFC playoff line (LAST SPOT button, 7), PATRIOTS · 1 GAME BACK one game-height below it, and 4 empty stitched discs labelled 4 GAMES LEFT. |
| 11 | ask | Close on THE NEXT PURDY?, then out to the whole chest, with a second button: OR JUST A HOT STREAK? |

**Where I left the plan**
- Row 2: the "Weeks 13–14" context isn't shown; "2 starts in" stands in for it.
- Row 7: "Record: 2-0" is shown as 2 STARTS · 2 WINS, because there is no stat for losses in those starts.
- Row 10: the Patriots are shown as "1 game back" under the line, without "No. 8".
- Row 11: "Next: @ Giants, Dec 20" is left out. It isn't in `data/sources/` and isn't said in the recording.

**Stats added (voiceover, 2026-12-17)**
- `purdy_took_over_week` = 13
- `shedeur_projected_high` = "Top 5"

**Voice vs screen**
- Every number agrees.
- The captions follow the transcript, "Shador" and "Brown's record". The stitched name and the button say "Shedeur" and "BROWNS RECORD".

**Other**
- `NOT_STATS`: 2025 and 2001, both years. The AFC playoff spot shows a rank 7 (`k.rank`): the 7th seed is the last spot.
- The hold after the last word is 1.34 s instead of 1.3 s. At 68.28 s, the house `check.py` stand-still scan indexes past its own frame list (IndexError). The same thing happened in packers-playoff-path-wk15-2026-4.

**What the house film could take over:** `sew()`, `patch()`, `thread()` and the `CLOTH` pass: colour-coded layers that a shader turns into chenille, felt and satin. Also the `SMEAR` whip between shots.

### Look picked for v1
- **Picked:** D (Varsity patch). Close on a brown wool varsity jacket: the pick sewn on the chest as a big orange chenille number, his name stitched under it in script.
- **The owner's words:** none, only the letter
- **The four were:** A Exit 144, B With the 144th pick, C The draft in the stars, D Varsity patch. They're in `looks/v1-3/`
- **Turned down before:** A Name in lights, B The long receipt, C Sled run, D Rookie card (`looks/v1-1/`). No reason given
- **Turned down before:** A Tire drill, B Running hot, C Plowed field, D Card stunt (`looks/v1-2/`). No reason given
