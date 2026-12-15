# Modelling

Contents: space and scale, primitives, ready props, scaling, recipes, textures on surfaces, contact and motion, materials, cost.

## Space and scale

Right-handed, +X right, +Y up, +Z toward the viewer. One unit is about 25 cm.

| Thing | Where |
| --- | --- |
| Ground | y = `GROUND` = -2.104 |
| Tabletop, counter at sitting height | y = 0 |
| Chair seat | y = -.6 |
| Seated head centre | y = 1.6 to 1.95 by construction |
| Standing head centre | y = 2.3 to 2.6 |
| Table | radius 2.2 by 1.96 |
| Cup | .49 wide, .35 tall |
| Clipboard | 1.76 by 2.19, deliberately large so it reads on a phone |
| Phone | .86 by 1.72 |
| Background set | z = -4.5 and beyond |

Hand props read better 1.3 to 1.6 times larger than life.

A `Space` is a position with three axes (`o`, `i`, `j`, `k`). Build objects in their own Space so they can be placed, tilted or carried.

```cpp
Space lid = base.at({0, .4f, -.3f}, tilt, roll);  // offset, then rotate about x, then z
Space turned = turnY(lid, yaw);                   // turn about its own up axis
V p = lid.pos({0, .1f, .6f});                     // local point to world
V d = lid.dir({0, 1, 0});                         // local direction to world
Space lying = flat(x, y, z, turn);                // k up, j away from the viewer: paper on a table
Space a = {{x, y, z}};                            // upright at a point
```

## Primitives

| Call | Makes |
| --- | --- |
| `ball(p, r, mat, sides)` | Sphere at a world point |
| `oval(space, mat, rx, ry, rz, n)` | Ellipsoid. The workhorse for soft forms, leaves, hair, hands |
| `box(space, mat, X, Y, Z)` | Hard box, full sizes |
| `block(space, mat, w, h, depth, corner, bevel)` | Rounded slab facing k. Phones, boards, panels, keys. `corner` ≤ half the short side, `bevel` < half the depth |
| `disk(space, mat, rx, rz, height, bevel, n)` | Rounded cylinder standing on j. Lids, coins, wheels with a tilt of PI/2 |
| `band(p, q, r0, r1, mat, sides)` | Tapered tube between world points |
| `rod(p, q, r, mat)` | Tube with round ends |
| `link(p, q, x, z, mat)` | Square beam between points, for voxel |
| `revolved(space, mat, {{rx, y, rz}, ...}, n)` | Lathe, profile from bottom to top. Cups, bottles, lamps, torsos |
| `sweep(points, r, mat, seg)` | Tube along a path. Cables, handles, rails |
| `arc(p, mid, q, r, mat)` | Curved tube. Smiles, brows, straps |
| `ring(space, rx, ry, r, mat)` | Hoop in the i-j plane |
| `Mold(outline, depth, bevel).draw(space, mat)` | Extrudes any 2D outline, concave allowed. Gears, lapels, letters, teeth. Run the outline through `smooth(poly, radius)` to round corners |
| `loop(space, mat, w,h,r, iw,ih,ir, offset, depth, bevel)` | Slab with a rounded window |
| `panel(space, w, h, PAGE or SCREEN, u0,v0,u1,v1)` | Textured rectangle |

## Ready props

`props.hpp`, life size: `table`, `chair`, `cup`, `plant`, `cameraProp`, `clipboard`, `phone`, `laptop`, `pen`.

`world.hpp`, for explainers and maps. All of these follow the scale of their Space:

| Group | Calls |
| --- | --- |
| Street | `house(a, kind, wall, roof, door)`, `shop(a, art::name, wall, trim, garage)` returns its rooftop, `van(a, color, roll, art::side)`, `tree(a, kind)`, `window`, `door` |
| People | `pawn(a, coat, skin, hat)` for maps, `figure(feet, k, person, pose)` for the full rig at any size |
| Markers | `tile(a, label, w, h)`, `pin(a, label, height, grow)`, `sign(a, words, w)`, `badge(a, TICK or CROSS or BANG, s)`, `mapPin`, `clockFace(a, hours)`, `hourglass` |
| Numbers | `odometer(a, value, digits, art::digits)`, with the digits painted by `drum()` in `sketch.py` |
| Paths | `rounded(points, r)`, `lengthOf(p)`, `follow(a, p, s)` gives a Space riding the path, `ribbon(a, p, s, mat)` draws it on |
| Motion | `pop(t, at)` to appear with an overshoot, `settleY(t, at)` to wobble after landing |

```cpp
// A van drives a route that draws itself.
Poly route = rounded({{-3,0,0},{0,0,0},{0,0,2},{3,0,2}}, .3f);
float s = lengthOf(route)*ease(timeS, cue::go, cue::arrive);
ribbon(city, route, s, TOKEN);
van(scaled(follow(city, route, s), .25f), COAT, -s/(.25f*.46f), art::logo);
```

## Scaling

`scaled(space, k)` shrinks what is drawn in it, with one catch. `block`, `box`, `disk`, `oval`, `revolved`, `ring`, `Mold` and `panel` take a Space and follow. `rod`, `ball`, `band`, `sweep`, `arc` and `link` take world points and world radii, so multiply their radii by `unitOf(space)`. `props.hpp` and `person()` use many of them. To scale those, or any group at once, open an `Inside`:

