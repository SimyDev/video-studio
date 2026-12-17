# Notes: packers-playoff-path-wk15-2026-3

**House film:** `videos/sports/_house-hyper` (kit: hyper)
**Look (from v3):** D, Cheese still life (`looks/v2-1/d`). Its `look.py` is the film's, and `world.js` grew out of the still's.
**The idea (from v3):** the Packers fans are cheeseheads, so the race is an old-master still life on a stone ledge: a wheel of cheese per team, a wedge left per win, a wedge cut away per loss, and Green Bay's missing wedge outlined in gold leaf. The numbers are on paper notes pinned to the ledge.
(v1 was look A, Packing dock. v2 was look B, Owner's certificate: gold seals and LOSS stamps on a stock certificate.)

## Versions

### v1 (2026-12-17)
One long dock, and the camera walks along it. 16 shots, one per row of the script file, in its order, 65.7 s, nothing cut from the cleaned recording.
- **hook**: close on Green Bay's stack and the gold outline of the missing crate. "9TH IN THE NFC" on the wall, and "NOT DEAD YET" on "dead".
- **record**: the camera pulls back. The crates and pallets light up in turn while PACKERS 7-6 counts up on the dock face.
- **spot**: the still's frame. Seattle's crates drop in on "Seattle", with a "DEFENDING CHAMPS" tag. "A CRATE SHORT" is sprayed on at "Just one game ahead".
- **rams**: the camera pans right to the Rams' stack, then to the dock's chalk tally board: NOVEMBER, LAR 26, GB 13.
- **tie**: a wide view of all three stacks. "TWO-WAY TIE", and a tiebreaker tag on LA with the head-to-head win.
- **step1**: back to Green Bay. STEP 1, WIN OUT, and four gold outlines on the stack, each named for a game.
- **mia, chi, hou, det**: four roll-up bays further down the dock, one per game. Each opponent's stack drops in on its name, with GAME n and HOME/AWAY over the door. The Bears' bay gets Christmas lights.
- **home**: a wide view of the four bays. The three home doors light up warm, with "3 OF 4 AT LAMBEAU".
- **step2**: back to Seattle and LA. STEP 2, GET HELP, then SEA v LAR, and the hoist lowers two "SEA v LAR" crates on "twice".
- **lose**: the crates swing, and the chalk board reads NEXT UP SEA ? LAR ?
- **table**: Green Bay's four outlines fill with crates, past the line: 11-6.
- **help**: a wide view. A gold pallet each for a Seattle loss and a Rams loss, and a Green Bay crate fills in.
- **close**: four outlines, NO ROOM FOR ERROR, Christmas lights on the Chicago crate, then CAN THEY DO IT? and DROP YOUR PREDICTION.

Departures from the plan, and why:
- Rows 7 to 10 are four bays with stacks instead of table rows. The week numbers are left out: no stat has them, so the bays say GAME 1 to 4.
- Row 13 has no scoreboard: the chalk board shows SEA ? LAR ?
- Row 14 shows the season as the stack growing to 11, not as a line chart.

Voice against screen (stats check off, the screen shows `stats.json`):
- 0:04: the voice says Green Bay is 6-7, the screen says 7-6.
- 0:14: the voice says the Rams are 6-7, the screen says 7-6.
- 0:52: 11-6 matches the screen. It only adds up from 7-6.

No stats added.

Could go to the house film: the camera-key helper (`camera()` with `K`), the `say()` wrapper that fades world text the frame cuts off, and the separate `ink` layer for wall paint, which a light pass shades more gently.

### Look picked for v1
- **Picked:** A (Packing dock). Crates stacked on the dock of an old meat-packing plant, where the name comes from. A crate per win, a pallet per loss. Green Bay is a crate short.
- **The owner's words:** none, only the letter
- **The four were:** A Packing dock, B Shovel crew, C Porch lights, D Cheese still life. They're in `looks/v1-1/`

### v2 (2026-12-17)
A redo: v1 wasn't liked enough to fix. Started over with `start_film.py --redo` from `_house-hyper`, in look B (Owner's certificate). Same words and 16 shots, one per row of the script file and in its order, 65.7 s. Nothing cut from the cleaned recording. `look.py` is the still's. `world.js` starts from the still's certificate, seal, stamp and guilloché code.

