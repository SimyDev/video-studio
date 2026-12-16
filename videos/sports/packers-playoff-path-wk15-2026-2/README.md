# How the Packers Can Still Make the Playoffs

Version 6 is a 65.71-second vertical sports explainer in the channel's navy, orange and white. An anonymous ball carrier frames the question. Two animated route diagrams divide the playoff chase into winning out and getting help. The schedule builds on the opponent names, then narrows to the lone trip to Chicago.

- `film.py` contains the exact narration, continuous audio track, word cues, shot order and effects.
- `field.py` draws the runner, football, field, snowflakes and routes using Canvas.
- `playbook.py` draws the cards, standings, schedule, matchup, projection and comparison of current wins. The final score and comparison of tied records use the house components in `charts.py`.
- `notes.md` records the differences between the voice and the supplied graphics.

From this directory run `../../../.venv/bin/python kit.py`. Use that interpreter with `review.py stills`, `review.py cuts`, `review.py safe` or `review.py strip START END` for review sheets. Strip bounds are seconds. The bot renders the draft.
