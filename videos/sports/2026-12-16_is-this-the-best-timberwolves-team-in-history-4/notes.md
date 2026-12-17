# Notes: 2026-12-16_is-this-the-best-timberwolves-team-in-history-4

**House film:** `videos/sports/_house` · **Style:** sports-data · **Stats check:** off (`data/unchecked`)

## Versions

### v1 (2026-12-16)
Built from the owner's script file, row by row, with all of the recording (nothing cut). 15 shots, 85.7 s.

Departures from the plan:
- Rows 4, 7, 9: three seasons can't go into `ComparisonBars` (two sides), so they use `SeasonBars` (new, `cards.py`).
- Row 4 runs until "won 56 games", so 56 is on screen when it's said. Row 5 starts at "and made it there, too".
- Row 6: a top-5 table needs the other teams' defensive ratings, which aren't in the data. Shown as a card: #1, defensive rating 107.2.
- Row 7 shows 8.8 and 5.4. The 6.5 is on row 8's card ("Won by 6.5 points a game") and comes in as a bar in row 9.
- Rows 1 and 15 have no stat, so they use `TitleCard` (new). Records 20-7 and 17-6 use `RecordCard` (new).
- Rows 12 and 13 sit on the words as recorded: "Ayo, Lamello," and "Jada McDaniels … Gobert". "About 18 a game" and "six players" aren't said.

Data changes (`data/stats.json`):
- Added six PPG stats for the table (18.2, 17.9, 17.3, 14.0, 13.6, 12.9), taken from the label of `double_figure_scorers` in `data/sources/script-stats.json`.
- `prefix: "#"` on both defensive rating ranks.
- Shortened the source of `wolves_2027_win_pace` to "Basketball Reference (calculated)". The longer text ran past the safe zone.

Voice and screen differ:
- The voice says "Minnesota is 27"; the screen shows 20-7.
- The voice doesn't say "about 18" in row 12. The screen shows 18 and 18 (rounded in the file); row 13 shows 18.2 and 17.9.
- 14.0 shows as "14", because of the way the kit formats numbers.

Claims with no data behind them: Garnett MVP in 2004, back-to-back conference finals, "no Wolves team has ever had a margin that big" (only three seasons are in the data), Edwards' knee surgery, the McDaniels career high of 34, and Gobert.

For the house film: `SourceTag` can overflow the safe zone when the text is long (check runs at 360 px and the rounded font size grows). `SeasonBars` and a sweep line for shots that would stand still could be taken over.
