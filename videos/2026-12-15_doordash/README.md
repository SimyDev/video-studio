# How your DoorDash order finds a driver

Follow the ticket: a phone prints the order, and a red crane called DeepRed carries it from driver to driver. Started from `videos/_house`. 17 shots, 31.6 s, 1080×1920, clay, timed to the owner's recording.

- `film.py`: words, shots, captions, cues and sounds. Start here for any change.
- `scene.hpp`: staging, acting and the props below. `toybox.hpp`: the house cast and props, unchanged.
- `art.py`: phone screens, tickets and the dial's icons.
- `notes.md`: what was cut, what is invented, and which claims lack a source.

Worth reusing, all in `scene.hpp`:

| Piece | Call |
|---|---|
| Order slip | `ticket(space, art::ticket)` |
| Tower crane with a name board; returns the clamp point | `crane(base, swing, reach, hookY)`, then `ticket(hung(clamp, size))` |
| Driver up through a sunroof | `crew(space, n, pose)`, starting from `riding()` |
| Chef (the hat is drawn in `cookShot`) | `chef()` |
| Tiled kitchen wall, living-room walls | `tiles(z)`, `room(wall, floor)` |
| Umbrella | `umbrella(space, open)` |

Turntables: `../../.venv/bin/python review.py turn <1-4>` for the ticket, crane, sunroof driver and chef.
