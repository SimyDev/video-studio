# The Vikings dumped J.J. McCarthy. He was winning.

Sports channel, hyper kit, started from `videos/sports/_house-hyper`. Look A, "The barefoot case": a film noir in which a detective follows bare footprints from a Minnesota diner to a New York courthouse. 22 shots, 79.5 s, 21 places.

| File | What is in it |
|---|---|
| `film.py` | the words, the shots, the place of every shot, the cues and the sounds |
| `look.py` | the colours and the fonts of the look that was picked |
| `world.js` | the camera: which place is drawn when, the moves between places, and the print over every frame |
| `brush.js` | what every place is drawn with: light, smoke, shapes, figures, the `lamp` flicker |
| `night1.js` | diner, pawnshop, theatre stage, archive |
| `night2.js` | line-up, newspaper presses, x-ray room, driveway |
| `night3.js` | stadium, meeting room, phone booth, bowling alley |
| `night4.js` | card room, neon alley, night train, washing lines, water towers |
| `dawn.js` | park bridge, courthouse, courtroom, palm house, the diner by daylight |
| `looks/v1-1/a/` | the storyboard that was picked. The diner, card room and courthouse still use its drawings, so it has to stay |

A place is an object with `prepare(k)`, which paints it once, and `draw(c, s)`, which returns its layers from back to front. To change a move between two places, change its line in `ROUTE` at the top of `world.js`.
