# Notes: packers-playoff-path-wk15-2026

**House film:** `videos/sports/_house`

## Versions

### v1, 2026-12-16
19 shots, 66.4 s, all of the recording used. Built from the 16-row scene list. The stats check was off.

**Voice and screen differ.** The voice (and so the captions) says "6-7" for Green Bay at 0:04 and for the Rams at 0:13. `stats.json` has 7-6 for both, so the charts show 7-6. The other lines ("one game ahead", "11-6") only fit 7-6.

**Left the scene list**
- Row 1: "1 spot out" became "Only 1 game back". 9th is two places below the 7th and last spot.
- Row 5: the head-to-head is "1 WIN" for the Rams in a bar of its own, not 1-0. There is no stat for the 0.
- Row 12 is two shots (`help`, `twist`) and row 16 three (`left`, `christmas`, `ask`), because each is over 9 seconds.
- Row 14: no line of wins by week, since there are no weekly numbers. It is a dashed path from 7-6 today to 11-6, one win per game left.
- Row 15 compares three teams, and `ComparisonBars` takes two, so it has its own bars.

**Changed in `data/stats.json`**
- Added `sea_nfc_rank` (7) and `lar_nfc_rank` (8). Both are in the labels in `data/sources/script-stats.json`.
- The source of `gb_max_wins` and `gb_max_losses` is reworded, because it is on screen and had variable names in it. No value changed.

**Not backed up by a source file:** the week numbers of the games and "Week 12" (from the scene list), Christmas in Chicago, and Seattle as defending champions. That every Seattle or Rams loss is "basically a Packers win" is an opinion. Nothing was looked up online.

**Colours:** orange is the Packers, blue the opponent, green Seattle, the one extra colour because three teams share a chart.

**For the house film, if wanted:** `race.py` has `Seeds` (standings with real seeds and a cut line), `Schedule` (games that open one by one), `Duel` (two teams without a score) and `WinPath`.
