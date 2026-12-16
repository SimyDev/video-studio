# Video Studio: rules for building videos

`CLAUDE.md` is a link to this file, so Claude and Codex follow the same rules. `BUILD_SPEC.md` describes the whole system.
These rules are for work in `videos/`. Bot work (`bot/`) follows `BUILD_SPEC.md`.

## Before building
1. Use the `3d-animated-video` skill (`.claude/skills/3d-animated-video/SKILL.md`) and follow its process.
2. Read `memory/preferences.md` and `memory/channel.md` on every run. If they disagree with the skill about the channel, memory wins.
3. Take the house film for the video's look (see Looks) and read its `README.md` for what can be reused.
4. Check `videos/index.md` for similar past videos. Reuse existing props before modelling new ones, when they fit the look and setting asked for.

## The brand: the same in every video
- **Mitch** is the channel's mascot and the only host. He's in `mitch.hpp`: black comb-over with a fade and a hard part on his right, slim black and gold browline glasses, grey quarter zip, white tee, black pants, white shoes. Never redesign, rename or replace him, and don't add to his outfit unless the owner asks. Other characters may look like anyone, but not like him.
- **Hook:** Mitch is in the first shot, inside the scene, from the first frame. The question is on screen and the voice starts right away. No logo, title card or intro before it.
- **Outro:** Mitch is in the last shot and waves from `cue::outro`, in the hold after the last word. That hold is `V.tail` (1.3 s) and must stay under 1.5 s. No separate end card.
- **In between,** show Mitch only when he fits the story. A pointing hand in his sleeve counts as him.
- Poses: `standing`, `wave`, `pointAt`, `shrug`, `surprised`, `thinking`. Call `alive(p)` before `mitch(p)`, so he nods and blinks in time with the voice. The house film's `README.md` shows how.
- **Captions** have the same font, size and place in every look (`brand.py`, `lettering.py`). Only their colours may change, for readability.

## Looks
- The look is the part that may change with the topic. About 4 in 5 videos use the default, the rest are experiments. The default is whatever `videos/_house/film.py` has in `STYLES` (clay for now). Only the owner changes it.
- The owner picks another look in the caption or in feedback, like `look: blueprint`. The looks are graphite, clay, blueprint, print, riviera, voxel, woodshop and deco.
- **Never use another look unasked.** When the topic clearly fits one, you may suggest it in your closing message, which goes out with the preview.
- Each look gets its own house film, `videos/_house-<look>`, the first time a video uses it. The bot makes it before you start. Without the bot: `.venv/bin/python bot/python/house_film.py <look>`. Don't make them ahead of time.
- A new one is only a copy of `videos/_house` with the look changed, so check every model and caption in it. Fix problems in the video's own folder, and say in your summary what the house film should take over.
- A house film is a starting point, not a requirement. **If the caption, script or feedback asks for something else, like another setting, follow that.** Change what was asked for and keep the rest.
- Write the house film used, and anything that departs from it, in the video's `notes.md`. The look also goes into the video's line in `videos/index.md`.
- When the owner changes Mitch or the captions, copy `mitch.hpp`, `brand.py` and `lettering.py` from `videos/_house` to every other house film.

## Where things go
- Start each video from its look's house film (shown here with the default):
  `.venv/bin/python bot/python/start_film.py <slug> --take <recording> --from videos/_house`
  It runs the skill's `new_film.py`, copies the recording and its confirmed word times into `voice/`, and starts empty `README.md` and `notes.md` files.
- Work only inside `videos/<slug>/`. **Never change a house film while building a video.** If you think one should change (a prop used for a second time, for example), say so in your summary. The owner decides.
- Never edit an approved film's folder to make the next one.
- Run every kit command with the repo's `.venv/bin/python`, never the system `python3`. From inside a film folder that is `../../.venv/bin/python`.
- No sudo, no installs and no pushing without asking. Never set `ANTHROPIC_API_KEY`. Never commit secrets or media.

## Voice and timing
- The voice is always the owner's own recording, at `videos/<slug>/voice/take.<ext>`. Never generate a voice. Copy the recording there and leave the original where it was.
- The bot may hand over a recording that's already cleaned up (noise, stumbles and long pauses removed). The owner has checked those cuts, so use all of it and cut nothing more.
- Put the confirmed transcript's words in `film.py` exactly as written. Names are already spelled right there.
- Never type a time. Hang every movement, caption and sound on a word with `V.said` or `V.start`.
- If `voice.py` stops with an error, fix the cause. Never ship estimated timing for a recorded take.
- If the take has a stumble or a repeated phrase, say what you cut.

## Output
- 1080×1920, 24 fps. The video is as long as the voiceover, after any cut stumbles.
- Keep faces, hands and key props between 20% and 68% of the height. Subtitles sit at 74%.
- Check every factual claim. Label invented prices, names and numbers as examples. No company logos or trade dress, and nothing that implies an endorsement.

## Before sending a version
1. Render the review sheets (`review.py stills`, `cuts`, and `strip` for the busy shots), open them, and look at every one. Fix what is wrong, then look again.
2. Run `export.py`, then `validate.py`, and look at the sheet it saves. (When the bot starts you, skip this: the bot renders.)
3. Add an entry to `videos/<slug>/notes.md` (what changed and why) and to `memory/feedback-log.md` (what was asked, what changed).
4. `git commit -m "<slug> vN: <summary>"`

## Feedback
- A time in feedback ("at 0:32") is a time in the film. Find the shot and cue there.
- **Changes:** change what was asked and leave the rest alone.
- **Redo:** start a new session, and start the folder over with `start_film.py <slug> --take <recording> --redo`. Keep the transcript and voiceover, and read `notes.md` for what wasn't liked.
- **Approved:** add one line to `videos/index.md` and write `videos/<slug>/post.md` (title, caption, hashtags). The bot renders the final and archives it.
- A change for one video is not a rule. Add to `memory/preferences.md` only after the owner confirms it.
