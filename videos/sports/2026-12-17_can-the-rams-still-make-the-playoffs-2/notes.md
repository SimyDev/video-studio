# Notes: 2026-12-17_can-the-rams-still-make-the-playoffs-2

**House film:** `videos/sports/_house-hyper` (hyper kit)
**Look:** A, Pinned deep (`looks/v1-2/a`), picked with no change to the still. Its `look.py` is in the film unchanged, and `world.js` started from the still's (camera, formation, near heads, the bowl shader).

**The idea:** one late-December afternoon inside SoFi Stadium, where the field is the season: the Rams line up on their own 17 of 100 yards (the playoff odds), the gold PLAYOFFS end zone is the whole field away, and every other number sits somewhere in the same stadium: on the long screen, in the stands, on the turf or over a player.

## Versions

### v1 (2026-12-17)
Built from the 12-row scene list, row by row. 80.6 s, 12 shots, nothing cut from the recording ("right Right" is kept, as the owner checked the take). The stats check was off (`data/unchecked`).

**Owner's words with the pick:** "Make sure to use the art direction skill and build a visually appealing video with appropriate transitions".

**Motion direction** (motion-art-direction skill)
- Tone: kinetic and sharp, but cinematic: one broadcast camera that moves through one stadium.
- Transitions: only camera flights through the same stadium (`k.move`, 1.0-1.3 s, starting 0.35-0.55 s before the new line). No cuts, wipes or fades between shots.
- Inside a shot, the camera drifts slowly (`k.ease` from arrival to the next flight), so nothing stands still.
- Arrivals: `k.out` in 0.4 s (the base unit). Counts: `k.out` in 0.5 s, ending on the spoken word.
- What moves first: the camera lands, then the hero arrives on its word. The hero is the number or word on the turf, the LED screen or a tag. Support is the players and the card stunt. Texture is the crowd, the sun through the roof lattice, the beams and the grain.
- Kept still: the stadium itself, and words once they have landed (no loops on text).
- One wow moment: on "now" the formation slides from goal-to-go at the PLAYOFFS end all the way back to the 17.
- Light: the sun sinks over the film, so by the last shot only the PLAYOFFS end zone is still in the light.

| # | Shot | Where the camera is, and what it shows |
|---|---|---|
| 1 | hook | The still's seat, high in the south stand. RAMS / Still a playoff path? on the long screen from frame one (the thumbnail). The Rams line up goal-to-go near the PLAYOFFS end zone. PRESEASON, then SUPER BOWL FAVORITES on "Super", painted on the turf, and the crowd cheers. |
| 2 | odds | On "now" the whole formation slides back down the field to its own 17, and 17% counts up on the turf with CHANCE TO MAKE THE PLAYOFFS. This is the still: my frame at 4.6 s matches `a.png`. |
| 3 | record | A flight up to the screen's south face: LA RAMS, 7-6, and 13 lights, one per game. 7 gold and 6 blue light up from "LA". |
| 3b | streak | Down on the west sideline, looking across at the east stand: a card stunt in 7 sections. 5 turn gold with a W on "won 5" while the crowd jumps, then 2 turn blue with an L on "lost" and "2". 5 STRAIGHT WINS, then 2 STRAIGHT LOSSES, painted on the turf in front. |
| 4 | sf | Over the east stand, the screen's east face: SUNDAY · FINAL, then SF 27 and LAR 12 counting up. The screen flashes red on "whooped". On "losing" the camera dives behind the formation at the 17: the sidelines close in toward the end zone, with NO ROOM / FOR ERROR painted ahead of them. |
| 5 | race | High in front of the race, moving with it. Seattle runs on a yellow line with its tag: 7 / LAST WILD CARD / SEAHAWKS / 8-5. The Rams run behind with 8 / RAMS / 1 GAME BACK, and the Packers (9 / PACKERS / 7-6) come in from behind and close up on "fat kid chasing cake". |
| 5b | tiebreak | "On the flip side": the camera flips over their heads to behind the Rams and Packers, now side by side. RAMS OWN THE TIEBREAKER is painted ahead, and the Rams edge in front on "own". LAR 26 GB 13 counts up, then FINAL · THANKSGIVING WEEK. |
| 6 | nacua | Straight down on the field. His route zigzags sideline to sideline: a gold line that grows to his yards (715) with a dot for every catch (70). BEST RECEIVER / PUKA NACUA / CATCHES 70 · GAMES 7 · YARDS 715 · TD 4 on the turf. On "hurts his knee" he goes down at the end of the route and the colour drains out. |
| 6b | sweeney | A push-in from straight above on him lying on the turf, under OUT FOR THE SEASON, as the cart drives out from the sideline. Nothing on screen for the joke. |
| 7 | seattle | High behind the north end zone, looking back down the field at what stands between the Rams and it: DALLAS · SUNDAY, @ SEATTLE · CHRISTMAS NIGHT and SEATTLE · FINAL WEEK · HOME, each beside its player. On "Two games" the camera tilts up to the inside of the screen: 2 GAMES LEFT VS SEATTLE. |
| 8 | sweep | Field level on the east sideline, running with the Rams. WIN BOTH: he hurdles both Seattle players, PASS SEATTLE, and crosses the yellow line toward the gold end zone. LOSE EITHER: back to the start, and he goes down in front of the first one. NEED LUCK. |
| 9 | close | Back to the still's seat: the formation at the 17, 17% counts up again, and the screen turns from RAMS to SWEEP / OR DONE? on "sweeping". Two Seattle players still stand near the end zone, and only the end zone is still in the sun. |

