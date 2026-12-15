---
name: 3d-animated-video
description: Make finished 3D animated videos from code alone, with modelled characters, props, sets, camera moves, captions, music and sound effects, timed to the user's own recorded voiceover or to captions only, rendered to MP4 by a bundled C++ software renderer. No Blender, Three.js, GPU, stock assets or AI video model. Use this whenever someone wants a 3D animation, 3D explainer, "how does X work" or behind-the-scenes explainer video, clay, low-poly, isometric, voxel, wooden-toy, blueprint or halftone style video, 3D character short, product-mechanism film, or a vertical 3D Reel, TikTok or Short, even if they only say "make the next video", "animate this script" or "make a cute 3D video about X". Also use it to change, retime, restyle, re-voice or re-render a film made with this kit (a folder with film.py, scene.hpp and engine.cpp). Not for flat 2D motion graphics, screen recordings, slideshows or editing existing footage.
---

# 3D animated video

You direct and build a short 3D film in code. A small C++ rasterizer draws real geometry with shadows, occlusion and lens blur. Python handles cameras, captions, sound and encoding. Every frame is a pure function of time, so any moment can be rendered alone, checked and fixed before the full render.

`assets/starter` is a working film project. You replace its story, cast, props and staging and keep its engine. Two finished films show how it is used: `assets/examples/plumber-schedule`, a narrated 62-second explainer with a toy city, crew and planning board, and `assets/examples/deal-encore`, the 14.75-second two-person scene in four looks from which the kit was extracted.

**Choose something else when** the piece is flat type, UI or charts (use an HTML or Remotion video skill), when it needs photorealism, cloth, fluid or imported meshes (use Blender), or when it edits existing footage.

## Start

```sh
python3 <skill>/scripts/new_film.py <project folder> --looks clay --size 1080x1920
```

To continue a series, use `--from <earlier film folder>` in place of `--looks`. It carries over the cast, props and palette.

The script checks the toolchain, copies the starter, builds it and renders a contact sheet of the demo. Look at that sheet first: it shows what the kit does by default and proves the machine can render.

On an 8-core M2, rendering takes 1.3 seconds per second of vertical film for a simple scene and up to 3.5 for a dense one such as a model city, so one to four minutes for a one-minute film. A draft takes a fifth of that, a contact sheet a few seconds. Iterating is nearly free, so look often.

**Two kinds of film.** A short (6 to 20 s) is told by captions. An explainer (45 to 90 s) is told by a recorded voice, and the voice sets every time in the film: read `references/explainer.md` before writing the script, because it changes steps 1, 3 and 7 below.

## Process

Work in this order. Each step is cheap to change until the next one depends on it.

1. **Beat sheet.** One idea. A short has 3 to 6 shots, an explainer 16 to 24. Write one line per shot: what changes on screen, the caption, the shot size. If a shot changes nothing, cut it. If the user gave a topic and no script, write the script yourself and move on. Read `references/directing.md`.
2. **Look.** Pick one of eight looks by subject and audience, or several if the user wants options to compare. Read `references/looks.md`.
3. **Shots, captions and cues in `film.py`.** This file is the only home for times. Name every moment that matters in `CUES` and refer to the name everywhere else, so a retime moves pose, ink, sound and cut together.
4. **Model in `scene.hpp`.** Build the hero prop first, since the story hangs on it, then cast, then set dressing. Register each in `solo()` and check it with `python3 review.py turn <n>` before staging it. Read `references/modelling.md` for primitives and props, `references/characters.md` for people.
5. **Stage and frame.** `python3 review.py stills --raw` shows the start, middle and end of every shot. Fix composition now, with still poses.
6. **Act.** Add motion with `ease`, `pulse`, `talk` and `blink`, tied to `cue::` names. Check each movement with `python3 review.py strip <from> <to>`, and faces, hands and contact with `python3 review.py shot <name>`, because the contact sheets are too small to show them.
7. **Type and sound.** `review.py stills` adds captions. Put an entry in `SFX` for each visible contact. Run `python3 score.py` alone, because it fails in one second where a render fails in thirty.
8. **Draft, then look at the cuts.** `python3 export.py --draft`, then `python3 review.py cuts`. Props, gaze and hands should agree across each cut.
9. **Final.** `python3 export.py && python3 validate.py`. Open the `review/check-*.jpg` sheet it writes, which is decoded from the delivered MP4. With several looks, `python3 compare.py` tiles them in sync.

