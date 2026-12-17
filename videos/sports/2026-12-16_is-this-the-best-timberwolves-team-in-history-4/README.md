# 2026-12-16_is-this-the-best-timberwolves-team-in-history-4

Started from `videos/sports/_house` (v6 redo). The style is sports-data, as a clean sports-app look: graphite background, Wolves aurora green for this season, moonlight grey for the 2003-04 and 2023-24 teams. Every shot has story-style progress segments at the top, a kicker with a live dot, one big headline, and one chart on a rounded card. The palette is set in `film.py`.

- `film.py`: the words, the shots, the sounds and this film's palette.
- `tiles.py`: this film's own components: the shared `Frame`, and one chart per shot (pie, projection line, columns, timeline, league grid, dumbbell chart, ranked bars, player card, record bars, player columns, leaderboard, season bar, vote bar). See `notes.md`.

Run with `../../../.venv/bin/python`: first `kit.py`, then `review.py stills|cuts|safe`.