One desk under a lamp, with four papers on it, and the camera moves between them:
- **hook**: close on the engraved field, where it snows. A ribbon says 9TH IN THE NFC, with ONE SPOT OUT under the field, and a red NOT DEAD YET stamp comes down on "dead".
- **record**: pulls back to "This certifies that the Packers have a record of 7-6". Green Bay's seals press in one by one, then its LOSS stamps.
- **spot**: the still's frame. Seattle's row fills in on "Seattle", with "defending champs", then 8-5. A dashed PLAYOFF LINE with scissors goes under it, and the red ring and "a seal short" come on "ahead".
- **rams**: the rows close up and the Rams' row slides in between, at 7-6. On "November" the camera goes to a ticket stub on the desk: RAMS 26, PACKERS 13 counting up, and a FINAL stamp.
- **tie**: back on the rows. "two-way tie" in red pencil with a bracket. On "LA", a red wax seal (26-13) lands on the Rams' row, with "1 head-to-head win".
- **step1**: down to a sheet of coupons: STEP 1, WIN OUT, 4 games left, four empty coupons GAME 1-4.
- **mia, chi, hou, det**: close on each coupon in turn, with the others faded: vs/at, the name, the record, and the season in small seals and stamps. Chicago gets holly and "on Christmas".
- **home**: wide on the sheet. Three green HOME stamps, "away" on Chicago, and 3 OF 4 AT LAMBEAU.
- **step2**: a notice: STEP 2, GET HELP, underlined on "need help", "here's the twist", then two SEAHAWKS v RAMS tickets slide in, "they meet 2 times".
- **lose**: a wooden rubber stamp sways between the two tickets and comes down on "lose", leaving LOSS across both.
- **table**: back on the certificate, close and tilted on Green Bay's row. Four new coupons open up, seals press into them, the red count goes to 11-6, and a dashed line runs on to the last one.
- **help**: the three rows. A light LOSS stamp is added to Seattle's row and to the Rams' row, red pencil arrows run from them to Green Bay's next coupon, and a pale seal appears there.
- **close**: the coupon sheet again. "no room for error", and the empty seals go red. Close on Chicago's coupon for "Christmas". Then CAN THEY DO IT?, and the pen from the desk signs on the "your prediction" line.

Departures from the plan, and why:
- Rows 7 to 10: coupons GAME 1 to 4 instead of Wk 15 to 18. No stat has the week numbers. Home/away comes from the labels of `gb_games_left` and `gb_home_games_left`.
- Row 12: the week numbers (16 and 18) are left out for the same reason. "they meet 2 times" shows `sea_lar_games_left`.
- Row 13: the rubber stamp over the two tickets instead of a scoreboard.
- Row 14: the seal row growing to 11, with a dashed line to the last coupon, instead of a line chart. The count shows `gb_max_wins` with `gb_losses` (6, the same as `gb_max_losses`), so that shot has two sources and the source line fits.
- Row 15: the current wins are the seal rows, not bars.
- An opponent's record shows as numbers only on its own coupon shot. The wide shots show it as seals and stamps, so the source line stays at two sources.

Voice against screen (stats check off, the screen shows `stats.json`):
- 0:04: the voice says Green Bay is 6-7, the screen says 7-6.
- 0:14: the voice says the Rams are 6-7, the screen says 7-6.
- 0:52: 11-6 matches the screen. It only adds up from 7-6.

No stats added.

Could go to the house film: `put()`, which fades words in the world where the frame or the source line would cut them, so the safe-zone check passes while the camera moves. Also the `on()`/`view()` pair for sheets placed on one big world with a camera.

