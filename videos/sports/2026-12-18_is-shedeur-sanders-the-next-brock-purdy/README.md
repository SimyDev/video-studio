# Is Shedeur Sanders the next Brock Purdy?

Sports channel, hyper kit, started from `videos/sports/_house-hyper`. Look A, "Prime time", since v2 without the oil paint: one small hero in an orange helmet gets zapped from film to film, and every film is an illustrated cinema poster with clean, sharp shapes. 20 shots, 68.3 s, 20 places.

| File | What is in it |
|---|---|
| `film.py` | the words, the shots, the place of every shot, the cues and the sounds |
| `look.py` | the colours and the fonts of the look that was picked |
| `world.js` | the camera: which place is drawn when (`ROUTE`), what it brushes past (`NEAR`), the move between two places (`MOVE`), and how the letters arrive |
| `oil.js` | the shapes, light, smoke, grass and sprites that every place is drawn with, the big gold letters (`epic`), and the last pass that keeps every edge crisp (`clean`). It has its name from v1, which painted every frame in oils here |
| `hero.js` | the people: helmets, the football, and `man()`, which draws anybody from a pose and a costume |
| `carpet.js`, `bamboo.js`, `cliff.js` | the three places of the frames that were picked |
| `wheel.js`, `tower.js`, `mansion.js`, `tomb.js`, `redcoats.js`, `fleet.js`, `prison.js`, `hill.js`, `ring.js`, `road.js`, `moon.js`, `safari.js`, `arena.js`, `lab.js`, `western.js`, `volcano.js`, `village.js` | the other places, one file each |
| `umbrellas.js` | not used since v4: the rain musical that `wheel.js` replaced |

A place has `prepare(k)`, which paints once what stays, and `draw(c, s)`, which returns its layers from back to front. To change a move between two places, change its line in `ROUTE`. The opening that the camera flies into belongs to the place it leaves (`DOORS`, `DOOR`, `LAST`, `EARTH`, `GATE`) or, at the end, to the place it lands in (`TV`).
