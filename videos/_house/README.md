# House film: how a DoorDash order finds its driver

The channel's look, host and toy box. New videos start from this folder unless something else is asked for. It is a test film made from a short take, **not for publishing**.

## What to reuse
`toybox.hpp` holds everything below and never mentions a shot or cue, so a new film can replace `scene.hpp` and keep it.

| Piece | Call |
|---|---|
| Host: dark curls, round glasses, mustard overshirt | `hostBody(pose)`; hand with a pointing finger: `pointer(tip, from, host())` |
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
- **The host frames the film**: seen in the hook and the ending, never in the middle.

See any model from all sides: `../../.venv/bin/python review.py turn <1-8>` (the list is at the end of `scene.hpp`).