### Look picked for v2
- **Picked:** B (Owner's certificate). An engraved Packers stock certificate, since the fans own the team. A gold seal per win, a red LOSS stamp per loss. Seattle's row has a seal more.
- **The owner's words:** none, only the letter
- **The four were:** A Tip-ups, B Owner's certificate, C Tailgate grill, D Cheese still life. They're in `looks/v2-1/`

### v3 (2026-12-17)
Feedback: "Please do D option from earlier". The v2 request ("Redo option D from earlier") had been built in B, the look picked in the bot. This version switches to look D, Cheese still life, from the same four stills (`looks/v2-1/d`). This is a change of look on a feedback request, not a bot-run look pick, so `look.py` and `world.js` were replaced in place. `film.py` (words, 16 shots, cues, sounds) is unchanged, 65.7 s, nothing cut from the cleaned recording.

One long stone ledge under a window, and the camera walks along it. Wedges are counted from `stats.json`: a wedge per game, a wedge left per win, a wedge cut away per loss.
- **hook**: close on Green Bay's cheddar. "out of the playoffs right now", then NOT DEAD, not yet., and the missing wedge's place glows in gold leaf on "dead".
- **record**: pulls back to the still's composition. The note pinned to the ledge fills in: Packers 7-6, and the rule "a wedge left for every win, a wedge cut away for every loss". 9th in the NFC on the right half.
- **spot**: the still's frame. Seattle's black-waxed wheel, "defending champs", the note switches to Seahawks 8-5, and "a wedge short" is written at the gold outline on "ahead".
- **rams**: the camera slides to the Rams' blue-rinded wheel (7-6), then to the note's right half: November, 26-13 counting up.
- **tie**: wide on the three wheels: TWO-WAY TIE, "LA comes out on top" and "1 head-to-head win".
- **step1**: along the ledge to the four small wheels, one per game left, with STEP 1, WIN OUT and "4 games" on the wall.
- **mia, chi, hou, det**: close on each small wheel, lit when it is named. Each wheel has as many wedges as the opponent has played, so Miami's is one wedge on a bare board. A note under it names the game and the record. Holly on the Bears' wheel and "on the road, on Christmas".
- **home**: wide again. The three home wheels glow warm, "3 of 4 at Lambeau" and "at Lambeau Field" under each.
- **step2**: back to Seattle and the Rams. STEP 2, GET HELP, then two SEAHAWKS v RAMS slips pinned to the wall on "Seahawks" and "twice", "they meet 2 times".
- **lose**: gold dashed rings alternate between Seattle's and the Rams' wheel, then both flash on "lose".
- **table**: close on Green Bay's wheel, re-cut in 17 places. Its next four places are outlined in gold leaf, and a wedge comes back on each beat of "runs the table" while the wall count goes 7-6 to 11-6.
- **help**: wide. On "Seattle loss" and "Rams loss" their wheels lose a wedge ("a loss"), then a gold ring on Green Bay's wheel: "every loss is a Packers win".
- **close**: the four small wheels, "no room for error". Close on Chicago's wheel for "Christmas". Back at the first note: CAN THEY DO IT?, drop your prediction.

Departures from the plan, and why:
- Rows 7 to 10: the wedges and the note say GAME 1 to 4 instead of Wk 15 to 18, because no stat has the week numbers. Home/away comes from the labels of `gb_games_left` and `gb_home_games_left`.
- Row 12: weeks 16 and 18 are left out for the same reason.
- Row 13: gold rings on the two wheels instead of a scoreboard with no score.
- Row 14: a wheel growing to 11 wedges, with the count on the wall, instead of a line chart. The count is `gb_max_wins` with `gb_losses`, so the source line stays at two sources.
- Row 15: Seattle's and the Rams' wedge counts are the wheels, not bars.
- Numbers are only written while their shot is on. The camera passes other notes on its way along the ledge, and their numbers would make the source line too long.
- After the table shot the first note stops showing 7-6, since Green Bay's wheel then has 11 wedges.

Voice against screen (stats check off, the screen shows `stats.json`):
- 0:04: the voice says Green Bay is 6-7, the screen says 7-6.
- 0:14: the voice says the Rams are 6-7, the screen says 7-6.
- 0:52: 11-6 matches the screen. It only adds up from 7-6.

No stats added.

Could go to the house film: `put()` (fades words the frame or source line would cut) and a `win()` helper that writes a number only during its shot, so the source line under a shot stays short while a camera passes other numbers.
