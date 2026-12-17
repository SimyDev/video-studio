# Notes: packers-playoff-path-wk15-2026-3

**House film:** `videos/sports/_house-hyper` (kit: hyper)
**Look (from v2):** B, Owner's certificate (`looks/v2-1/b`). Its `look.py` is the film's, and `world.js` grew out of the still's.
**The idea (from v2):** the fans own the Packers, so the race is told on an owner's engraved stock certificate and the papers beside it on a desk: a gold seal per win, a red LOSS stamp per loss, and Green Bay a seal short of Seattle under the playoff line.
(v1 was look A, Packing dock: crates on the dock of a meat-packing plant.)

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
