# packers-playoff-path-wk15-2026

How the Packers can still make the playoffs (v5). Started from `videos/sports/_house`, whose `README.md` has the commands and the standard components. This version is a coach's chalkboard, with its own colours.

- `film.py`: the words, the 19 shots and the sounds. The chalkboard colours are set at the top, before anything reads them. Captions take ink and accent from there, so they are chalk white with the spoken word in gold.
- `board.py`: everything that is drawn, with the house `Canvas`. The helpers at the top draw chalk: `stroke` (a wobbly line drawn in over time), `ring`, `arrow`, `dashed`, `ex` and `oh` (teams as X's and O's), `tally` (tally marks in fives), `write` (text that comes up on a word), `orbit` (a turning dashed ring, so no shot stands still), `box` and `house`. Then come `Board` (eraser swirls behind every shot), `Title`, and one component per kind of shot: `Hook`, `TeamCard`, `Standings`, `Rematch`, `Tiebreak`, `Play`, `Game`, `Home`, `Help`, `Twist`, `Clash`, `Climb`, `Gap`, `Left`, `Christmas` and `Ask`.
- `notes.md`: what changed and why, and where the voice and the numbers differ.
