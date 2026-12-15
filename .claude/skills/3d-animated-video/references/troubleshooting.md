# Troubleshooting

## Picture

| Symptom | Cause | Fix |
| --- | --- | --- |
| Speckled or striped surface that shimmers | Two faces at the same depth | Offset one by .003 to .01, or shrink the hidden one |
| A black or missing patch on a `Mold` | Outline crosses itself, or the bevel is wider than a narrow part | Simplify the outline, lower the bevel |
| Object vanishes when the camera is close | It crossed the near limit and was dropped | Move it back, or raise `width` |
| Shadow ends in a straight line | Outside `SHADOW_SPAN` | Raise it, or set `shadow=` on that shot. Larger spans give softer, coarser shadows |
| Object looks like it floats | No contact shadow, or wrong height | Check half-heights. `disk`, `box` and `block` are centred |
| Arm stretched or elbow straight | Wrist target over 1.45 from the shoulder | Move the person or the target |
| Elbow pops up at table height | `elbowFloor` is still .17 without a table | Set it to -9 |
| Head buried in the chest | `nod` or `lean` too large | Keep nod under .4, lean under .2 |
| Head hidden by the caption | Shot too tight, or subject too high in frame | Raise `fy` or `width`, or drop that shot's caption |
| Person blocks the prop in one look only | BLOCK and SOFT heads are wider | Use `vary` for the camera or branch the staging on `form` |
| Face in darkness | Key light comes from upper left, from upper right in deco | Turn the person or the camera toward it |
| Print on paper unreadable in the wide | Expected | Show it in an insert. In the wide it only needs to look like a page |
| A label shows as a pale square on its surface | Its background is not the surface's palette colour. Use `'#' + LOOKS[look]['palette']['SAUCER']` and `decal()` |
| Small version of a prop has fat tubes or giant joints | It mixes world-radius calls into a scaled Space. Use `Inside` |
| Buildings in front hide the subject of a low city close-up | Leave out or lower what stands nearer the lens than the subject in that shot |
| Curves look polygonal in a macro | Segment count | Raise `sides` or `n` on that call |
| Skin or wall has faint speckle | Occlusion sampling at low preview width | Disappears at full render size |

## Motion

| Symptom | Fix |
| --- | --- |
| Prop jumps at a cut | Its position is written twice. Share one Space function, animated by cue times, across shots |
| Handwriting stutters | Add `smooth=True` to that shot |
| Walk slides | Root speed must be `4*length` per phase |
| Movement feels robotic | Everything starts and ends together. Offset channels, let the eyes lead |
| Nothing seems to happen | One action per shot, larger, with the camera square to it |
| `validate.py` lists frames that change as much as a cut | A value jumped. Look at `review.py strip` around that time. Often an `if(timeS>...)` without an ease |

## Build and render

| Symptom | Fix |
| --- | --- |
| `use of undeclared identifier 'SHOT_X'` or `cue::x` | Add it to `film.py`. Names there become C++ constants |
| `use of undeclared identifier 'MATCHA'` | Add it to `film.MATERIALS` |
| `no member named 'menu' in namespace 'art'` | Add it to `film.REGIONS` |
| `becomes a C++ name` | Shots, cues, channels and regions turn into C++ names, so `long` or `new` cannot be used. Pick another word |
| `no matching constructor` or narrowing error on a `V` | Write floats as `.5f`. A double in braces does not convert |
| Python `AttributeError` about `film` | Import `kit` first, or use `from kit import film` |
| `unknown font` or odd type off macOS | `fonts.py` prints the fallback it chose. Install the first family in each pattern or point the role at a file |
| `pixelfont.py has no glyph` | Add seven rows of five bits |
| Voice notes say little of the script was recognized | Wrong file, or the script changed after recording. Update the script in `film.py` to what was said |
| `"word" is not said` | The cue names a word no longer in that shot's script |
| `cannot load faster-whisper` | Wrong Python, or not installed. Use the project's `.venv/bin/python`, or supply `voice/take.words.json` |
| `faster-whisper failed on` | The error in brackets is the cause. `metadata_errors` means PyAV is too new: install `av==18.1.1` |
| Cuts land inside words | Pauses between shots are too short. Pause longer, or record one file per shot |
| Score is wrong length or fails | Run `python3 score.py`. It is quick and names the line |
| Encode fails | `ffmpeg -encoders | grep 264`. The build needs libx264 |
| Grain differs between runs | It should not. Frames are deterministic. Look for `rand` or static state in `scene.hpp` |

## Before you call it done

1. `review/check-*.jpg` opened and looked at, for every look.
2. `review.py cuts` opened. Same people, props and gaze on both sides of each cut.
3. Every hand that should touch something touches it, at the contact frame.
4. Every caption readable at phone size, and spelled correctly.
5. Facts, prices and names on props match the captions.
6. The last second shows the finished state, not a hand covering it.
7. `validate.py` prints ok for every file you deliver.
