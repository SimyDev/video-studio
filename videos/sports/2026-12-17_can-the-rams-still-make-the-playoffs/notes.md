# Notes: 2026-12-17_can-the-rams-still-make-the-playoffs

**House film:** `videos/sports/_house-hyper` (hyper kit)
**Look:** A, The flyover (`looks/v1-2/a`). Its `look.py` is copied in unchanged, and `world.js` started from the still's.

**The idea:** one LA freeway at dusk. The jam is the season, the gold cars that get away up the flyover ramp are the playoff odds (17 of 100), and the signs over the road carry the numbers.

## Versions

### v1 (2026-12-17)
Built from the 12-row scene list, row by row. 80.7 s, 12 shots, nothing cut from the recording. The stats check was off (`data/unchecked`). One world, drawn in perspective from a camera that changes place per shot. `street.js` has the pieces (rigs, city, road, car, sign, gantry, signal, cone, lamp) and `world.js` has the shots.

| # | Shot | What it shows |
|---|---|---|
| 1 | hook | The still's view, but all 100 cars are gold and moving. RAMS / ANY ROAD TO THE PLAYOFFS? from frame one (the thumbnail). PRESEASON · SUPER BOWL FAVORITES arrives on "Super". |
| 2 | odds | On "Now" the traffic brakes and turns blue from near to far. Only the 17 gold cars climb the flyover, and 17% counts up. This is the picked still. |
| 3 | record | Downtown seen from the freeway: one tower per game (wins + losses). 7 light up gold on "LA", 6 stay dark, and 7-6 sits in the sky, with traffic on the deck in front. |
| 3b | streak | A boulevard of 7 traffic signals. 5 turn green on "five games straight" and 2 turn red on "lost two", while the camera drives toward them. |
| 4 | sf | The LED message sign over the freeway: SUNDAY, then SF 27 · LAR 12 FINAL, then NO ROOM FOR ERROR as cones close three of four lanes. |
| 5 | race | From high up: Seattle (7, 8-5) in the gold-lined playoff lane, the Rams (8) a game back with gold ticks for the gap, and the Packers (9, 7-6) pulling up right behind them, with a high-beam flash on "cake". |
| 5b | tiebreak | Side view: the Rams and Packers side by side, both 7-6, with the Rams a nose ahead. Above them a billboard reads LAR 26 · GB 13 FINAL, THANKSGIVING WEEK, and the sky reads RAMS OWN THE TIEBREAKER. |
| 6 | nacua | A blue guide sign like the next exits: BEST RECEIVER / PUKA NACUA, CATCHES 70, GAMES 7, YARDS 715, TOUCHDOWNS 4. On "hurts his knee" the gold car pulls onto the shoulder with its flashers on, and an OUT FOR THE SEASON plate drops under the sign. |
| 6b | sweeney | Close on the gold car on the shoulder: flashers, flares, and a tow truck backing up to it. No words on screen. |
| 7 | seattle | Driving under the signs for the games left: DALLAS · THIS SUNDAY, then a gantry with two gold signs, @ SEATTLE · CHRISTMAS NIGHT and SEATTLE · FINAL WEEK · HOME. 2 GAMES LEFT VS SEATTLE, then the Seattle car ahead with the gold car behind it. |
| 8 | sweep | Straight down on a fork. WIN BOTH: the gold car takes the lit flyover branch and passes the Seattle car. LOSE EITHER: a second gold car joins the blue jam on the other branch (NEED LUCK). |
| 9 | close | Far above the flyover: 17% chance at the playoffs, then SWEEP OR DONE? |

**Where I left the plan**
- Row 3b: the "Last 7 games" label isn't shown, because 7 would be a typed number. The signals count it: 5 green + 2 red.
- Row 4: "Week 14 Final" is shown as SUNDAY, then FINAL. The voice says "on Sunday".
- Row 5: the Rams' tag shows "1 GAME BACK" instead of "7-6". With three sources in one shot, the kit's one-line source list ran past the safe zone, so the race shot uses only Bleacher Report and AP/NBC LA. The Rams' 7-6 is on screen in shots 3 and 5b.
- Row 5b: "Nov 25" isn't shown. The billboard says THANKSGIVING WEEK, as the voice does.
- Row 6: the rows follow the order of the voice (catches, games, yards, touchdowns), not the card's order.
- Row 7: the dates aren't shown. The signs use the words of the voice: THIS SUNDAY, CHRISTMAS NIGHT, FINAL WEEK · HOME.
- Row 8: "Sweep = jump Seattle / Split = need luck" is shown as WIN BOTH / PASS SEATTLE and LOSE EITHER / NEED LUCK.
- Row 9: the label is SWEEP OR DONE?, with "chance at the playoffs" under the 17%.

**Stats added:** none.

**Voice vs screen**
- "70-something catches": the screen shows 70.
- "Over 700 yards": the screen shows 715.
- All other numbers agree: 17%, 7-6, 5 and 2, 27-12, 8-5, one game, 26-13, 7 games, 2 games vs Seattle.
- The captions follow the transcript: "Nakua", "Sidney Sweeney", "hard of them", "during and Thanksgiving break". The sign spells NACUA.
- Not checked: `rams_score_vs_gb` / `rams_win_streak_nov` are dated Nov 25, 2026, which is a Wednesday, the day before Thanksgiving.

**Other**
- No `NOT_STATS`. The seeds in the race shot are ranks (`k.rank`).
- Team colours only, no logos: Seattle is navy with a green roof, Green Bay dark green with a gold roof.

**What the house film could take over:** `street.js` is a small perspective kit: `rig`/`proj` cameras, `backdrop()` that zooms a baked background with the lens, `sign()`, which returns a sign's place and scale so `k.text` can write on it in metres, and the LED dot pass in `world.js` (`LED`).

### Look picked for v1
- **Picked:** A (The flyover). An LA freeway at dusk, jammed with 100 cars. Only 17 of them, in gold, get away on the flyover ramp into the sunset: the playoff odds.
- **The owner's words:** none, only the letter
- **The four were:** A The flyover, B The contact sheet, C Rams Brand lemons, D The big donut. They're in `looks/v1-2/`
- **Turned down before:** A Last light, B The bighorn plate, C Lights on the palm, D Draining the pool (`looks/v1-1/`). The owner said: "Make them “LA themed” with LA Rams colors"
