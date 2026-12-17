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

For the house film (v1): `SourceTag` can overflow the safe zone when the text is long (check runs at 360 px and the rounded font size grows). `SeasonBars` and a sweep line for shots that would stand still could be taken over.

### v2 (2026-12-16)
Owner: "I'm not a fan of this look / theme. Please re-do with a complete overhaul on style and colors." Started over with `start_film.py --redo`, kept `voice/`, `data/` and these notes. All of the recording is used, nothing cut. Same 15 plan rows and shot splits as v1, 85.7 s.

What's new:
- **Colours:** Wolves team colours, aurora green `#78BE20` and lake blue `#4FA3E0`, on a dark pine background `#08120D`. Set in `film.py` (`COLORS.update`) before charts and draw read the palette, so the canvas, captions' lit word and source line follow. `channels/sports.json` is unchanged. This season is always green, the 2003-04 and 2023-24 teams are always blue.
- **Staging:** everything is centred (v1 was left-aligned) on a faint court circle of dashes that turns all the time, so no shot stands still. All new components are in `wolves.py`:
  `Court`, `Head`, `Title`, `Note`, `Record` (record over a win-rate ring), `Pace` (one segment per game of 82, fills as the count runs 20 → 61), `Columns` (vertical, with a solid "so far" part and a light pace part), `Timeline` (2004, 2024, now), `Rank` (#1 inside a ring that draws), `Games` (a square per game), `Who` (initials disc and two stats), `Duel` (two players).
- Rows 10, 11, 14 share one idea: the season as squares. Edwards' 4 games light green, the 23 since light blue under 17-6, and the 27 played out of 82 for "small sample".

Departures from the plan:
- Rows 4, 7, 9: three seasons, so vertical `Columns` instead of `ComparisonBars`. Row 4's 2026-27 column is solid to 20 wins ("20 so far") and light up to the 61 pace.
- Row 5: a timeline. v1's "Back to back." line is gone: 2004 and 2024 aren't back-to-back seasons, and the data has no 2025.
- Row 6: still no data for a top 5, so the #1 rank in a ring with the defensive rating under it.
- Row 7 shows 8.8 and 5.4 with an empty 2023-24 column. The 6.5 comes on row 8's card and fills the column on row 9.
- Row 9's headline is "Bigger than both" (what the three seasons in the data show), not "no Wolves team ever".
- Row 12: `Duel` with `dosunmu_2027_ppg` and `ball_2027_ppg` (18 and 18) on "Ayo, Lamello". Row 13: six columns from the six PPG stats, McDaniels turning green on his name.
- No stats added or changed in v2.

Voice and screen differ: "Minnesota is 27" / screen 20-7. Rows 12 and 13 show PPG that isn't said. 14.0 shows as "14".
Claims with no data behind them: as in v1 (Garnett MVP, back to back, "no Wolves team ever", knee surgery, McDaniels' 34, Gobert).

For the house film: a per-film palette setting in `film.py` (this film and the Packers v2 and v6 work around it with `COLORS.update`). `Columns` with a pace part, `Games` and the turning `Court` could be taken over.
