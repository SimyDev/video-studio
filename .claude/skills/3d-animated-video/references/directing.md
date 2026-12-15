# Directing

Contents: story shapes, shot list format, camera recipes, timing, captions, performance, sound, several looks at once.

## Story shapes

Pick the shape before writing captions. Each row is one shot.

**Conversation or persuasion** (the example film, 14.75 s)
1. Wide: both people and the object between them. Caption is the promise of the film.
2. Close-up, speaker A. The need.
3. Overhead insert. The object slides in, with the number or fact on it.
4. Wide again, new angle. The direct question.
5. Close-up, speaker B. A beat of listening, then the answer.
6. Overhead insert. The hand completes the act. Hold on the result.

**How it works** (the zipper study, 14.5 s)
1. The whole object doing its everyday job.
2. Something lifts away to expose the inside.
3. Macro on one part, highlighted. Name the key idea.
4. The mechanism runs slowly, once, with the camera square to it.
5. Pull back, reverse the action, return to the everyday view.

**One-person tip or routine** (the starter demo, 6.75 s): wide, close-up, insert.

**Product moment**: hero silhouette with a slow arc, one part moves, close on the detail that proves the claim, hero again in its changed state.

**Before and after**: same camera twice. The only difference is the thing you are selling.

Write the script for one viewer. Every caption is something a person would say or a thing to do. Cut any shot whose caption repeats what the picture shows.

## Shot list format

```python
Shot('ask', 7.24, label='Ask directly', lines=('“Shall we shoot', 'on Tuesday?”'),
     cams=(Cam(yaw=14, pitch=6, width=7.3, at=(0, .83, 0)), Cam(yaw=-8, pitch=4, width=6.8, at=(0, .83, 0))),
     vary={'voxel': (dict(pitch=14), dict(pitch=12))},   # boxes read better from above
     settle=None, smooth=False, track=None, blur=1)
```

The camera eases from the first `Cam` to the second, starting .24 s before the cut and ending .24 s after the next one, so it is always in motion on screen. `settle=1.1` makes the move finish 1.1 s after the cut and then hold. `smooth=True` turns off the 12-poses-a-second cadence of clay, voxel and woodshop for that shot, which handwriting needs. `track=lambda t: (dx, dy, dz)` moves the target with a prop.

## Camera recipes

`width` is the world span of the frame's short side at the target. Yaw positive puts the camera on the left of the set, negative on the right. Pitch positive looks down.

| Shot | width | pitch | target `at` | Notes |
| --- | --- | --- | --- | --- |
| Wide, one person at a table | 6.3 to 5.5 | 13 to 8 | (0, .1, -.2) | Arc 20 to 30 degrees of yaw |
| Wide, two people at a table | 8.2 to 7.2 | 14 to 6 | (0, .2, 0) | Sit them at x = ±2.4 |
| Full figure standing | 5.5 to 6.5 | 5 to 10 | (0, .2, 0) | Feet at -2.1, head top near 3.1 |
| Medium | 4.6 to 4 | 5 to 8 | (x, .9, z) | Waist up |
| Close-up, speaking | 3.9 to 3.2 | 3 to 8 | (x, 1.1 to 1.35, z) | Stand the camera 35 to 50 degrees off the line between the two people |
| Overhead insert | 3.9 to 2.5 | 55 to 80 | on the prop | Start tilted, finish near flat. Add 3 to 5 degrees of roll |
| Macro | 1.8 to 1.2 | any | on the part | Check facets and raise segment counts |

- Aim the target at the chin in a close-up, and set `fy` .55 to .6 so the head clears a vertical film's caption.
- A seated person at `root.o.z=-1.75` has their face near z=-1.65. Put the target there and not at 0, or the camera orbits empty space.
- Change shot size by at least a third, or angle by 30 degrees, at every cut.
- Keep people on their own side of frame across cuts. If A is left in the wide, A looks right in the close-up.
- Move 10 to 30 degrees of yaw over a 2 to 3 second shot. Less reads as a still, more as a fairground ride. Push in by 8 to 20 percent.
- Follow the story: push toward a decision, pull back on a result.

The same numbers work in 9:16, 1:1 and 16:9 because `framing()` in `kit.py` refits them. Check stills after changing `SIZE`.

## Timing

- A shot lasts as long as its caption takes to read plus its action: about .3 s per word, minimum 1.6 s. Most land between 1.6 and 3.2 s.
- Stagger: caption lands at the cut, the gesture starts .15 to .3 s later, the result arrives in the last third of the shot.
- Leave 1 to 1.5 s at the end after the final action for the finished state.
- Anticipation sells movement. Look at a thing about .3 s before reaching for it. Lean before standing.
- `ease(t, a, b)` for moves that stay. `pulse(a, b)` for gestures that return. Overlap them by 20 to 30 percent so joints do not start and stop together.

## Captions

- Two lines, about 16 characters each. The type shrinks to fit, so a long line gets small.
- `label` names the step in two or three words. The lines carry speech or the instruction. Use curly quotes for speech.
- The second line usually takes the accent colour, so put the payoff there.
- Nothing important in the top 8 percent, bottom 18 percent or right 12 percent of a vertical film. TikTok, Reels and Shorts cover those areas with interface. Default captions already sit inside.
- A shot can have no caption. Leave `label` and `lines` empty and the veil disappears too.
- The voxel look uses a hand-drawn alphabet in `pixelfont.py`. It raises an error for a missing character, so add the glyph.

## Performance

Speech without audio reads through jaw movement, brows and one hand. Give the speaker `talk()` phrases that match the caption's rhythm, a gesture on the key word, and a smile or brow change at the end. Give the listener two blinks, a small lean toward the speaker and one nod just after the line finishes. For a film with a recorded voice, see `explainer.md`.

## Sound

`score.py` writes a phrase for every shot and a closing chord at `FINALE`. Set `FINALE` to the moment the story resolves, such as the tick, the click or the handshake, and not to the last frame.

Add an `SFX` entry for each contact the viewer sees. Place it on the contact frame by using the same cue. Slides start with the motion. Whooshes lead a cut by .1 to .2 s. Three to eight effects suit a 15-second film. Loudness is normalized for you.

## Several looks at once

Offer two to four looks when the user is choosing a direction. Share the script, timing and staging, and let geometry, set, type and instrument change. In `scene.hpp`, branch on `look` or `form` only for casting and for shots where one construction blocks the view. Use `vary` for camera changes. Compare with `python3 compare.py`.
