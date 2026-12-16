# packers-playoff-path-wk15-2026

Started from `videos/sports/_house`. v6: a TV broadcast package in red, white and blue on royal navy, with a chart in every shot.

Run everything with `../../../.venv/bin/python`: `kit.py` checks the film, `review.py stills|cuts|safe|strip` makes the sheets.

## Files
- `film.py`: the words, the shots, the sounds, and this film's colours (set at the top, before `draw` is imported).
- `broadcast.py`: this film's own components, drawn with the Canvas only: `Backdrop`, `Title`, `From`, `Snow`, `Hook` (seed ladder), `Waffle`, `Standings`, `RecordPair`, `TieBreak`, `Big`, `Road`, `Gauntlet` (schedule plus win-rate donut), `Pie`, `Steps`, `Calendar`, `Duel`, `Projection`, `WinBars`, `Gauge`, `Poll`.
- From the house film and unchanged: everything else. Used from `charts.py`: `PlayerCard`, `Scoreboard`, `ComparisonBars`.