```cpp
{ Inside g(scaled(shelf, .4f)); chair({}); cup({{1,0,0}}, 1); }   // coordinates are local until the brace closes
```

## Recipes

**Start from the silhouette.** Name the three shapes that make the object recognizable and get their proportions right. Then add one detail at each smaller scale: a seam or rim, then a screw, button or stitch, then a highlight.

**Bevel everything that faces the camera.** The edge highlight makes it look solid. A bevel of 2 to 6 percent of the size suits most things, 10 to 15 for clay.

**Layer thin parts.** A label is a block .02 proud of the body. A seam is a darker ring slightly larger than the body. This avoids flicker and gives the occlusion pass something to darken.

```cpp
// Espresso cup under a portafilter: three silhouettes, then rim, then liquid.
void portafilter(Space a){
 disk(a, METAL, .42f, .42f, .22f, .05f);                       // basket
 disk(a.at({0, .13f, 0}), STEEL, .46f, .46f, .05f);            // rim
 rod(a.pos({0, 0, .4f}), a.pos({0, -.04f, 1.5f}), .085f, BLACK, 16); // handle
 for(int s:{-1,1}) band(a.pos({s*.09f, -.1f, 0}), a.pos({s*.09f, -.3f, 0}), .05f, .035f, METAL); // spouts
}
```

```cpp
// Liquid rising in a glass, driven by a cue.
float fill = ease(timeS, cue::pour, cue::full);
disk(glass.at({0, mix(.06f, .9f, fill)*.5f, 0}), COFFEE, .3f, .3f, mix(.06f, .9f, fill), .01f);
```

There is no transparency. Show a glass by its rim, base and a highlight strip, or cut it away. Show steam, water and sparks as a few opaque blobs or thin rods whose position comes from `fract(timeS*speed + i*.37f)`.

**Mechanisms**: give each moving part a function of one variable, such as the slider position. Compute every other position from it, so parts stay engaged when you retime. If parts must interlock, check the 2D profiles for overlap in a short NumPy script before rendering.

**Repeats** (tiles, teeth, windows, leaves): loop over an index and vary with `sinf(i*8.91f)`. The index keeps it stable from frame to frame.

## Textures on surfaces

`art.py` returns one RGB atlas of `ATLAS` pixels. Name its parts in `film.py` and both languages agree on where they are:

```python
REGIONS = dict(menu=(0, 0, 800, 1000), logo=(800, 0, 400, 200))   # x, y, width, height
```

Paint at `box_of('menu')` from `sketch.py`, and show it with `clipboard(a, art::menu)`, `phone(a, art::app)`, `laptop(a, 1.92f, art::site)` or `decal(a, w, h, art::logo)`. `cell(art::icons, n, 8, 2)` picks from a grid. `sketch.py` also has fitted text, antialiased sprites, curves and strokes. Plain ImageDraw shapes have jagged edges, so draw icons through `sprite()`.

Three materials show the atlas. `DECAL`, the default for `decal()`, is lit like the surface around it: paint its background in that surface's palette colour and the edge vanishes. `PAGE` is loose paper. `SCREEN` glows. Sampling is filtered, so small type stays calm at a distance.

- Match the atlas region's proportions to the panel or the art stretches. `phone` is .78 by 1.62, `laptop` 2.1 by 1.3, `clipboard` 1.6 by 2.
- Set type large. On a clipboard in a wide shot, only letters 80 px and taller are legible. Dress it for the insert.
- For anything drawn over time, return the pen position as a channel and place the pen with `sheet.point(ch[PEN_X], ch[PEN_Y], lift)`. Ink and nib then agree by construction. The demo does this with `trace()`.
- Cache the static sheet with `lru_cache` and copy before drawing on it.

## Contact and motion

- Place hands from the prop: `p.hand[1] = toRoot(p.root, phoneSpace.pos({.4f, -.2f, 0}))`. Set `p.root` before this line, because `toRoot` reads it.
- Define a shared Space once (as `listAt()` does in the demo) and use it in every shot, so a prop does not jump at a cut.
- Objects obey weight: ease out of rest, settle with a small overshoot (`+.04f*sinf(18*x)*expf(-6*x)` after landing), and sound on contact.
- Rest objects on surfaces by adding half their height. `disk`, `box` and `block` are centred on their Space.

## Materials

Names describe the original café film but are just palette slots. Body: `SKINA SKINB SKINC HAIR HAIR2 LIPS IRIS BLUSH FRECKLE`. Clothes: `COAT COAT2 SHIRT APRON PANTS SHOES WINE`. Structure: `TABLE BORDER STOOL SEAT BASE WOOD BLACK PEN GLASS`. Metal: `METAL GOLD LENS`. Signal: `ACCENT TRIM JEWEL SIGN BULB LIGHT`, where `BULB` and `LIGHT` ignore shading. Set: `WALL ARCH RAIL FLOOR SKY SKY2 STRIPE CLOUD`. Plants and food: `POT LEAF LEAF2 COFFEE SAUCER`. Streets and markers: `ROAD LAWN PANE WATER STEEL TOKEN GOOD ALERT HOUSE1 HOUSE2 HOUSE3`. Add your own through `film.MATERIALS`.

## Cost

A 1440-wide frame takes about .2 to .4 s of one core, mostly per-pixel shading, so geometry is cheap. Hundreds of primitives are fine. Thousands of balls add up, because each is tessellated twice a frame. Lower `sides` for small or distant things.
