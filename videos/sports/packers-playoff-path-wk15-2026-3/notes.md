# Notes: packers-playoff-path-wk15-2026-3

**House film:** `videos/sports/_house-hyper` (kit: hyper)
**Look:** A, Packing dock (`looks/v1-1/a`). Its `look.py` is the film's, and `world.js` grew out of the still's.
**The idea:** the standings as freight on the loading dock of an old meat-packing plant, where the name comes from: a crate per win, a pallet per loss, and Green Bay a crate short of the gold line of the last playoff spot.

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
