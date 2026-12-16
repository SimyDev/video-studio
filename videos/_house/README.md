# House film: how a DoorDash order finds its driver

The channel's default look, its mascot Mitch, and the toy box. New videos start from this folder unless something else is asked for. It is a test film made from a short take, **not for publishing**.

## Mitch
In `mitch.hpp`, with his colours per look in `brand.py`. Don't redesign him. The short version:
```cpp
MitchPose p; standing(p); p.root={{0,0,-1.88f}};        // standing, with his feet at GROUND
wave(p, ease(t,cue::outro-.30f,cue::outro));             // any pose fades in with its last number, 0 to 1
alive(p); mitch(p);                                      // alive: nods and blinks on the voice
```
| Pose | Call |
|---|---|
| Wave | `wave(p, q, hand)` |
| Point at a place in the scene | `pointAt(p, q, target)` |
| Shrug, surprised, thinking | `shrug(p, q)`, `surprised(p, q)`, `thinking(p, q)` |
| Only his hand, pointing from off screen | `pointer(tip, from, mitchPerson())` |

`alive` needs `CHANNELS` in `film.py` and `alive(film.VOICE, t)` in `art.page()`, as they are here. `cue::outro` comes from `brand.outro(V)`.
Pictures of him: `../../.venv/bin/python mascot.py looks`, `poses [look]` or `profile [look]`, saved in `out/`.

`brand.py` also sets the caption font, size and place, which are the same in every look.

## What to reuse
`toybox.hpp` holds everything below and never mentions a shot or cue, so a new film can replace `scene.hpp` and keep it.

| Piece | Call |
|---|---|
| Three drivers: 0 blue, 1 teal, 2 pink | `person(driver(n), pose)`, colour `driverColour[n]` |
| The order, as an idea and as a thing | `orderTile(space)`, `bag(space)` |
| Burger | `burger(space)` |
| Delivery car (box on the roof is optional) | `car(space, colour, roll, box, braking)` |
| City with a restaurant, ten homes, a park | `cityBase(space, hide({...}))`, `homeAt`, `restaurantAt` |
| Driving along its roads | `roads({...})`, `carOn(space, route, distance, colour)` |
| Rain cloud | `cloud(space, rain, timeS)` |
| DeepRed machine with three gauges | `machine(space, gauges, glow, hopper)` |
| Balance with two pans | `balance(space, lean)` |
| Die | `die(space)` |

It reads the `icons`, `shop` and `deepred` regions in `film.py`, painted by `art.py`. Keep those regions, or remove the piece that uses them. Its colours are in `film.MATERIALS`.

## Worth copying
- **One token.** The order is the same yellow tile in nearly every shot.
- **Driver colours carry meaning.** Teal is the best match, and pink is the next best who takes the order.
- **Mitch frames the film**: in the hook from the first frame, and in the ending with a wave after the last word. In the middle only his hand is seen, because nothing there needs him.

See any model from all sides: `../../.venv/bin/python review.py turn <1-8>` (the list is at the end of `scene.hpp`).