**Where I left the plan**
- Row 3b: no "Last 7 games" label, because 7 isn't a stat here. The card stunt counts it: 5 gold + 2 blue.
- Row 4: "Week 14 Final" is shown as SUNDAY · FINAL, because the voice says "on Sunday".
- Row 5: the Rams' tag shows 1 GAME BACK instead of 7-6. That keeps the shot at two sources (Bleacher Report, AP/NBC LA). With three, the kit's one-line source list runs past the safe zone, as in the earlier film on this topic. The 7-6 is on screen in shot 3. The seeds are ranks (`k.rank`). I added LAST WILD CARD over Seattle so the yellow line explains itself.
- Row 5b: "Nov 25" isn't shown. It says FINAL · THANKSGIVING WEEK, as the voice does. The score is painted on the turf, not on a scoreboard.
- Row 6: the player card is painted on the turf under his route, and touchdowns are labelled TD.
- Row 6b: instead of a hold on the card, the camera pushes in on the injured player.
- Row 7: the dates aren't shown. The tags use the voice's words (SUNDAY, CHRISTMAS NIGHT, FINAL WEEK · HOME), and 2 GAMES LEFT VS SEATTLE is on the screen.
- Row 8: "Sweep = jump Seattle / Split = need luck" is shown as tags over the runner: WIN BOTH / PASS SEATTLE and LOSE EITHER / NEED LUCK.
- Row 9: SWEEP / OR DONE? is on the screen, with 17% and CHANCE TO MAKE THE PLAYOFFS on the turf.

**Stats added:** none.

**Voice vs screen**
- "70-something catches": the screen shows 70.
- "Over 700 yards": the screen shows 715.
- All other numbers agree: 17%, 7-6, 5 and 2, 27-12, 8-5, one game, 26-13, 7 games, 2 games vs Seattle. TD 4 isn't said.
- The captions follow the transcript: "Nakua", "Sidney Sweeney", "hard of them", "after Dallas to Sunday", "right Right", lowercase "rams". The turf spells NACUA.
- Not checked: `rams_score_vs_gb` and `rams_win_streak_nov` are dated Nov 25, 2026, which is a Wednesday, the day before Thanksgiving. The date isn't on screen.

**Other**
- No `NOT_STATS`. Team colours only, no logos. Players are plain figures with no numbers or faces.
- `look.py` was written with the Write tool because `cp` was refused. It is the still's, unchanged.
- In `stadium.js`, words in the world fade out within 8 px past `kit.SAFE`, so nothing stays in the app's button area while the camera moves.
- Files of this film: `stadium.js` (the place: camera, turf, screen, players, the bowl shader) and `world.js` (the shots).

**What the house film could take over:** `stadium.js` as a small 3D kit for hyper: a yaw/pitch/roll camera with near-plane clipping, `onTurf`/`onWall`/`onScreen` to write `k.text` onto any plane in the world (with the safe-area fade), the long LED screen ring with its dot pass, and the GLSL bowl tracer (sloped tiers, ribbon boards, crowd with level of detail, card stunts sampled from a layer).

### Look picked for v1
- **Picked:** A (Pinned deep). Inside SoFi Stadium, under the long screen: the Rams line up on their own 17 of 100 yards. The gold PLAYOFFS end zone is the whole field away.
- **The owner's words:** "Make sure to use the art direction skill and build a visually appealing video with appropriate transitions"
- **The four were:** A Pinned deep, B A sliver of moon, C Melted, D No room for error. They're in `looks/v1-2/`
- **Turned down before:** A Running on fumes, B Test your strength, C Catch the wave, D Spin for it (`looks/v1-1/`). The owner said: "Make four new ones, but Can you make one of them have the Ram's stadium, SoFi Stadium?"
