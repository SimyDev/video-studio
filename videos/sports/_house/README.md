# House film of the sports channel

The style `sports-data` and a demo of every component. The league, the players and all numbers in it are invented. New sports videos start from a copy. **Not for publishing.**

Run everything with the repo's Python: `../../../.venv/bin/python`.

| Command | Does |
|---|---|
| `kit.py` | Checks the film: every number, the voice, the safe zone, the disclosure. Writes `out/stats.txt` |
| `review.py stills`, `cuts`, `strip <shot>`, `shot <shot>`, `safe` | Contact sheets in `review/`. `safe` shows where the app's buttons are |
| `export.py --draft`, `export.py`, then `validate.py` | The video in `out/`. The final takes about 3¼ s for each second |

## Files
Yours to change in a new film: **`film.py`** (words, shots, sounds), `README.md`, `notes.md`, and new files of your own. `data/stats.json` is made before the film. The rest comes from here and stays as it is.

| File | Has |
|---|---|
| `stats.py` | `stat`, `say`, and the check of `data/`. The text at the top explains `stats.json` |
| `charts.py` | The components |
| `draw.py`, `fonts.py` | `Canvas`: text, bars, lines. Use it for a component of your own |
| `sponsor.py`, `host.py` | The sponsor slot, and the empty slot for a host |
| `kit.py`, `shots.py`, `lettering.py`, `check.py` | Timing and easing, frames, captions, all checks |
| `voice.py`, `score.py`, `export.py`, `review.py`, `validate.py` | As in the 3D kit |

## Components
Data, labels and colours go in. Numbers are always stats, and a series is a stat with a list. A stat can also be a text, like a 9-4-1 record: `StatCard`, `PlayerCard`, `RankingTable` and `say` show those. `at` is when it starts to move: hang it on a word. `box` is where it goes: left, top, right, bottom.

| Component | Example |
|---|---|
| Headline | `Headline('Career points', 'By season')` |
| Bar race over time | `BarRace({'Ace Marlow': stat('marlow_career'), …}, {'Ace Marlow': ACCENT}, top=6, at=…, until=W('race', 'takes'))` |
| Two sides compared | `ComparisonBars('Marlow', 'Okada', [('Points', stat('a'), stat('b')), …], times=[…], low=('Turnovers',))`. In `low`, less is better |
| Lines over time | `LineChart({'Marlow': stat('a'), 'Okada': stat('b')}, point=('Marlow', '2025'), point_at=W('line', '745'), unit='Points by season')` |
| One big number | `StatCard(stat('lead'), label='The lead', context=say('{} to {}', stat('a'), stat('b')), context_at=…)` |
| A player | `PlayerCard('Ace Marlow', 'North City', 'Guard', [('Points', stat('a')), …], times=[…])` |
| A ranking | `RankingTable([('Marlow', stat('a')), …], highlight={'Marlow': ACCENT}, countdown=True)` |
| A score | `Scoreboard('North City', 'Bay Harbor', (stat('a'), stat('b')), periods=(stat('qa'), stat('qb')), score_at=…)` |
| The source | Added by itself to every shot that shows a stat |

`film.py` here uses each of them, with the times on spoken words.

## Sponsor
`SPONSOR = 'example'` in `film.py`, and a shot named `sponsor`: `Shot('sponsor', S('sponsor'), ())`. With words in `V` it's a read, with a number of seconds it's silent. The end card comes after the last word. Both always show the disclosure from `channels/sports.json`.

## Later
- **A host:** see `host.py`.
- **An end card:** `"end_card": {"lines": ["Follow for more"], "seconds": 1.2}` in `channels/sports.json`.
