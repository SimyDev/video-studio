# Looks

| Look | Feels like | People (`form`) | Motion | Good for |
| --- | --- | --- | --- | --- |
| `graphite` | Dark product studio, travelling highlights, one cool accent | SOFT | smooth | Hardware, tools, tech, premium product |
| `clay` | Warm seamless backdrop, rounded vinyl and clay | SOFT | 12 poses a second | Friendly explainers, apps, kids, wellness |
| `blueprint` | Drafting grid, light outlines, almost no perspective | SOFT | smooth | Mechanisms, engineering, step-by-step |
| `print` | Cream paper, ink contours, halftone shade, vermilion | SOFT | smooth | Opinion, editorial, bold tips |
| `riviera` | Sunlit sea terrace, faceted low-poly | PORTRAIT | smooth | Food, travel, lifestyle, hospitality |
| `voxel` | Neon night bar, boxes only, pixel type | BLOCK | 12 poses a second | Games, developer tools, youth |
| `woodshop` | Workshop windows, carved toys with grain and brass pins | TOY | 12 poses a second | Craft, local business, family |
| `deco` | Night skyline, brass and velvet | PORTRAIT | smooth | Luxury, finance, events |

If the user names no style, use `clay` for people stories and `graphite` or `blueprint` for objects. The first four stand on an empty studio sweep. The last four have a modelled background in `sets.hpp`.

What each look is sensitive to:

- **graphite** goes muddy when dark parts overlap. Give the hero a light or metal material and keep `ACCENT` for one thing.
- **blueprint** draws a line wherever material, depth or angle changes. Split parts by material to get lines between them. Perspective is nearly flat, so show depth by turning the object.
- **print** has two values, ink and colour. Faces turned from the light go black, so keep the key side toward the camera and avoid `BLACK` next to `PANTS`.
- **riviera** flattens shading per triangle. Lower segment counts look better here. Detail smaller than a facet disappears.
- **voxel** wants `box` and `link` only. Anything round breaks the illusion. Offset boxes by .01 or more to avoid flicker.
- **woodshop** runs grain along surface coordinates. Use `WOOD`, `BORDER` and `STOOL` for structure and painted materials for clothes.
- **deco** is low key. Dark coats vanish against the set, so add a light shirt, jewellery or brass trim.

## Changing colours

Palettes are in `looks.py`, by material name. Change brand colours there: usually `COAT` (hero garment), `ACCENT`, `WINE` (secondary accent), `BOARD` (hero prop), then caption `ink` and `accent`. Colours are the unlit base. Shading darkens them, so pick a little brighter than the target.

To add a material for one prop, use `MATERIALS` in `film.py`:

```python
MATERIALS = {'COPPER': {'default': '#c77b4f', 'deco': '#d8b36a'}, 'MATCHA': '#8fb35a'}
```

Then use `COPPER` in C++. Only `METAL`, `GOLD` and `LENS` get metallic highlights. Add yours to `shiny()` in `light.hpp` if it should too.

## A different background

For a scenic look in another place, write a function like those in `sets.hpp` and call it from `background()`. Compose it as flat layers: a low wall or counter that meets the floor, a middle layer with repeating verticals, and a far layer. Keep the centre quiet, because heads go there. It is drawn at one third resolution and blurred, so model silhouettes and skip detail. `sky()` and `ground()` hold the procedural parts.

To put a scene on the plain sweep in a scenic look, make `scenic()` return false for that shot. To give a studio look a set, add it to `scenic()` and give it a branch in `background()`, `sky()` and `ground()`.

## Adding a look

1. Copy the closest entry in `looks.py` and rename it, and add its row to `WORLD` below. `kit.py` names anything missing from the palette.
2. `light.hpp`: add a `case` in `pigment()`. Start from the nearest recipe. Decide, in order: how bright the shadow side is, what colour it shifts toward, whether edges catch light, and how metal differs.
3. `sets.hpp`: add a branch in `studio()`, or in `background()`, `sky()` and `ground()`.
4. `fonts.py` `ROLES`, and a branch in `lettering.py` `layout()`. Without a branch it uses the deco layout.
5. `score.py`: `CHORDS`, `VOICE`, `BEATS`. Without them it uses graphite.
6. Render `review.py stills` beside two existing looks. If the new one could be mistaken for a recolour, change its geometry or lens.
