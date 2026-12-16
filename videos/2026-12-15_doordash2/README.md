# How DoorDash picks a driver for your order

Dispatch as a game show: three drivers at podiums, a red scoreboard called DeepRed, three rounds on a toy street, and the order goes to the winner. Started from `videos/_house`. 17 shots, 38.2 s, 1080×1920, clay, timed to the owner's recording.

- `film.py`: words, shots, captions, cues and sounds. Start here for any change.
- `scene.hpp`: staging, acting and the set pieces below. `toybox.hpp`: the house cast and props, unchanged.
- `art.py`: phone screens, labels and the steering-wheel emblem.
- `notes.md`: what is invented, and which claims lack a source.

Worth reusing, all in `scene.hpp`:

| Piece | Call |
|---|---|
| Stage with floor and back curtain | `stage()` |
| Front curtain that opens and closes | `drapes(z, open, colour, colour)` |
| Podium with three lamps, driver behind it | `contestantAt(n, pose, lit)`, starting from `contestant(n)` |
| Scoreboard with three bars | `deepRedBoard(space, meter, live)` |
| Prize wheel | drawn in `wheelShot` |
| Tick or cross on a stick | `paddle(hand, no, size)` |
| Street that scrolls past | `street(travel)`, `streetAt()` |
| Open delivery crate | `crate(space)` |
| Confetti | `confetti(from, x)` |

Turntables: `../../.venv/bin/python review.py turn <1-6>` for the host, three drivers, scoreboard and crate.
