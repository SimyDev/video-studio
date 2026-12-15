# Narrated explainers, 45 to 90 seconds

For films carried by a recorded voice: "how does X work", behind-the-scenes, industry explainers. Read `directing.md` too. This file covers what changes when a voice leads.

If the project folder has a CLAUDE.md or brief with channel rules, those win over anything here.

Contents: workflow, script, shots, showing invisible things, voice.py, subtitles, honesty, making it a series.

## Workflow

The person records the narration, so the job has a pause in the middle. Plan for it.

1. Write the script, split into shots, and put it in `film.py` as a `Voice`. Run `python3 voice.py` for an estimated length.
2. Show the user the script and ask them to edit it. It is their voice and their point of view. Build the film meanwhile, on estimated timing.
3. Deliver a draft with estimated timing and ask for the recording. Give them the script as plain text with one shot per paragraph and the line "leave a second of silence between paragraphs".
4. Put the recording in `voice/take.wav` (any common format). Run `python3 voice.py`. The film retimes itself. Read the notes it prints for changed words.
5. Recheck `stills` and `cuts`, since shot lengths moved. Then export.

Never ship a synthetic voice in place of the user's unless they ask for one.

## Script

| Part | Seconds | Job |
| --- | --- | --- |
| Hook | 0 to 3 | The question, with the subject already moving on screen |
| Wrong guess | 3 to 12 | What people assume, and one concrete reason it fails |
| Mechanism | 12 to 50 | Three steps at most, each with its own picture |
| Turn | 50 to 65 | The surprising consequence, or what it means for the business |
| Payoff | last 5 to 8 | Answers the hook in one line. Loops into the first shot if it can |

- About 150 words a minute: 150 words for 60 seconds, 220 for 90. `python3 voice.py` gives the estimate. If a platform needs a minimum length, such as TikTok's one minute for creator payouts, script 10 percent over it, since people speed up.
- Spoken sentences. One idea each. Concrete numbers and named objects over abstractions.
- A new question or contrast every 10 to 15 seconds keeps people watching.
- Cut greetings, "in this video" and summaries.

## Shots

Give each script entry its own shot and keep most between 2 and 5 seconds. A 70-second film needs 16 to 24. Split a long sentence across two shots at a comma. That is the difference between an explainer and a slide with a voice over it.

You do not need 20 sets. Build three or four **stations** and revisit them:

- **The world**: a small diorama seen from above, such as a street with a shop, a home and a vehicle. It is the wide, the map and the place where routes are drawn.
- **The person**: someone whose day this affects, at their counter, van or door.
- **The machine**: the idea made physical, such as a board, conveyor, switchboard or scale.
- **The screen**: a phone or tablet insert with art from `art.py`.

Give each station a function, build them all at the origin, and draw only the one the shot needs:

```cpp
void foreground(){
 switch(shot){case SHOT_COOK: counter(); break; case SHOT_MATCH: case SHOT_SWAP: board(); break; default: street();}
}
```

No more than two shots in a row at one station, unless something large changes there. Five shots of the same board feels like a slide.

**Diorama camera**: `Shot(..., lens=14, shadow=12)` with `Cam(yaw=30, pitch=42, width=8)` gives the isometric toy-set look. `world.hpp` has houses, shops, vans, trees, pawns, pins, signs and self-drawing routes. Build on a rounded slab. With its top at y=0 the slab floats above the floor, and with its underside at `GROUND` it rests on it. Set `shadow` to about 1.6 times the shot's width. For low close-ups in the city, leave out the buildings between lens and subject.

**Framing under subtitles**: subtitles sit at 74 percent of a vertical frame and a caption clears the top 20. Without a caption, centre the subject at `fy` .38 to .45 for tall things and .5 for a city. With one, use .5 to .54 and a wider shot. The bottom fifth stays empty on purpose, because apps draw over it.

**Change something every 2 to 3 seconds**: a cut, a part arriving, a number turning, a route drawing on. Tie it to the word: `CUES = dict(kitchen=V.said('guess', 'kitchen'))`, then `ease(timeS, cue::kitchen-.15f, cue::kitchen+.25f)`. Things should land on the word or just before it, never after.

`label` and `lines` are for the hook and for key terms, three words or so. Leave most shots without them, since subtitles already show the words.

## Showing invisible things

| Idea | Picture |
| --- | --- |
| Estimate or score | A dial, a bar filling, a thermometer, a number on a flip card |
| Comparing options | Two or three lanes side by side, one lights up |
| Matching | Pegs and slots, strings pinned between two rows |
| Optimization | Many faint paths, one thickens and the rest sink |
| Waiting, delay | A queue of objects, a clock hand, steam fading |
| Data arriving | Tokens dropping in a tray, cards sliding on a belt |
| Trade-off | A balance that tips as blocks are moved |
| AI answering | A desk bell, a switchboard and a form filling in. Skip glowing brains and robots |

One metaphor per film. If orders are blue tokens in the first shot they stay blue tokens throughout.

## voice.py

```python
from voice import Voice
V = Voice([
    ('hook',   'How does an app pick your driver?'),
    ('closest','Most people think it is whoever is closest.'),
    ('reveal', 1.5),                       # silent beat
])
VOICE, DURATION = V, V.duration
CUES = dict(closest=V.said('closest', 'closest'))
SHOTS = [Shot('hook', V.start('hook'), ...), Shot('closest', V.start('closest'), ...), Shot('reveal', V.start('reveal'), ...)]
```

`assets/examples/plumber-schedule` is a complete film made this way. Read its `film.py` before writing yours.

Define `V` above `CUES`, `SHOTS` and `SFX`. Never type a time in a narrated film. Use `V.start`, `V.end`, `V.said(shot, word, nth=1, after=False)`, so the recording can retime everything.

- **Recordings**: `voice/take.*` holds everything. `voice/<shot>.*` overrides one shot, for redoing a fluffed line.
- **Alignment**: a recording needs `faster-whisper` (`pip install faster-whisper`, about 480 MB of model on first use, runs locally). If it is missing or fails, `voice.py` stops with an error and never falls back to estimates. Any other tool's output works as `voice/take.words.json`, a list of `{"word","start","end"}`.
- **Ad-libs**: if the notes show the speaker changed words, update the script to what was said so subtitles match. The take is right, the script is wrong.
- **Mouths**: `p.mouth = ch[VOICE]` moves a character with the narration. Use it only when that character is the narrator.
- **Mix**: narrated films are mastered to -14 LUFS, music steps back under speech. `MUSIC = .35` in `film.py` lowers the bed further, default .5.

## Subtitles

On whenever `VOICE` is set. `SUBTITLES = False` turns them off, for example if the user adds them in the app. They sit at 74 percent of a vertical frame, above app buttons, so keep faces, hands and key props between 20 and 68 percent.

## Honesty

- Check factual claims against sources before recording, and give the user the list with links. If a company has not published how its system works, the script says "systems like this usually". Put no internal numbers in its mouth.
- Show a brand by category, colour and object. Leave out logos and trade dress, and do not imply endorsement.
- Mark invented examples as examples.
- Remind the user of the AI-content label, and the paid-partnership label when a sponsor is involved.

## Making it a series

Recognition comes from repetition. Choose once and keep: one look and palette, one lens habit, caption style, music, and a recurring host or mascot.

```sh
python3 <skill>/scripts/new_film.py films/002-scheduling --from films/001-drivers
```

This copies the earlier film, with its cast, props, palette and stations, minus its renders and recordings. Move props used twice into `props.hpp` and the host into a function there, so the fifth film starts with a full toy box. Never edit a published film's folder to make the next one.
