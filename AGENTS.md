# Video Studio: rules for building videos

`CLAUDE.md` is a link to this file, so Claude and Codex follow the same rules. `BUILD_SPEC.md` describes the whole system.
These rules are for work in `videos/`. Bot work (`bot/`) follows `BUILD_SPEC.md`.

## Before building
1. Use the `3d-animated-video` skill (`.claude/skills/3d-animated-video/SKILL.md`) and follow its process.
2. Read `memory/preferences.md` and `memory/channel.md` on every run. If they disagree with the skill about the channel, memory wins.
3. Pick the house film to start from (next section) and read its `README.md` for what can be reused.
4. Check `videos/index.md` for similar past videos. Reuse existing props before modelling new ones, when they fit the look and setting asked for.

## Which house film
- A house film is a starting point, not a requirement. **If the caption, script or feedback asks for a different look, host or setting, follow that.** Change what was asked for and keep the rest of the house style.
- `videos/_house` (clay) is the default when nothing else is asked for.
- More house films may be added later, as `videos/_house-<name>` (for example `_house-blueprint`). One is picked per video: use the one the owner names, otherwise the default. List what exists with `ls -d videos/_house*`.
- For a different look with no house film of its own, add `--looks <name>` to the command below, then check every model and caption again in that look.
- A different look, host or setting in one video doesn't change the house film or the default. Only the owner decides that.
- Write the house film used, and anything that departs from it, in the video's `notes.md`.

## Where things go
- Start each video from the chosen house film (shown here with the default):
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
