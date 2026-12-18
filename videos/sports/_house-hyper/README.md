# The hyper kit: sports films drawn in a browser

A demo of 19 seconds with invented numbers, and the kit that every `hyper` film starts from. Every player is a tower, as high as the points they have. The lead is the gap between two roofs.
The other kit, `videos/sports/_house`, is called classic. The owner chooses with `/kit`. A film with a `world.js` is a hyper film.

| File | What's in it | Yours? |
|---|---|---|
| `film.py` | the words, the shots, `CUES` (every moment the picture moves on), the sounds, `SPONSOR`, `NOT_STATS` | yes |
| `look.py` | the look's name, colours, fonts and caption colours | yes |
| `world.js` | the whole picture: `setup(k)` and `draw(k, t, s)` | yes, plus `.js` files of your own next to it |
| `assets/*.svg` | shapes for `k.shape()`. Only ones you drew, or that are free to use commercially, with the source in `notes.md` | yes |
| `kit.js`, `paint.js`, `boot.js`, all other `.py` | the kit | no: the bot checks that they're unchanged |

## How a film is built
1. Write the script in `film.py` and give every movement a cue: `CUES = dict(wins=W('hook', '20'))`. In `world.js` it's `k.cue.wins`. Never type a time.
2. In `setup(k)`, paint what stays the same, once: land, buildings, texture, figures. This is where the beauty comes from, so spend the time here.
3. In `draw(k, t, s)`, place it all for second `t`, and end with `k.finish([...])`. Frames are drawn out of order on four pages, so **a frame may only depend on `t` and on `s`**. No counters, no "previous" values, nothing pushed to a list that lives on.
4. `review.py stills`, look, fix. Then `review.py strip 2.0 3.5` for every movement, `cuts`, `safe`, and `kit.py`.

## What makes it look good
- **One world, many places, and a camera that travels.** Think of a journey, not of slides, and not of one spot either. Nearly every line gets a new place, with its own ground, horizon, things and light. A closer view or another angle is not a new place. `world.js` here is only a demo of 19 seconds, so it stays in one city. A real film can't.
- **Moves go into the next place.** Give every place its own function that draws into its own layers, so two places can be drawn at once during a move, and blend them in the last pass: a whip past something near, a push through an opening, a drop. `places.js` and the end of `world.js` in `videos/sports/2026-12-17_is-this-the-best-timberwolves-team-in-history` do this for 14 places. Take the way it's built, never its look.
- **The data is in the picture.** Heights, counts and distances come from `.value`. `for (let i = 0; i < wins.value; i++)`, never a typed number.
- **Depth:** at least three layers that move at different speeds, with `k.mist` between them, and something dark and near at the edge.
- **One light.** Choose where it comes from. Everything has a lit edge and a side in shadow (`k.ramp`, `k.figure`).
- **Few colours.** A dark, a light, one colour for the hero, one for the other. The sky or the ground can have a gradient.
- **Shade with dots:** `k.stipple` in `setup()`, and `print` and `paper` in `k.finish`. Smooth gradients alone look cheap.
- **Big type that lives in the scene:** behind a tree, on a wall, over the horizon. Few words.
- **Always something alive:** water, snow, light, a slow drift of the camera.
- A number that counts up may not stand in a sentence that is wrong until it's done. Let "27 wins, if they keep this up" appear when the count has arrived.

## The calls
```js
k.start('race')  k.end('race')  k.in(t, 'race')  k.at(t).name      // the shots
k.cue.takes                                                        // film.py's CUES
k.out(t, a, .6)  k.move(t, a, 1)  k.pop(t, a)  k.ease(t, a, b)  k.leave(t, a)  k.hit(t, a)      // 0 to 1, from second a

const wins = k.stat('wins');  wins.value  wins.show()  wins.show(q)  wins.at(v)  wins.label     // a series is a list, each with .when
k.say('{} of {}', wins, games)   k.rank(1)   k.tick(50)

const g = k.layer('front');                        // a 2D canvas of the whole frame, empty every frame. Units are always 1080 x 1920
k.text(g, wins.show(), 510, 400, { font: 'number', size: 250, align: 'center', color: k.color.accent, fit: 840, edge: '#071a30' });
k.wrap(g, 'A longer line', 60, 300, { size: 60, width: 900, lines: 2 });     k.fill('BEST TEAM', 840)      // the size that makes it 840 wide

const c = k.canvas(600, 900, (g, w, h) => { … }, 2);   g.drawImage(c, x, y, c.w, c.h);      // setup(): a picture, at twice the detail
k.land(g, (x) => 400 + k.hill(x, 3, 40), 0, 2000, 900, '#0e3048');   k.mist(g, 300, 700, '#5fa3a6', .9);
k.stipple(g, k.rng(5), 90000, (x, y) => [.4, '#a0d6cd', .35]);       k.ball(g, x, y, r, [[0, '#ffdc9c'], [1, '#cf6a2a']]);
const wolf = await k.shape('assets/wolf.svg');   const dark = k.figure(k, wolf, 290);      // a dark figure with light on its edge, feet at dark.foot
g.filter = k.blur(5);

const sky = k.pass(`vec4 pixel(vec2 p){ return vec4(mix(top, low, p.y/hy), 1.); }`, { top: '#071a30', low: '#f0a050', hy: 1200 }, { to: 'sky', size: .5 });
k.finish([sky, 'back', 'front', 'type'], { print: .5, paper: .5, grain: .03, vignette: .3, glow: .3 });      // back to front
```
In GLSL there is `t`, `h(p)` random, `n(p)` noise, `fb(p)` clouds, `at(layer, p)` to read a layer, `over(colour, at(layer, p))` and `inks(c, p, 15., .6)`. The river here reads its own city upside down with `at`: look at `SCENE` in `world.js`. Text on a layer that a pass bends or mirrors still counts as being where you wrote it.

## What the kit does by itself
Captions, the source line under every shot with a stat, the sponsor's cards and the disclosure. While a sponsor's card is up, your words are left out and your picture is the background. Only words written with `k.text` and `k.wrap` can be checked, so nothing else may write.
