# The example film

`assets/examples/deal-encore` is the original source of "Close a deal in person": a photographer offers a café owner a $500 menu shoot, the owner agrees and signs. 14.75 s, 354 frames, four looks, no voice. It builds on its own with the commands in its README. Read it for shot design and for modelling detail that was simplified or left out of the kit.

## Timeline

| Time | Shot | Camera | Action |
| --- | --- | --- | --- |
| 0 to 1.64 | Wide two-shot. "Close a deal in person." | width 8.2 to 7.2, yaw arc of 26° | Both settle, glance at each other |
| 1.64 to 4.18 | Close-up, photographer. "Menu photos by Friday?" | 3.4 to 2.8, yaw -46 to -34 | Speaks with an open hand. Owner nods off camera at 3.5 |
| 4.18 to 7.24 | Overhead insert. "Ten edited shots for $500." | 3.9 to 2.7, pitch 50 to 79 | A hand slides the proposal across by 5.85. The camera follows it |
| 7.24 to 9.72 | Wide two-shot, new angle. "Shall we shoot on Tuesday?" | 7.3 to 6.8 | Leans in, gestures, stops |
| 9.72 to 11.65 | Close-up, owner. "Yes, let's do it." | 2.8 to 3.2, yaw 35 to 46 | Listens, smiles at 9.63, answers, reaches for the pen at 10.7 |
| 11.65 to 14.75 | Overhead insert. "Get it in writing." | 2.5 to 2.1, then out | Signs from 12.16 to 13.57. Pen lifts away. Hold |

Worth copying: the proposal is the subject of two shots and present in all six. The answer comes after a visible pause. The pen leaves frame before the end so the signature is the last thing seen. The close-ups pull out slightly on the answer and push in on the question.

## How it differs from the kit

| Example | Kit |
| --- | --- |
| Cut times typed separately in shots.py, engine.cpp, lettering.py, score.py and validate.py | `film.py`, shared with C++ by a generated header |
| `style` 0, 1, 2, 3 | `look` RIVIERA, VOXEL, WOODSHOP, DECO |
| Palettes as 50 colours in order | Named in `looks.py` |
| `actor(bool owner)` with poses inside | `Person` and `Pose`, with standing and walking |
| `v[9]`, `v[10]` for the pen | `ch[PEN_X]`, `ch[PEN_Y]` |
| Separate blurred page for distant shots | Filtered texture sampling |
| One process per film | All cores on each film |
| No narration | `voice.py` times the film to a recording |

Geometry calls, material names and units are the same, so modelling code pastes across once `style==n` is replaced.

## Parts worth lifting

- `cast.hpp` `portrait()`: finger waves, afro, hoop earrings, faceted features. `woodHead()`: ribbed cap, scalloped fringe. `voxel()`: glasses, headphones.
- `cast.hpp` `wardrobe()`: pearls, double-breasted lapels, pocket square, scarf with a tail.
- `engine.cpp` `signing()`: the original writing hand. `foreground()`: the hand that slides a board across a table.
- `shots.py` `page()`: four hand-drawn signatures as point lists.
- `score.py`: the original per-look arrangements.
