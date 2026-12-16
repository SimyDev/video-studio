# How the Packers Can Still Make the Playoffs

Version 5 uses deep green, gold and ice blue for a pixel arcade playoff chase. A heart lights up on “not dead,” tracks the projected finish and returns for the prediction. The film runs 65.71 seconds at 1080 × 1920 and 30 fps.

- `film.py` sets the local colors, confirmed script, uninterrupted recording, word cues and effects.
- `pixels.py` draws the helmets, hearts, football, field, stadium and Chicago bus with the house Canvas.
- `cabinet.py` builds the cards, standings, scoreboards, schedule, projection and win comparisons. It uses the house ComparisonBars for the tied records.
- `notes.md` explains the choices for each scene and the differences between the supplied records and the recording.
- `review/` contains stills, cuts, safe areas and motion strips. The bot renders the draft.

Run `../../../.venv/bin/python kit.py` in this folder for the checks. Use the same interpreter with `review.py stills`, `review.py cuts`, `review.py safe` and `review.py strip START END` to inspect the film. The strip arguments are times in seconds.
