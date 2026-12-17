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

### v3 (2026-12-16)
Owner: too many screens are re-used, and they don't like the aesthetic or the colours. By aesthetic they mean how the screens are structured, whatever the colour. Started over with `start_film.py --redo`, kept `voice/`, `data/` and these notes. All of the recording is used, nothing cut. Same 15 plan rows and shot splits, 85.7 s.

What's new:
- **Structure:** no centred card and no turning court circle. Every shot is left-aligned in an editorial poster layout: a small gold kicker line at the top, big Bebas type, and full-bleed blocks. **Each of the 15 shots is a different kind of picture**, and none comes back (v2 used columns three times, rings twice and game grids three times).
- **Colours:** charcoal `#0F0F11`, off-white ink `#F4F1EA`, gold accent `#FFC23D` for this season, and moonlight grey `#8E9AA6` for the 2003-04 and 2023-24 teams. Gold hatching that slides means "not played yet". Set in `film.py` with `COLORS.update`, as in v2. `channels/sports.json` is unchanged.
- All the components are in `poster.py`, one for each row:
  1 `Poster` (the question stacked a word a line, "EVER?" on a gold block), 2 `Split` (one full-width block split 20/7, then 74%), 3 `Odometer` (counts 20 → 61 over an 82-tick ruler, pace hatched), 4 `Tank` (the screen fills with water up to 61, and dashed lines mark 58 and 56 under the surface), 5 `Banners` (two grey "West finals" banners unroll from a rafter, a third gold outline with "?"), 6 `Ladder` (a gold rung climbs past 29 grey ones to the top, and then #1), 7 `Calipers` (margins as dimension lines), 8 `Stamp` ("#1 DEFENSE 2023-24" stamped, then +6.5), 9 `TypeScale` (8.8, 6.5 and 5.4 each set as big as it is, with an exact bar under each), 10 `Calendar` (name, games played, and a calendar page "Last game Oct 26"), 11 `Board` (an arena scoreboard with chasing lights, 17 and 6), 12 `Duo` (a split screen), 13 `Dots` (a dot a point for the six scorers), 14 `Meter` (the season as a tall meter, 27 of 82 filled, then "small sample + Edwards back? = scary"), 15 `Poll` (A: best ever / B: too early to tell, and "Tell me in the comments").

Departures from the plan:
- Rows 4, 7, 9: three seasons, so not `ComparisonBars`. Row 4 is the tank, row 7 shows 8.8 and 5.4 (6.5 comes on row 8), and row 9 brings all three together.
- Row 5: no stat. The banners say "West finals", from the labels of `wolves_2004_wins` and `wolves_2024_wins`. No "back to back" on screen.
- Row 6: still no data for a top 5, so a ladder of 30 rungs with no values, and the Wolves' rank and defensive rating.
- Row 9's kicker is "Margin per game · best Wolves seasons", not "no Wolves team ever". Only three seasons are in the data.
- Row 10 doesn't show "Games: 4 of 27": a third source on screen made the source line too long for the safe zone.
- Row 13's headline is "6 players scoring 10+", from `double_figure_scorers`. On "Gobert" it shows "+ Rudy Gobert in the paint". That's not a number.
- Row 15: a poll in place of a "Too early?" card.

Data changes (`data/stats.json`):
- Added `nba_season_games` (82), found in the label of `wolves_2027_win_pace` in `data/sources/script-stats.json`.
- Added `mcdaniels_career_high` (34): source "Voiceover", as of 2026-12-16, so the source line of row 13 says "Voiceover".

Voice and screen differ: "Minnesota is 27" / screen 20-7. Rows 12 and 13 show PPG that isn't said (12 shows 18 and 18, 13 shows 18.2 and 17.9). 14.0 shows as "14".
Claims with no data behind them: Garnett MVP in 2004, back to back, "no Wolves team ever" (only three seasons in the data), knee surgery, McDaniels' 34 (shown with "Voiceover" as its source), and Gobert.

For the house film (v3): a per-film palette setting (still). `hatch` and `dashes` (moving texture, so a shot never stands still without a turning background) could be taken over, and so could `Tank`, `Ladder` and `Poll`.

### v4 (2026-12-16)
Owner: "We're getting there. But, this video was not it, yet. Please get creative and create an entirely new video again with a new color scheme." Started over with `start_film.py --redo`, kept `voice/`, `data/` and these notes. All of the recording is used, nothing cut. Same 15 plan rows and shot splits, 85.7 s.

What's new:
- **Colours:** deep violet `#140B22`, white ink, coral `#FF4F6E` for this season and teal `#36D6C3` for the 2003-04 and 2023-24 teams. Set in `film.py` with `COLORS.update`. `channels/sports.json` is unchanged.
- **Structure:** a TV broadcast package, not v3's left-aligned poster. Every shot has a slanted tag at the top (with a glint), the picture in the middle, and the headline on a slanted lower-third band low on the screen, over a ticker strip that always runs. Teal shots (rows 5, 8) switch the band to teal.
- **A different picture in every shot**, none taken from v1-v3. All in `broadcast.py`:
  1 `Lineup` (a starting five of silhouettes on a half court; the best player's spot goes to a dashed ring on "without"), 2 `Gauge` (20-7 over a half-circle win-rate gauge), 3 `Projection` (wins against games, solid to game 27, dashed to game 82 and 61), 4 `Podium` (61 pace on top, 58 and 56 beside it, under a spotlight), 5 `Brackets` (two playoff brackets, 2003-04 and 2023-24, that light up and slide back to back on "back"), 6 `Wall` (a brick wall goes up, #1 lands on top), 7 `Bubbles` (margins as bubbles, area = margin), 8 `Badge` (a teal #1 DEFENSE hexagon, then +6.5 on a tag), 9 `Crossbars` (raising the bar: 5.4 and 6.5 as crossbars, the 8.8 bar rises past them), 10 `Jersey` (an "AE" jersey that empties to an outline on "October", chips for 4 games and Oct 26), 11 `Balance` (a scale tipped by 17 wins against 6 losses), 12 `Cards` (two face-down trading cards flip on "Ayo" and "Lamello"), 13 `Tower` (the six scorers stacked in one tower, McDaniels lit, career-high chip on "34", Gobert line on "Gobert"), 14 `Hourglass` (27 of 82 games run through; band turns to "Edwards back = scary"), 15 `Ask` (a speech bubble "Best ever? / Too early?" and a comment box that types "Tell me in the comments").

Departures from the plan:
- Rows 4, 7, 9: three seasons, so not `ComparisonBars`: a podium, bubbles (8.8 and 5.4; 6.5 comes on row 8) and crossbars with all three.
- Row 5: no stat; the brackets show "West finals" for both seasons (from the labels of `wolves_2004_wins` and `wolves_2024_wins`). "Back to back" isn't written on screen (2004 and 2024 aren't consecutive), the brackets meet back to back instead.
- Row 6: still no data for a top 5, so the #1 rank and the defensive rating.
- Row 9's band is "Raising the bar", not "no Wolves team ever": only three seasons are in the data.
- Row 13's band is "6 double-figure scorers" from `double_figure_scorers`; Gobert is a text line, not a number.
- Row 15: a speech bubble and comment box in place of a "Too early?" card.
- No stats added or changed in v4.

Voice and screen differ: "Minnesota is 27" / screen 20-7. Rows 12 and 13 show PPG that isn't said (18 and 18; 18.2, 17.9, 17.3, 14, 13.6, 12.9). 14.0 shows as "14".
Claims with no data behind them: Garnett MVP in 2004, back to back, "no Wolves team ever", knee surgery, McDaniels' 34 (source "Voiceover"), Gobert.

For the house film (v4): a per-film palette setting (still). The lower-third band with its ticker (`lower`, `tag`) is a reusable frame that keeps every shot moving; `Gauge`, `Projection` and `Balance` could be taken over as charts.

### v5 (2026-12-16)
Owner: they like v4's look a lot more, but want natural colours rather than a forced theme: Timberwolves colours for the Wolves, NBA hardwood brown for a court, colours you'd find out in public. No hot pink and no forced theme. Started over with `start_film.py --redo`, kept `voice/`, `data/` and these notes. All of the recording is used, nothing cut. Same 15 plan rows and shot splits, 85.7 s.

What's new:
- **Kept from v4:** the broadcast frame they liked: a slanted tag at the top, the headline on a slanted lower-third band and a ticker that always runs. The band is now white with navy type and a green (or grey) edge.
- **Colours:** the Wolves' own: midnight navy `#0C2340` background, aurora green `#78BE20` for this season, moonlight grey `#9EA2A2` for the 2003-04 and 2023-24 teams, frost white ink, and lake blue `#236192` for the paint in the key and the pennant. Set in `film.py` with `COLORS.update`. Everything else is coloured as it is in real life: maple hardwood, orange basketballs, white court paint, a steel locker and rack, a white whiteboard, cream tickets and paper, a yellow sticky note, a brown clipboard, cardboard signs, amber scoreboard bulbs.
- **A new picture in every shot**, none taken from v1-v4. Each is a real thing from the arena, in `arena.py`:
  1 `Bench` (five seated silhouettes on the bench; the best player's chair empties to a towel on "without"), 2 `Rack` (a ball rack, a ball for each of the 27 games: wins orange, losses flat; 74% on the word), 3 `Flip` (a flip counter rolls 20 → 61 over 82 floorboards, the pace part lighter), 4 `Doorframe` (pencil marks on a door frame with a tape measure, like a growth chart: 61 pace, 58, 56), 5 `Tickets` (two West finals tickets slide back to back on "back"), 6 `FoamFinger` (two dice for "luck" get crossed out, then a green foam finger with #1), 7 `Lanes` (balls roll down two hardwood lanes to 8.8 and 5.4), 8 `Pennant` (a lake-blue felt pennant "#1 DEFENSE 2023-24", then +6.5 in amber scoreboard bulbs), 9 `Range` (the margins painted as arcs around the rim on a court seen from above; the green 8.8 arc grows past 5.4 and 6.5), 10 `Locker` (Edwards' locker with an "AE" jersey closes on "October"; sticky notes for 4 games and Oct 26), 11 `Whiteboard` (tally marks in marker: 17 W green, 6 L red, "SINCE OCT 26"), 12 `Spotlights` (two silhouettes on the hardwood light up on "Ayo" and "Lamello"), 13 `Clipboard` (the depth chart with six scorers; McDaniels circled in green marker, "Career high 34", a Gobert line), 14 `CourtRun` (the season as a full court: the ball is 27/82 of the way up, short of half court; a green silhouette walks on at "Edwards"), 15 `Signs` (cardboard signs "BEST EVER?" and "TOO EARLY?" go up in the crowd).

Departures from the plan: as in v4.
- Rows 4, 7, 9: three seasons, so not `ComparisonBars`: door-frame marks, rolling lanes (8.8 and 5.4; 6.5 comes in row 8) and painted arcs with all three.
- Row 5: no stat. The tickets say "West finals" for both seasons, from the labels of `wolves_2004_wins` and `wolves_2024_wins`. "Back to back" isn't written on screen.
- Row 6: still no data for a top 5, so the #1 rank on a foam finger and the defensive rating.
- Row 9's band is "Wider than both", not "no Wolves team ever": only three seasons are in the data.
- Row 13's band is "6 double-figure scorers"; Gobert is a text line, not a number.
- Row 15: cardboard signs in place of a "Too early?" card.
- No stats added or changed.

Voice and screen differ: "Minnesota is 27" / screen 20-7. Rows 12 and 13 show PPG that isn't said (18 and 18; 18.2, 17.9, 17.3, 14, 13.6, 12.9). 14.0 shows as "14".
Claims with no data behind them: Garnett MVP in 2004, back to back, "no Wolves team ever", knee surgery, McDaniels' 34 (source "Voiceover"), Gobert.

For the house film (v5): a per-film palette setting (still). The hardwood `floor` and `ball` helpers in `arena.py` could be shared by every basketball film, and so could the broadcast frame (`tag`, `lower`, `ticker`).

### v6 (2026-12-16)
Owner: a redo, because v5 wasn't liked enough to fix. No reason given, no wishes in the caption. Started over with `start_film.py --redo`, kept `voice/`, `data/` and these notes. All of the recording is used, nothing cut. Same 15 plan rows and shot splits, 85.7 s.

What's new:
- **Look:** a clean sports-app look, not a broadcast package. No slanted tag, lower-third band or ticker, and no illustrated arena objects (v5). Every shot has story-style progress segments at the top (one per shot, the current one fills in green), a kicker with a live dot, one big Bebas headline, and one real chart on a rounded card.
- **Colours:** still natural Wolves colours, on graphite `#0B0F14` in place of v5's navy: aurora green `#78BE20` for this season, moonlight grey `#9EA2A2` for the 2003-04 and 2023-24 teams, white ink. The only other colour is a basketball's orange in the hook. Set in `film.py` with `COLORS.update`.
- **Real charts, one per shot,** all in `tiles.py`: 1 `Hook` (a turning basketball, "Data says: insane", "Their best player: OUT"), 2 `Pie` (a slice per game, 20 green and 7 grey; the wins come out of the pie on "74%"), 3 `Projection` (wins against games played, solid to game 27, dashed on the same pace to game 82 and 61), 4 `Columns` (2003-04 58, 2023-24 56, 2026-27 solid to 20 "so far" and striped to 61 "pace", with a dashed franchise record line), 5 `Timeline` (seasons from 2004 to now, West finals pins on 2003-04 and 2023-24, an arc joining them on "back to back", a "?" on 2026-27), 6 `League` (a tile per team; Minnesota's slides to first on "number one", then DRtg 107.2), 7-8 `Dumbbell` (points scored and allowed per game for each season; the bar between is the margin: +8.8, +5.4, then +6.5 with a "#1 DEFENSE" chip), 9 `Ranked` (the three margins from zero, with a dashed line at the best before this season), 10 `Player` ("AE" disc, games played 4, last game Oct 26, a box for each of the 27 games), 11 `Split` (17-6 with win and loss bars), 12 `Pair` (Dosunmu and Ball columns rise on their names), 13 `Leaders` (six scorers as bars, McDaniels lit, "Career high 34", Gobert line), 14 `Season` (the season as a bar of months, filled to 27 of 82 games, "TODAY"; the rest turns striped on "Edwards"), 15 `Vote` (a "Best ever / Too early" bar that sways, and a comment box that types).

Departures from the plan:
- Rows 4, 7, 9: three seasons, so not `ComparisonBars`: columns, a dumbbell chart (8.8 and 5.4; 6.5 comes in row 8) and ranked bars.
- Row 5: no stat. The pins say "West finals" for both seasons. "Back to back" isn't written on screen.
- Row 6: no data for a top 5, so a grid of tiles with no values, Minnesota's rank and its defensive rating.
- Row 9's headline is "Bigger than both", not "no Wolves team ever": only three seasons are in the data.
- Row 10: this film's own player card, not the house `PlayerCard`.
- Row 13's headline is "6 double-figure scorers". `kit.py` notes "DOUBLE" as a number; it isn't one.
- Row 15: a vote bar and comment box in place of a "Too early?" card.

Data changes (`data/stats.json`): added the points scored and allowed per game for the three seasons (116.0 / 107.2, 94.5 / 89.1, 113.0 / 106.5), from the labels of the point-differential entries in `data/sources/script-stats.json`, for the dumbbell chart.

Voice and screen differ: "Minnesota is 27" / screen 20-7. Rows 12 and 13 show PPG that isn't said (18 and 18; 18.2, 17.9, 17.3, 14, 13.6, 12.9). 14.0 shows as "14", and 116.0 and 113.0 as "116" and "113".
Claims with no data behind them: Garnett MVP in 2004, back to back, "no Wolves team ever", knee surgery, McDaniels' 34 (source "Voiceover"), Gobert.

For the house film (v6): a per-film palette setting (still). The `Frame` (story segments, live kicker, chart card) works as a reusable frame, and `Dumbbell`, `Projection` and `Season` could be taken over as charts.

### v7 (2026-12-17)
Owner: reuse v6 with the new recording (`best_minnesota_team_ever_dec_17_1.wav`, cleaned by the bot) and the new script file (`best-wolves-team-ever_dec_17_1.md`, Mitch's version with the check list updated Dec 17). "Just an audio swap and some text changes." Look, shots and charts are v6's. 15 shots, 88.9 s. All of the cleaned take is used; the bot's cuts are as the owner checked them.

What changed:
- `voice/take.wav` and `take.words.json` are the new cleaned take (from `video-media/2026-12-17_…/clean/`). The script in `film.py` follows the new words.
- Names the transcriber misheard are written as the script file spells them: "Ile" → Ayo, "Lamello" → LaMelo, "Jada" → Jaden, "career hat" → career high of, "Gilber" → Gobert, "in the league" → an elite, "Minnesota to Timberwolves" → Minnesota Timberwolves.
- Stats (owner chose the check list's numbers): new source `data/sources/check-list-2026-12-17.txt` (section 6 of the script file, through Dec 16). Updated: losses 8, games 28, win % 71, pace 59, defensive rating 107.7, rank 2, margin 8.3, 17-7 since Edwards. Points scored and allowed per game for the dumbbell are now calculated from the game log totals (3,249 and 3,016 over 28 games: 116.0 and 107.7). Added `wolves_2027_drtg_rank_plain` (2 without the "#") for the "Top 2 defense in the NBA" headline.
- Defense shot: Minnesota's tile now moves to its rank (2nd), not to first (`League` in `tiles.py`). Headline "Top 2 defense in the NBA", cue on "top".
- Cues moved to the new words: 71%, 59, 8.3, LaMelo. The 2023-24 column (56) now rises on "2024", because "56" is the last word of the shot.
- `out/preview-v7.mp4`.

Voice and screen: "in 2004" at the end of "8.3 points per game" is in the transcript as said; the screen shows 2026-27's +8.3. Rows 12 and 13 still show PPG that isn't said, as of Dec 16 (27 games).
Claims with no data behind them: as in v6 (Garnett MVP, back to back, "no Wolves team ever", knee injury, McDaniels' 34, Gobert).
