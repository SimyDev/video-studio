# packers-playoff-path-wk15-2026

How the Packers can still make the playoffs (v4). Started from `videos/sports/_house`, whose `README.md` has the commands and the standard components. Dark background, as in the channel settings.

- `film.py`: the words, the 19 shots and the sounds. The hook is drawn by `Hook`, which is in `film.py` itself.
- `scale.py`: the components made for this film, a type-scale poster. A record is two numbers drawn as big as the games they count (`U` points of type per game, the same in every shot). The components are `Record` (a team's record, which can also climb one win at a time), `Standings` (one column per team, with the playoff cut between columns), `Rematch` (a score sized by points), `Tie`, `Weeks`, `Split`, `Matchup`, `Kicker`, `Words` and `Stamps`. The helpers `slab`, `stamp`, `grow` and `rule` are at the top.
- `notes.md`: what changed and why, and where the voice and the numbers differ.

`review.py strip` takes two times (`strip 49.4 52.7`), not a shot name.
