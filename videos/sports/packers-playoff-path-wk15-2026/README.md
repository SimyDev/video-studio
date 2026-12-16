# packers-playoff-path-wk15-2026

How the Packers can still make the playoffs, on a light theme. Started from `videos/sports/_house`, whose `README.md` has the commands and the standard components.

- `film.py`: the words, shots and sounds. The light theme is the `COLORS.update(...)` at the top, which has to stay above the imports of `charts` and `draw`.
- `field.py`: components made for this film: `Queue`, `Tally`, `Standings`, `Split`, `Stacks`, `FirstStep`, `Drive`, `Houses`, `Elevator`, `Clash`, `Swing`, `Route`, `Dominoes`, `Baubles`, `Kick`.
- `notes.md`: what changed and why, and where the voice and the numbers differ.

`W('drive', '11-2', 2)`: the word lookup drops the dash, so 1-12 and 11-2 are the same word to it, and the Bears' record is the 2nd hit.
