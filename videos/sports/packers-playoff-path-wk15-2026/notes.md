# Notes: packers-playoff-path-wk15-2026

**House film:** `videos/sports/_house`

## Versions

### v2, 2026-12-16
Started over. Asked for: a light theme, because v1 wasn't liked enough to fix. 16 shots, 66.4 s, all of the recording used. The stats check was off.

**Different from v1**
- Light background with dark text. The light colours are set at the top of `film.py`, for this film only. `channels/sports.json` and the copied house files are unchanged. This departs from the dark background in `AGENTS.md`, as asked.
- New pictures for every line, around a football field seen from above: teams are round markers, wins are blocks, and the four games left are one unbroken drive up to the end zone. Also: the 26-13 score as two blocks sized by points, houses for the home games, dominoes for "zero room for error", Christmas ornaments, and a kick that never lands.
- The four games (rows 7 to 10) are one shot, `drive`, where the camera moves up. Each opponent's blue area is as wide as its win rate.

**Voice and screen differ.** The voice and captions say "6-7" for Green Bay at 0:04 and for the Rams at 0:13. `stats.json` has 7-6 for both, so that is on screen.

**Left the scene list**
- Row 1: "1 spot out" is "Only 1 game back". 9th is two places below the last spot.
- Row 5: wins as stacks with the records under them, and the head-to-head as "1 head-to-head win" on top, not 1-0. There is no stat for the 0.
- Row 12 is two shots (`help`, `twist`) and row 16 three (`left`, `christmas`, `ask`), because of their length.
- Row 14: a dashed run past the four opponents to 11-6 instead of a line chart, since there are no weekly numbers.
- Row 15 compares three teams, so it uses stacks, not `ComparisonBars`.

**Not backed up by a source file:** Week 12 for the Rams game and the weeks of the Packers' games (from the scene list), Christmas in Chicago, and Seattle as defending champions. "Like a win" and "It could decide it all" are the voiceover's opinion. The W and L blocks are grouped, not in the order played. Nothing was looked up online.

No change to `data/stats.json`.

**For the house film, if wanted:** a light or dark theme setting, and from `field.py` `Drive`, `Split` and `Stacks`. Also, `V.said` drops the dash in records, so 1-12 and 11-2 count as the same word.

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
