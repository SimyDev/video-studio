# How the Packers Can Still Make the Playoffs

Version 4 plays out on a scrolling pixel football field. A Green Bay runner jumps the gap on “not dead” and hangs in the air on the last question. Four stars stand for the four games, and a star traces the projected finish.

The sports draft runs 65.71 seconds at 1080 × 1920 and 30 fps. The bot handles rendering.

- `film.py` sets the local palette, narration, word cues, shots and sound effects. ContinuousVoice plays the entire approved recording through all cuts.
- `arcade.py` draws the original players, stride cycle, crowd, turf, stars and winter scenery with the sports Canvas.
- `levels.py` stages the cards, seed table, scoreboards, schedule, comparison bars and projection. The schedule spans four script entries. The house supplies the two-team bars, sources and captions.
- `notes.md` records the data discrepancies, scene choices and checks. All graphic values come from the existing `data/stats.json`.
- `review/` holds stills, safe areas, cuts, close-ups and motion strips.

Run `../../../.venv/bin/python kit.py` here to check the film. Use `review.py stills`, `review.py cuts` and `review.py safe` with the same interpreter to recreate the overview sheets.
