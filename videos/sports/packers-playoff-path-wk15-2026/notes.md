# Notes: packers-playoff-path-wk15-2026

**House film:** `videos/sports/_house`

## Versions

### v6, 2026-12-16
Started over. Asked for: "not a fan of this aesthetic or color scheme … a more universal sports color theme … red white and blue … more graphs / charts". No caption. 19 shots, 66.4 s, all of the recording used, nothing cut. The stats check was off. `kit.py` passes with no notes.

**Different from v5**
- New colours: red (the Packers, also the captions' spoken word), white and blue (the other side) on royal navy, set at the top of `film.py` for this film only. Where three teams share a chart, Seattle is blue, the Rams white and Green Bay red. `channels/sports.json` and the house files are unchanged.
- New look: a TV broadcast package. Slanted red kicker plates, Bebas headlines with a red, white and blue rule under them, and pinstripes that drift along the top.
- A chart in every shot (`broadcast.py`, plus `PlayerCard`, `Scoreboard` and `ComparisonBars` from the house film): a ladder of NFC seeds with the playoff line, a waffle of the 13 games, standings with win-rate bars and the lead as two bars, a record pair and the 26-13 scoreboard, the tie as comparison bars and a tiebreaker card, the four games as a road with W's, a schedule that fills in one row per game with each opponent's win rate as a donut, a home/away pie, two step cards, a calendar of the last three weeks, a tug of war, a projection line from 7-6 to 11-6 against Seattle's 8 wins, grouped win bars with L and W stamps, a room-for-error gauge, Green Bay against Chicago as comparison bars in snow, and a YES/NO poll.

**Voice and screen differ.** The voice and captions say "6-7" for Green Bay (0:04) and for the Rams (0:13). `stats.json` has 7-6 for both, so 7-6 is on screen.

**Left the scene list**
- Row 1: "1 spot out" is "Only 1 game behind the last playoff spot". 9th is two places below the last spot.
- Row 3: a standings table of its own, because `RankingTable` numbers rows from 1 and these are seeds 7 to 9 (from `sea_nfc_rank`, `lar_nfc_rank`, `gb_nfc_rank`).
- Row 4: "November · Final", not "Week 12", because the voice says November.
- Row 5: wins, losses and win % as `ComparisonBars`, and the head-to-head in a tiebreaker card as "1 head-to-head win", not 1-0, because there is no stat for the 0.
- Rows 7 to 10: one shot each, a schedule of its own with win-rate bars and a donut, not `RankingTable` (records like 1-12 are made with `say`, which `RankingTable` doesn't take). No week numbers, because no stat has them.
- Row 12 is two shots (`help`, `twist`). Row 13: a tug of war headed "Week 16" (`closing_weeks_first`), not a `Scoreboard`, which needs a score. Row 14: there are no weekly numbers, so the line climbs one win per game left from 7-6 to 11-6; only the ends are labelled. Row 15: three columns of wins, not `ComparisonBars`, which takes two sides. Row 16 is three shots (`left`, `christmas`, `ask`).

**Not backed up by a source file:** Christmas for the Chicago game, Seattle as defending champions, and the Rams game being in November (from the voiceover and the scene list). Home and away come from the label of `gb_games_left` (MIA, @CHI, HOU, DET). The waffle groups wins and losses, it's not the order played, and says so. Nothing was looked up online. No change to `data/stats.json`.

**For the house film, if wanted:** a theme setting in the channel file (all of v2, v5 and v6 set colours in `film.py`), `From` (a part that cuts in on a word), and `Gauntlet`, `Pie`, `Gauge` and `Waffle` from `broadcast.py`.

### v5, 2026-12-16
Started over. Asked for: "not a fan of this aesthetic or color scheme … something completely different". No caption. 19 shots, 66.4 s, all of the recording used, nothing cut. The stats check was off.

**Different from v1 to v4**
- New colours: v1 to v4 all had orange for the Packers and blue for opponents, on navy or white. v5 is a green chalkboard with chalk white, Packers gold and chalk red for opponents. The colours are set at the top of `film.py`, for this film only. `channels/sports.json` and the copied house files are unchanged. The fonts are still Bebas Neue and Inter, and the captions are the same apart from their colours.
- New look: a coach's playbook drawn in chalk. Strokes draw themselves in and wobble a little. Teams are X's and O's (the Packers are the O). Records are tally marks in fives. Things are circled and underlined by hand, and eraser swirls sit behind every shot.
- New pictures: "win out" is a play, a gold route from the Packers' O past four X's into the PLAYOFFS end zone. Each of the four games shows the row of X's with the current one circled, with its record as W and L tallies. The tie is two teams level on one line until the head-to-head lifts the Rams a step. Home games get chalk houses. "Somebody has to lose" is a chalk scoreboard with flickering question marks. "Run the table" is a real chalk line chart, one game at a time. Seattle's and the Rams' losses are circled L's that turn into a W for Green Bay. Christmas has chalk snow, and the ending is the play left open with "PLAYOFFS?".

**Voice and screen differ.** The voice and captions say "6-7" for Green Bay (0:04) and for the Rams (0:13). `stats.json` has 7-6 for both, so 7-6 is on screen.

**Left the scene list**
- Row 1: "1 spot out" is "Only 1 game back". 9th is two places below the last spot.
- Row 2: a team card of its own (O, record, tally marks), not `PlayerCard`. Row 3: a chalk list with the cut, not `RankingTable`. Row 4: a chalk scoreboard headed "November · Final", not "Week 12", because the voice says November.
- Row 5: a step for the head-to-head, not `ComparisonBars`. It shows "1 head-to-head win", not 1-0, because there is no stat for the 0.
- Rows 7 to 10: one shot each, with no week numbers, because no stat has them. Row 12 is two shots (`help`, `twist`), and row 16 is three (`left`, `christmas`, `ask`).
- Row 13: "Week 16" comes from `closing_weeks_first`. Row 14: there are no weekly numbers, so the line runs from 7-6 now to 11-6, one point per opponent. Row 15: tally rows for three teams, not `ComparisonBars`.

**Not backed up by a source file:** Christmas in Chicago, Seattle as defending champions, and the Rams game being in November. "Like a win" and "could decide it all" are the voiceover's opinion. Nothing was looked up online. No change to `data/stats.json`.

**For the house film, if wanted:** a theme setting in the channel file, so a film doesn't have to set colours in `film.py`. Also the chalk helpers in `board.py` (`stroke`, `ring`, `tally`, `write`).

### v4, 2026-12-16
Started over. Asked for: "a completely different aesthetic". No caption. 19 shots, 66.4 s, all of the recording used. The stats check was off.

**Different from v1 to v3**
- A type-scale poster in place of charts with lines, tiles, dots or a field. Every record is two numbers drawn as big as the games they count, at the same scale in every shot. Miami's 1-12 is a tiny 1 next to a huge 12, and Green Bay and the Rams at 7-6 are exactly the same size. The 26-13 score is sized by points.
- Slanted colour slabs, stamps (labels on slabs) and big headline words. The playoff cut is a vertical line between standings columns, with Seattle's column tinted. "Somebody has to lose" is the frame split green and blue, with the seam swaying.
- No recurring tiles and no dashed playoff line. The four games are four shots of their own, one per scene-list row.
- "Run the table" makes the Packers' wins grow from 7 to 11, one W per opponent, while the 6 stays.

**Voice and screen differ.** The voice and captions say "6-7" for Green Bay (0:04) and for the Rams (0:13). `stats.json` has 7-6 for both, so 7-6 is on screen.

**Left the scene list**
- Row 1: "1 spot out" is "Only 1 game back". 9th is two places below the last spot.
- Row 2: a type-scale record card, not `PlayerCard`. Row 3: three columns with the cut, not `RankingTable`. Row 4: the score is "November · Final", not "Week 12", because the voice says November.
- Row 5: two type-scale records, not `ComparisonBars`. The head-to-head is "1 head-to-head win" for the Rams, not 1-0, because there is no stat for the 0.
- Rows 7 to 10: one shot each (`miami`, `bears`, `houston`, `detroit`). Week numbers are left out, because no stat has them.
- Row 12 is two shots (`help`, `twist`). Row 16 is three (`left`, `christmas`, `ask`).
- Row 13: "Week 16" comes from `closing_weeks_first`. Row 14: there are no weekly numbers, so the wins climb 7 to 11 in place of a line chart. Row 15: three columns, not `ComparisonBars`.

**Not backed up by a source file:** Christmas in Chicago, Seattle as defending champions, the Rams game being in November, and Miami being home (the label of `gb_home_games_left` names MIA, HOU and DET as home, so Chicago is away). "Like a win", "Could decide it all" and "Can't do it alone" are the voiceover's opinion. Nothing was looked up online. No change to `data/stats.json`.

**For the house film, if wanted:** a type-scale record (`Record` in `scale.py`), and `stamp`/`slab`. `review.py strip` could also take a shot name.

### v3, 2026-12-16
Started over with no reason given and no caption. 16 shots, 66.4 s, all of the recording used. The stats check was off.

**Different from v1 and v2**
- Back on the channel's dark background (v2 was light), with no theme changes in `film.py`.
- One picture runs through the film: the playoff line, a dashed line that moves, with IN above it and OUT under it. The Packers' 9th place sits far under it in the hook. The line is under the last spot in the standings and is "on top" in the tiebreaker. In "get help", Seattle and the Rams are above it and Green Bay is under it.
- The four games left are four tiles. They come back for "win out", "3 of 4 at home" and "zero room for error".
- New pictures. The record is a ring of 13 dots, one per game, with 7 lit. The Rams game is a lit-up scoreboard. The schedule is four rows, and the one being talked about opens up with home or away, Christmas and the opponent's win rate. "Twice in the last three weeks" is a three-week calendar. "Somebody has to lose" is an L that swings between the two teams. The win-out line is a dashed climb, one game at a time. Christmas in Chicago has snow. The ending is a YES/NO poll.
- Uses `ComparisonBars` from the house film for the tie. Everything else is in `line.py`.

**Voice and screen differ.** The voice and captions say "6-7" for Green Bay at 0:04 and for the Rams at 0:13. `stats.json` has 7-6 for both, so 7-6 is on screen.

**Left the scene list**
- Row 1: "1 spot out" is "Only 1 game back". 9th is two places below the last spot.
- Row 4: "November · Final" instead of "Week 12", because the voice says November and no source file names the week.
- Row 5: wins and losses as `ComparisonBars`. The head-to-head is "1 head-to-head win" for the Rams, who rise over the line. It isn't shown as 1-0, because there is no stat for the 0.
- Rows 7 to 10 are one shot (`games`) whose rows open in turn. Row 12 is two shots (`help`, `twist`). Row 16 is three shots (`left`, `christmas`, `ask`).
- Row 13: "Week 16" comes from `closing_weeks_first`.
- Row 14: there are no weekly numbers, so the "line chart" is a dashed climb from 7-6 now to 11-6, one point per game left.
- Row 15 compares three teams, so it uses bars of its own instead of `ComparisonBars`.

**Not backed up by a source file:** Christmas in Chicago, Seattle as defending champions, the Rams game being in November (all from the voiceover and the scene list), and "Week 17" between the two Seahawks-Rams games. "Like a win" and "It could decide it all" are the voiceover's opinion. Nothing was looked up online. No change to `data/stats.json`.

**For the house film, if wanted:** a cut-line component (`cutline` and `Ladder` in `line.py`), and `Gauntlet`, a ranking whose rows open one at a time.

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
