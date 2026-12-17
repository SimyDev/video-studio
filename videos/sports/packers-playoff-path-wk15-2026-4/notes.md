# Notes: packers-playoff-path-wk15-2026-4

**House film:** `videos/sports/_house-hyper` (kit: hyper)
**Look:** D, The waiting list (`looks/v1-1/d`). Its `look.py` is the film's, and `world.js` grew out of the still's `world.js` and `draw.js`.
**The idea:** the NFC is a line of fans in the snow waiting for playoff tickets, printed as a three-ink riso poster (blue, yellow, Packers green). Green Bay's fan is 9th, last in line, with its number pinned on its back. The schedule is a path of footprints through the snow past four stops to a PLAYOFFS gate.

## Versions

### v1 (2026-12-17)
One snowy world and a camera that moves through it. 16 shots, one per row of the script file and in its order, 64.2 s. Nothing cut from the cleaned recording. Every count, sign and headline is set to a word in `CUES`.
- **hook**: close on Green Bay's fan from behind, with the number 9 on its back. OUT OF THE PLAYOFFS is knocked out of the sky from the first frame. A yellow stamp says NOT DEAD. on "dead" and NOT YET. on "yet".
- **record**: the still's frame. The camera pulls back to the line, the PACKERS 7-6 sign goes up on "7-6", and 9TH IN THE NFC appears on "9th".
- **spot**: a rope with a LAST SPOT tag goes up between Seattle and the Rams. Seattle's fan raises SEATTLE 8-5, with a DEFENDING CHAMPS ribbon, then A GAME AHEAD.
- **rams**: the Rams' fan raises RAMS 7-6. On "November" the camera tilts up to a scoreboard rising over the bowl: NOVEMBER, RAMS 26, PACKERS 13, both counting up.
- **tie**: the RAMS 7-6 and PACKERS 7-6 signs side by side under TWO-WAY TIE. On "L.A." a snowdrift lifts the Rams' fan up, with a "1 HEAD-TO-HEAD WIN" ribbon and L.A. ON TOP.
- **path**: the camera swings right over the snow. A dashed trail of footprints runs out, STEP 1 and WIN OUT appear, and on "four" four stops pop up, with 4 GAMES and the PLAYOFFS gate.
- **mia, chi, hou, det**: close on each stop in turn, each with its own layout. The opponent's fan holds up its record on the record word. Miami has a beach umbrella in the snow. Chicago has a Christmas tree whose lights come on at "Christmas", with ON THE ROAD and ON CHRISTMAS. Houston has a cowboy hat. Detroit has an old car, by the gate.
- **home**: a wide view of the four stops. HOME pennants come up on three of them and AWAY on Chicago, with 3 OF 4 AT LAMBEAU.
- **step2**: back at the line, STEP 2 and THEY NEED HELP. On "twist" Seattle and the Rams step out of the line, one on each side of Green Bay. SEA VS LAR appears, and on "twice" a snowball pops up in each one's hand, with THEY MEET 2 TIMES (one snowball for each game left).
- **lose**: the snowballs fly over Green Bay's head and both burst on "lose". SOMEBODY HAS TO LOSE.
- **table**: Green Bay's fan leaves the line and runs the path. Filled footprints follow it, a W pennant goes up at each stop as it passes, and the count goes from 7-6 to 11-6 (`gb_max_wins`, `gb_max_losses`). It ends at the gate with both arms up.
- **help**: back in the line, the three fans hold tally signs of their wins (8, 7, 7). A snowball hits Seattle's sign on "Seattle", then the Rams' sign on "Rams", and each hit adds a dashed tally on Green Bay's sign. = A PACKERS WIN appears on "packers".
- **close**: a wide view of the whole world: 4 GAMES and NO ROOM FOR ERROR. The camera pushes in on Chicago's lit tree for CHRISTMAS IN CHICAGO, then pulls back for CAN THEY DO IT? and DROP YOUR PREDICTION, as Green Bay's fan raises both arms.

Where I left the plan, and why:
- Rows 1 and 2: the "1 spot out" context is left out. Ninth is two places below seventh, and no stat says "1 spot". The hook shows the rank as the number on the fan's back.
- Row 3: the rank table is the three fans in the line with a rope, not a table.
- Row 4: the scoreboard says NOVEMBER, not "Week 12". The voice says November, and a typed week number would be a number with no stat.
- Row 5: the comparison bars are the two signs and the snowdrift that lifts L.A.
- Rows 7 to 10: one stop each on a path instead of table rows. Week numbers are left out (no stat).
- Row 12: "Wks 16 & 18" is left out for the same reason. The two games are two snowballs, with `sea_lar_games_left`.
- Row 13: a snowball fight instead of a scoreboard.
- Row 14: the run along the path, with filled footprints and a count to 11-6, instead of a line chart.
- Row 15: tally signs, not bars.
- Rows 6 and 16: big type in the sky over the path instead of stat cards.

Voice against screen (stats check off, the screen shows `stats.json` as it is): they agree everywhere. 7-6, 9th, 8-5, 7-6 for the Rams, 26-13, 4 games, 1-12, 11-2, 5-8, 10-3, 3 of 4, 2 games and 11-6 are all said as shown.
Claims on screen that no stat backs: "defending champs" and "on Christmas" are the voiceover's words. The Christmas date is not in `gb_games_left`'s label.
No stats added. `NOT_STATS` has "TWO-WAY", the kind of tie.

Departures from the house film: `tail=1.25` in `Voice` instead of 1.3. At 1.3 the film is 64.26 s, and `check.py` crashes at that length: its stand-still test reads `small[k + 8]` past the last frame when the film ends between .25 and .28 past a quarter second.
The bib on the running fan in `table` is blank. Its number would put a third source in that shot, and the line of three sources is wider than the safe area.

Could go to the house film: `put()`, which fades words in the world where the frame, the buttons or the source line would cut them; the three-ink riso `PRINT` pass with `type()` (paper, lit, ink) for printing words into it; and a guard in `check.py` for the case above.

### Look picked for v1
- **Picked:** D (The waiting list). A riso-printed poster: the NFC as a line of fans waiting for playoff tickets. Green Bay's fan is 9th, last in the snow, with a 7-6 sign.
- **The owner's words:** none, only the letter
- **The four were:** A Chalk talk, B Scarf in the snow, C Frozen thermometer, D The waiting list. They're in `looks/v1-1/`