Open the images you render and judge them. Passing validation only means the file is sound. A wrist through a table, a face hidden by a caption or a prop that jumps at a cut shows up only to someone who looks.

## Where things live

| To change | Edit |
| --- | --- |
| Length, size, looks, shots, cameras, captions, cue times, effects | `film.py` |
| Who and what is in the scene, staging, acting | `scene.hpp` |
| Paper, signs, phone and laptop screens, handwriting | `art.py` |
| Palettes, lens, cadence, caption colours | `looks.py` |
| Shading recipes, skies, floors, scenery | `light.hpp`, `sets.hpp` |
| Reusable props, people | `props.hpp`, `rig.hpp` |
| Streets, vans, markers, routes, counters, small people | `world.hpp` |
| Drawing helpers for `art.py` | `sketch.py` |
| Caption layouts, fonts | `lettering.py`, `fonts.py` |
| Narration script, alignment, subtitle breaks | script in `film.py`, rest in `voice.py` |
| Chords, instruments, effect sounds | `score.py` |
| Rasterizer, passes, plumbing | `core.hpp`, `render.hpp`, `kit.py`. Rarely needed |

`kit.py` regenerates `film.gen.hpp` and rebuilds the engine whenever a source is newer, so there is no build step to remember. In C++ the film arrives as `timeS` (seconds), `shot` (`SHOT_WIDE` and so on), `cue::name`, `CUT[i]`, `DURATION`, `look`, `form`, and per-frame values from `art.py` as `ch[NAME]`. Named parts of the `art.py` image are `art::name`. `ch[VOICE]` is the narration's loudness.

## What makes these films work

- **The first frame is the thumbnail.** Title up, subject readable, camera already moving.
- **Alternate sizes.** Wide to place people, close for a line, overhead insert for the thing that matters. Two similar shots in a row look like a mistake.
- **Cut on motion.** Cameras drift through both ends of a shot. The kit does this unless you set `settle`, which is for shots someone has to read.
- **One action at a time,** with about half a second of stillness after it so it registers.
- **Contact sells weight.** Feet on the floor, fingers on the object, a shadow under it, a sound when it lands. Compute contact points from the prop (`Sheet::point`, `Space::pos`) so they cannot drift.
- **People are never frozen.** Breath, blinks and a listening nod run even when a character has nothing to do.
- **Detail goes where the camera goes.** The hero prop earns stitching, screws and a label. The background earns a silhouette.
- **A look is more than a palette.** Geometry, lens, cadence, type and instrument change together. Recolouring one film four times gives one film.

## Rules the engine depends on

- `foreground()` runs twice per frame, for shadow and picture. No randomness, no state kept between frames. For variation, use `sinf(i*8.91f)` on an index.
- Keep units. Tabletop y=0, ground y=`GROUND` (-2.104), a seated head near y=1.6 to 2. Rigs, sets, chairs and tables share them.
- Two faces at the same depth flicker. Offset coplanar surfaces by at least .003.
- Geometry that crosses the lens is dropped, not clipped. Keep it at least half a unit in front of the camera.

## Deliver

Give the user the MP4 paths, length and size, a contact sheet image if they can see one, and one sentence per look. Fill in the project's `README.md`. State what you invented, such as names, prices and quotes. Say which problems you saw and left. If they want to edit it themselves, point to `film.py` first.

## References

- `references/directing.md`: story shapes, camera recipes with numbers, timing, captions, sound
- `references/explainer.md`: narrated 45 to 90 second films, scripts, voice.py, subtitles, running a series
- `references/looks.md`: the eight looks, how to choose, how to add one
- `references/modelling.md`: primitives, recipes, materials, sets, textures on surfaces
- `references/characters.md`: casting, posing, acting, hands, walking
- `references/troubleshooting.md`: symptoms, causes and fixes
- `references/deal-encore.md`: how the example film is built and how to lift parts from it
