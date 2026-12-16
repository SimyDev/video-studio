# How the Packers Can Still Make the Playoffs

The default draft shows three designs in a single uninterrupted take. Compare the same four frames in [the contact sheet](review/options.jpg). Each column is also available for the full film.

| Design | Where it appears in the draft | Full film setting |
| --- | --- | --- |
| Lights | Opening through the LA tiebreaker | `PACKERS_EDITION=lights` |
| Tickets | From “but here's the path” through Lambeau | `PACKERS_EDITION=tickets` |
| Orbit | From “Get help” through the prediction | `PACKERS_EDITION=orbit` |

Run from this folder. Omit the environment variable to use the combined draft.

```sh
../../../.venv/bin/python kit.py
PACKERS_EDITION=tickets ../../../.venv/bin/python review.py stills
```

The house format is sports-data. The three choices share the narration, captions, statistics, timing, sound and cut order. The film uses the original house checks. The stats check was off for v2. See [notes.md](notes.md) for the two mismatched records.

- `film.py` contains the exact script, word cues, continuous audio track and design selection.
- `editions.py` draws the charts and places the illustrations.
- `venues.py` draws the stadium, tickets, orbital paths, football gear and Chicago skyline with Canvas.
