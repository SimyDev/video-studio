# Video Studio: Build Spec

## What we're building
An automated pipeline on the USAB (my Ubuntu Server AI Box) that turns a voiceover I
record into a finished 9:16 explainer video. I review it and ask for changes through a
Telegram bot.

- What the channel is about: `memory/channel.md`
- My confirmed style rules: `memory/preferences.md`
- How films are made: the `3d-animated-video` skill in `.claude/skills/` (my own tested
  kit: C++ software renderer + Python, no GPU, no Remotion). Read its SKILL.md before
  phase 3. Where the skill and `memory/` disagree on channel rules, `memory/` wins.

## How to work through this spec
- Build **one phase at a time** (see "Phases" at the bottom). At the end of each phase,
  stop, tell me exactly how to test it, and wait for my OK before starting the next.
- Ask me before installing anything system-wide (apt packages, Docker images, services)
  or opening any port.
- Never commit secrets. Keep them in `.env` (gitignored).
- Check the current docs before using a library, CLI flag or API. Don't rely on memory
  for flags or limits.
- Check the USAB's hardware first (`nproc`, `free -h`, `df -h`, `nvidia-smi` if present)
  and size things to it.

## The flow
1. I record a voiceover on my phone or laptop and send the file to the Telegram bot, with
   the topic as the caption (e.g. "doordash drivers"). I can add tags for the look and the builder: "doordash drivers #look-blueprint #astra".
2. The bot saves it on the USAB, checks it with ffprobe, and replies with its format and
   length plus **[Use Claude] [Use Astra 6.3] [Later]**.
3. **Start** → the AI creates a film folder from the house film, aligns my recording
   (word-level timings), shows me the transcript to confirm (from phase 5), builds the film
   with the `3d-animated-video` skill, checks its review sheets, and renders a draft
   (`export.py --draft`).
4. The bot sends the preview (v1) with **[Approve] [Changes] [Redo]**.
5. I reply to a preview with feedback (e.g. "add a smooth pan at 0:32", "change the
   character to a woman with a hat"). The AI resumes the same session and makes v2.
   Repeat as needed.
6. **Approve** → full-quality render → send me the final as an uncompressed file, with the post
   text under it → copy the final files to the NAS → verify the copy →
   delete the local media → the bot confirms with the NAS path.
7. The bot suggests 0–3 preference "lessons" from this video's feedback. I confirm or
   skip each one. Only confirmed ones go into `memory/preferences.md`.

**Two ways to start a video:**
- **Voiceover first** (the flow above): I record from my own script. The AI transcribes the
  take and writes the film's `Voice` entries from what I actually said, split into shots.
- **Script first** (optional, from phase 6 on): `/script <topic>` → the AI drafts a script
  following the skill's `references/explainer.md` structure, with a fact-check list and
  links → I edit it, record it and send the take. Same flow from step 2.

## Channels
One bot and one flow, with a file per channel in `channels/`. **tech** is the default and works as the rest of this spec says.
**sports** (2D, sports explained with data, with a look of its own for every video) is for a separate account. How its films are made is in AGENTS.md.

- **Picking one:** `#sports` or `#tech` in the caption of a recording. Without a tag it's tech. `/sports` makes the next recording
  a sports video, and `/sports <video>` moves one that isn't started yet.
- **A channel's file sets:** where its films are (`films`), its folder on the NAS (`archive`), its index, brief and preferences, its
  own kit (`style`, or null for the 3D kit's looks), whether I pick each video's look from four stills (`pick_look`), host, end card, whether numbers have to be proven (`stats`) and its sponsors.
- **A third channel:** add `channels/<name>.json`, a house film at `<films>/_house`, the files it names, and a section in AGENTS.md.
  `films` has to be one folder deep in `videos/`. The tag and the command are there after a restart.
- **Stats (sports):** after the transcript check there's a step `checking_stats`. The AI writes `data/stats.json` from the source files and
  every entry says where in the file the number is. `stats.py` then compares each value with its file, and each number I say with
  its stat. If something is missing or different, the bot asks me in Telegram and the job waits in `awaiting_stats`. Nothing is built until it's right.
  - **On/off:** `/stats` switches this check for all sports videos (setting `stats_check`, on by default), also from the button under a
    stats question or by writing "turn the stats check off". Off: no AI run and no questions, the film gets `stats.json` as it is, and videos
    that wait in `awaiting_stats` go on by themselves. The bot puts `data/unchecked` in the film's folder, so `check.py` leaves the numbers alone
    there but still checks the layout, the safe zone and the disclosure. The preview's list says it wasn't checked. On again: from each video's next version.
  - Sources: a CSV, JSON or text file sent to the bot, or put in the video's `data/` folder. My own answer counts as one too.
  - Or a sports data API: fill in `stats.api` in `channels/sports.json` and put its key in `.env` as `SPORTS_API_KEY`. The bot
    makes the requests. The AI never sees the key.
  - The check runs again before each render, with the house film's version of the code. The film's data is read-only while the AI builds.
  - Each preview comes with a list of its stats, their sources and dates.
- **Picking the look (sports, hyper kit):** after the transcript and stats checks there's a step `making_looks`, for every new video and every redo. It runs twice, and waits in
  `awaiting_look` both times. Nothing is built before I pick. Why: one good still doesn't show whether an idea has anywhere to go, and films that came from one stayed in one spot.
  - **Ideas:** the AI writes six in words (`pitches.json`), each with a route of 8 to 10 different places. The bot checks the counts and sends them as one message. I tick one or two and tap Draw,
    or write it: "B and E", "A with C's ending", "new ones, funnier".
  - **Storyboards:** two, of three frames each: the opening, a middle and a late moment, in three different places. One idea gets drawn in two styles. Sent as one album, A1 to B3. I pick one, with
    changes or a mix, go back to the same ideas, or ask for new ones. What I turned down doesn't come back.
  - **The film:** the frames decide the art and the route decides the places. `PLACES` in `film.py` has the place of every shot. `check_film.py --places` counts them: at least 60% as many places as
    shots (8 or more), and no more than two shots in a row in one. It can't see whether two places look different, so the AI checks that on the review sheets.
  - Saved styles skip it, and films from before this keep working. State: `pitches`, `chosen` and `pitchesBefore` in `jobs.looks`. Code: `readPitches` and `routeOf` in `lookpick.ts`, `pitchesPrompt`,
    `boardsPrompt` and `boardRules` in `prompts.ts`, `sendPitches` and `sendBoards` in `bot.ts`, and `_house-hyper/looks.py`.
- **Picking the look (sports, classic kit):** the same step, once. The AI that
  will build the video makes 4 stills in 4 really different looks (idea, layout, lettering and illustration), of the same moment with the same stats.
  The bot sends them as one album, labelled A to D, each with a name and one line about the idea, and the job waits in `awaiting_look`. Nothing is built before I pick.
  - **My answer:** a button, or a message: one look, one with changes, a mix ("A with C's lettering") or "4 new ones", with what they should be like. Looks I
    turned down don't come back. After a button the bot asks what I like or want different, and I can skip that. If it isn't clear which one I mean, it asks.
  - **The film has to match that still.** My choice and my own words go to the AI word for word, and the bot writes them into the video's `notes.md`.
  - `style: <name>` skips the step, also as the answer to it. A change keeps the look the video has. With `#compare` both builders get the look I picked.
  - The stills are in `videos/sports/<slug>/looks/v<version>-<round>/`, with their code in git and the pictures not. `_house/looks.py` draws them, and refuses typed numbers, other
    stats than the rest, text outside the safe area, and two looks with the same lettering, the same layout or the same light and dark.
  - State: `jobs.looks` (JSON). Code: `bot/src/lookpick.ts`, `makeLooks` in `steps.ts`, `looksPrompt` in `prompts.ts`, `sendLooks` in `bot.ts`.
- **Two kits (sports):** `classic` is the first kit, `videos/sports/_house`: flat pictures and charts, drawn by Python. `hyper` is `videos/sports/_house-hyper`: films drawn in a
  browser (HyperFrames, in `hyper/`), as one world with light, texture and a moving camera. `/kit` switches for new videos and redos (setting `kit:sports`; `"kit"` in
  `channels/sports.json` until I've chosen). **Going back has to stay easy:** a film keeps the kit it was made with, the classic kit stays complete, and it works without `hyper/`.
  - Claude only: Codex's sandbox blocks what a browser needs to start, so Codex videos and `#compare` use classic. For Claude the bot looks up the browser itself and
    passes its path on (`browserEnv` in `engine.ts`), because HyperFrames can't check it inside the sandbox. The browser and `hyper/` are read-only there.
  - A film or look with a `world.js` is hyper, and any other classic. The script names are the same in both, so the bot's steps are too. Code: `bot/src/kits.ts`, `hyper/stage.mjs`.
  - Every promise about stats, safe area, captions and sponsors holds in both. `bot/test/hyper_test.py` tries to get around them.
- **Sponsor (sports):** `sponsor: <name>` in the caption or in feedback, `sponsor: off` to remove it. Off by default. Names and the
  disclosure text are in `channels/sports.json`. A film with a sponsor but without its disclosure doesn't render.

## Script files
A recording can come with a script file (`.md`). It's optional: without one everything works as before. `bot/src/scriptfile.ts`
reads it, and `videos/_scripts/sports-test-script.md` is an example.

- **Pairing:** a `.md` and a recording in one album belong together. Otherwise the `.md` waits 10 minutes for the next recording
  (a voice note counts too, then). The bot says what it paired and what it found. An album with more of either isn't guessed at.
- **What it reads,** each under its own heading: Video ID, title, voiceover script, the scene list table (VO line, component, data
  keys), the `stats.json` code block, and "Not 100% sure" in the check list.
- **Channel:** a file with a `stats.json` block is for sports, unless I tag `#tech`.
- **Folders:** the Video ID is the name of all the video's folders. If it's taken, `-2` is added and the bot says so.
  `data/<video-id>/` has `stats.json` and the parsed `script.json`. The film gets its numbers from there. The `.md` goes to the NAS.
- **Stats:** every stat needs a key, value, label, source and as_of (one day). A value is a number, a text like `9-4-1`, or a list.
- **It stops and asks** when a stat isn't complete or the scene list uses a key that isn't in `stats.json`. I answer in the chat, or
  send the corrected `.md` with the same Video ID. A `#tech` video needs the corrected `.md`.
- **Said against written:** with the transcript the bot sends every line I said differently, other numbers first. "51%" and
  "fifty-one percent" are the same. The film uses what I said.
- **Not 100% sure:** after the transcript check each item gets its own message with **[It's right] [Fix it]**. Nothing is built until all
  are answered (`awaiting_check`). A correction changes `stats.json` and goes to the AI.
- **The scene list is the build plan:** one row after the other, with its component and its keys.
- **Only content:** plain code reads the file, and nothing in it is run. The AI gets the parsed parts, marked as data.
  Only my own caption and my answers count as instructions.

## Components
| Part | Choice | Notes |
|---|---|---|
| Language | TypeScript on Node 22 | My main stack |
| Telegram bot | grammY | Long polling, pointed at the local Bot API server |
| Local Bot API server | Docker, `--local` mode | Removes the 20 MB bot download limit and allows uploads up to 2000 MB. Needs `api_id` + `api_hash` from my.telegram.org. Follow Telegram's steps for moving a bot from the cloud API to a local server. |
| Video | `3d-animated-video` skill | C++17 software renderer + Python (NumPy, Pillow) + FFmpeg with libx264. CPU only. Each video is a film folder made by the skill's `new_film.py`. |
| Voice alignment | the skill's `voice.py` | Uses `faster-whisper` ("small" model, CPU, int8, ~480 MB download on first use) for word timings. Subtitles are rendered by the kit. |
| Audio clean-up | DeepFilterNet's `deep-filter` 0.5.6 + FFmpeg `loudnorm` | One program in `bot/tools/` (not in git). `bot/scripts/get-deep-filter.sh` downloads it and checks its checksum. Fillers and stutters are found with the same Whisper model, prompted to write down every sound. |
| Caption fonts | fontconfig fallbacks | The kit looks for macOS fonts first, then `fc-match` fallbacks listed in `fonts.py`. Install the fallback fonts for the house look on the USAB so captions match my Mac renders. Barlow (blueprint, and small print labels), Libre Bodoni (riviera) and Cinzel (deco) are in `~/.local/share/fonts/video-studio/`, from Google Fonts under the Open Font License. The other looks use fonts from Ubuntu. |
| AI builder | Claude Code (`claude -p`) or Codex (`codex exec`, GPT-6.3 Astra) | Chosen per video, behind one `Engine` interface: see AI builders. Save the session ID per job and resume it for feedback. |
| Job tracking | SQLite (better-sqlite3) | `~/video-data/jobs.db` |
| Media checks | ffprobe / ffmpeg | |
| Services | systemd | Units for the bot and the Bot API server, timers for backup and cleanup. Everything must come back after a reboot. |

## Folder layout
```
~/video-studio/                 ← this repo, code only (pushed to private GitHub)
├── BUILD_SPEC.md
├── CLAUDE.md / AGENTS.md       ← how to build a video (Claude / Codex); same rules
├── .claude/skills/3d-animated-video/   ← the film kit (skill, starter, examples)
├── channels/                   ← one settings file per channel: tech.json, sports.json
├── logs/timings.csv            ← how long each step took (gitignored)
├── fonts/                      ← typefaces for a video's own lettering, with their licenses
├── styles/<name>/              ← a saved style: STYLE.md, preview.png, source.json, files/
├── data/<video-id>/            ← from a script file: stats.json and script.json
├── memory/
│   ├── channel.md              ← what the channel is
│   ├── preferences.md          ← my confirmed taste rules (read every run)
│   ├── channel-sports.md, preferences-sports.md   ← the same for the sports channel
│   ├── glossary.md             ← names Whisper gets wrong, spelled right (from phase 5)
│   └── feedback-log.md         ← every request + what changed (history)
├── videos/
│   ├── index.md                ← one line per past video
│   ├── _house/                 ← the default house film (clay for now): Mitch, brand, toy box
│   ├── _house-<look>/          ← made the first time a video uses that look
│   ├── _mascots/               ← the five mascot designs I chose from
│   ├── sports/                 ← the sports channel: index.md, _house/ and _house-hyper/ (its two kits) and its videos, each with data/
│   └── 2026-12-15_doordash-drivers/   ← new_film.py ... --from videos/_house
│       ├── film.py, scene.hpp, art.py, ...   ← code (in git)
│       ├── notes.md            ← brief, feedback, version history
│       ├── voice/              ← my recording        (gitignored)
│       ├── out/                ← draft + final MP4s  (gitignored)
│       └── review/             ← contact sheets      (gitignored)
└── bot/                        ← Telegram bot + job runner

~/video-media/<slug>/           ← NOT in git. Incoming voiceover before a job starts.
~/video-data/jobs.db            ← NOT in git. Job state.
```

- New videos start from the default house film, `videos/_house`, or from `videos/_house-<look>` when I
  name a look. If my caption, script or feedback asks for something else, like another setting, that wins.
  Never edit an approved film's folder to make the next one.
- When a prop gets used twice, the AI suggests moving it into `_house` in its summary, and I decide.
  The builder never changes a house film itself: they're read-only while it runs.
- `.gitignore` must cover each film's `voice/`, `out/`, `review/` and the compiled engine
  files. Film folders themselves are small; only media gets big.

## Brand and looks
This is about the tech channel. The sports channel has none of it: see "Channels".

- **The brand never changes:** the mascot (Mitch), the caption style, the hook format, the outro and my voice.
- **The look can change with the topic.** About 4 in 5 videos use the default (clay for now), the rest are
  experiments. The default is the look of `videos/_house`.
- Mitch is in the first shot as part of the hook (no intro before it), in the last shot with an outro under
  1.5 s, and in between only when he fits the story.
- Captions use the same font and place in every look. Only their colors may change.
- I set a look in the caption or in feedback: `#look-blueprint` or `look: blueprint`. An unknown name gets buttons with the eight
  looks. Without one, the default is used, and the AI may suggest another look in the preview message when
  the topic clearly fits it.
- The bot makes a look's house film (`bot/python/house_film.py`) the first time a video uses it, as a copy of
  the default one, and commits it. It doesn't make them ahead of time.
- The look of each approved video is recorded in `videos/index.md`, to compare how they perform.

## Saved styles
- A style is the look of a finished video, kept in `styles/<name>/` (in git, with its one small preview picture) so any later video can have it.
  What's in it and how to build with it is in `AGENTS.md`, for both builders. The folders are the only list: nothing else names them.
- **Saving:** `/savestyle <name> [video] [v4]`. Without a video it's the newest one. The code comes from the version's commit, so work that's going on
  isn't in it. Recordings, stats and renders stay out. The bot fills in the colors and the file list, takes the fullest of 12 frames as the picture, and the
  AI (Sonnet, no tools) describes the rest from the code. If the AI fails it's saved anyway, and the bot says so.
- Names have lowercase letters, numbers and dashes. An existing name is only replaced, and a style only deleted, after a button.
- `/styles` lists them, `/style <name>` shows one with its picture, and `/deletestyle <name>` removes it (git keeps it). Plain messages can save, list and show.
- The colors stay as they are, or are open for every video. A button under the style changes that.
- **Using one:** `style: <name>` or `#style-<name>` in the caption, a `Style: <name>` line in the script file, or the same in feedback. Another style than the
  film has makes it a redo. A redo without one gets a new look (for sports: one I pick). The style's channel is used if I name no other.
- A name that doesn't exist, or a style of the other channel, is never guessed: the bot shows the list, and nothing starts until I pick.
- `bot/src/styles.ts` (the folders), `stylebot.ts` (the commands), `start_film.py --style`. Builders can read `styles/`, not change it.

## Job states
`received → queued → aligning → awaiting_transcript → queued → building → rendering_preview → awaiting_review`
`→ (queued → building → …) → approved → rendering_final → archiving → learning → archived`

- A video with a script file has the step `checking_script` after the transcript check. It waits in `awaiting_stats` or `awaiting_check`.
- Sports videos have two steps more before building: `checking_stats`, which waits in `awaiting_stats` when it has a question, and for a new video or a redo
  `making_looks`, which always waits in `awaiting_look`. With the hyper kit it comes twice: for the ideas and for the storyboards.
- A script from `/script` is a job too: `queued → writing → script_ready`, and again for each change.
- If the NAS can't be reached, an approved job waits in `waiting_for_nas` and is tried every 30 minutes.
- Any step can go to `failed`: the bot sends me the step, a short error excerpt and **[Retry]**.
- If the film itself is the cause (its check, the preview render or the final render failed), there's **[🔧 Fix]** too. The AI that made the video gets the error and
  repairs it. The version keeps its number and gets a new preview, also if it was already approved: I approve it again. Retry only runs the step again.
- Jobs with no activity for 7 days → `abandoned` → local media deleted (code and notes kept).
- **One job runs at a time.** The rest wait in a queue. Rendering is heavy and AI runs count
  against my plan's usage.

Minimum tables:
- `jobs`: id, slug, title, status, created_at, updated_at, voiceover_path, duration_s,
  engine, model, effort, compare, twin_id, session_id, current_version, preview_message_ids, nas_path, look, style, channel, sponsor, script, looks, archived_path, archived_version, error
- `versions`: job_id, version, kind (initial | change | redo), feedback_text, git_commit,
  preview_path, created_at

## Telegram bot
- Only respond to my chat ID (`ALLOWED_CHAT_ID`). Silently ignore everyone else.
- Long polling only. No inbound ports, no public URL.
- Accept audio sent as a file/document or as audio. If I send a Telegram voice note
  (recorded inside Telegram, compressed), reply asking me to send the original file instead.
- On receipt, reply with: slug, codec, sample rate, bit depth, channels, duration.
  Warn if it's lossy, under 44.1 kHz, or 16-bit.
- Buttons: **[Start] [Later]** on receipt. **[Approve] [Changes] [Redo]** on every preview.
- Feedback = a reply to a preview message, or the next text message after I tap **Changes**.
  Map messages to jobs using `preview_message_ids`.
- Commands: `/help`, `/script <topic>`, `/queue`, `/status`, `/go <slug>` (start a "Later" item), `/cancel` (the running
  job) or `/cancel <slug>`, `/disk` (free space), and one per channel: `/sports [video]`, `/tech [video]`.
  `/savestyle`, `/styles`, `/style` and `/deletestyle`: see "Saved styles". `/kit [hyper|classic]`: see "Two kits" under "Channels".
- **Plain messages:** anything that isn't a command, a file or a reply goes to a fast model (Haiku 5.5)
  with my last few messages. It has no tools and can only return JSON: one of the bot's actions, and which
  video it's about. The bot's own code does the rest.
  - Reading things (status, queue, rules, disk, send, find, show, answer) happens right away. Everything slow,
    costly or permanent first says what it will do, with **[Do it] [Never mind]**.
  - If several videos fit, it asks with buttons (title · date). If the bot can't do something, it says so.
  - **Search:** SQLite full-text search (`library` table) over titles, topics, posts, transcripts, scripts,
    looks and feedback, with filters for days and status. Days are in America/Chicago, weeks start on Monday.
  - **Send:** the final from the NAS as a file with its post text, or the newest preview.
  - **Reopen:** a change or redo of an archived video copies its recording back from the NAS first. The
    approved version stays there, as `final-v<N>.mp4` once a newer one is archived. If nothing happens for 7
    days, it goes back to being archived.
- **The video's stage decides what a message is about.** If one is waiting for its transcript check, a message that names no
  other video goes to that check (`review` in `bot.ts`), never to the changes for a finished video.
- Progress: keep one status message per job and edit it (aligning → building →
  rendering), instead of sending a new message per step.

## Building a video (rules for CLAUDE.md / AGENTS.md)
Create these in phase 4, together with me. They must tell the AI to:
- Use the `3d-animated-video` skill and follow its process, including looking at the
  review sheets it renders before sending me anything.
- Read `memory/preferences.md` and `memory/channel.md` on every run.
- Check `videos/index.md` for similar past videos, and reuse props from `videos/_house` first.
- Work only inside `videos/<slug>/`, and never change `_house`. Suggest changes to it in the summary.
- Follow "Brand and looks" above.
- Put my take in `videos/<slug>/voice/take.<ext>` and never type a time: hang every
  movement on a spoken word (`V.said`, `V.start`), as the skill says.
- Output 1080×1920, 24 fps. The video length matches the voiceover length.
- Treat timestamps in feedback ("at 0:32") as times in the film: find the shot and cue there.
- After each version: `git commit -m "<slug> vN: <summary>"`, and add an entry to
  `videos/<slug>/notes.md` and `memory/feedback-log.md`.
- On **Redo**: start a new session, keep the transcript and voiceover, and read
  `notes.md` for what I didn't like.
- Add a line to `videos/index.md` when a video is approved.

Headless runs get limited permissions: file edits inside the repo plus specific commands
(`.venv/bin/python` for the kit's scripts and never the system `python3`, the C++ compiler,
`ffmpeg`/`ffprobe`, `git`). No sudo, and no installs without asking me. Check the
current Claude Code headless docs (code.claude.com/docs/en/headless) for the right
permission and session-resume flags.

## Rendering
- Every kit command runs with `~/video-studio/.venv/bin/python`. Anything the bot
  starts, headless AI runs included, must use `kitEnv()` from `bot/src/command.ts`, which
  puts the venv first on PATH.
- With a recording, `voice.py` stops with an error if faster-whisper can't load, fails, or hears
  no words. It never falls back to estimated timings.
- Previews: `.venv/bin/python export.py --draft` (about a fifth of the final render time).
- Final: `.venv/bin/python export.py && .venv/bin/python validate.py`, only after **Approve**. Check the
  `review/check-*.jpg` sheet it writes from the delivered MP4.
- The kit was timed on an 8-core M2 (1.3–3.5 s of render per second of film). Measure the
  USAB in phase 3 and tell me the numbers. Don't let a render use all the memory.

## NAS archive
- Unraid share `video-archive` (private SMB). User `usab` has read/write. Mounted at
  `/mnt/video-archive` via fstab, with a root-only credentials file and `nofail` so boot
  doesn't hang if the NAS is down.
- Archive only on approval:
  ```
  video-archive/YYYY-MM/YYYY-MM-DD_<slug>/
    final.mp4, voiceover.<ext>, words.json (timings), thumbnail.jpg (first frame),
    check.jpg (contact sheet), post.md   ← caption + hashtags for upload automation later
    voice/   ← retakes of single shots, if any. The film can't be rebuilt without them
  ```
- Other channels have the same folders inside their own: `video-archive/videos/sports/YYYY-MM/…`, with `stats.json` next to the rest.
- Before copying and again before deleting, check that the share is really mounted (its filesystem is
  `cifs`). Never archive to a plain folder at that path.
- Copy, verify (size + checksum), then delete the film's `voice/`, `out/` and `review/`
  and the job's `~/video-media/<slug>/`. If the NAS can't be reached, keep the files,
  retry every 30 minutes, and tell me.
- Never archive old drafts. They can be recreated from git + the voiceover.
- To re-edit an archived video later, ask the bot to change it or do it over. It copies the recording back.

## Learning memory
- `memory/preferences.md`: short, confirmed rules only. Read on every run.
- `memory/feedback-log.md`: full history of what I asked for and what changed. Not read
  on every run.
- After approval, the AI suggests 0–3 lessons phrased as general rules. The bot asks
  **[Remember] [Skip]** for each one. Only confirmed lessons are added, then committed.
- `/lessons <video>` looks again at an archived video. Skipped lessons aren't suggested again.
- `/rules` lists the confirmed rules, each with **[Remove]**, which asks before removing.
- Never add a rule without my confirmation. A change for one video is not a rule.

## Housekeeping
- **Nightly backup:** `git push` to the private GitHub repo, and rsync `~/video-studio`
  and `jobs.db` to `video-archive/_backups/`. Message me if either fails.
  Runs at 03:30 from a systemd timer. `.env` and anything that can be installed or rendered again is
  left out. Changed and deleted files are kept for 30 days in `_backups/changed/`.
- **Cleanup:** delete media for abandoned jobs after 7 days, plus temp and render caches. Warn me a
  day before, with **[Keep it]**. Never delete without that warning.
- **Timings:** every run of transcribe, AI build, AI edit, draft render, final render and archive gets a line in `logs/timings.csv` (gitignored):
  slug, version, step, start, end, duration in seconds, `done`, `failed` or `stopped`, and the builder, model and effort. Times are Chicago time. Sending to Telegram isn't counted.
  The message that a video is on the NAS ends with a summary. A crash or power cut loses the line of the step that was running.
- **Start message:** the bot says "Back online" whenever it starts, and whether the server rebooted.
- **Disk guard:** warn me in Telegram below 30 GB free. Refuse to start new jobs below 15 GB.

## AI builders
- Two AIs can build a film: Claude Code and Codex. The defaults are in `.env`: `BUILDER` (claude or codex), `CLAUDE_MODEL`, `CLAUDE_EFFORT`,
  `CODEX_MODEL`, `CODEX_EFFORT`. With `CLAUDE_MODEL` empty, it's Opus 5.5 for first builds and redos and Sonnet 5.5 for changes.
- The reply to a recording has **[Use Claude] [Use Astra 6.3]**, and a tap on one starts the video. `/go` asks the same for a saved one.
  If a tag already chose, there's a plain **[Start]**.
- Tags in a caption win over them: `#claude`, `#astra` (or `#codex`), `#model-<name>`, `#effort-<low|medium|high|xhigh|max>`. A model without
  a builder tag picks the builder that has it. An unknown name is reported, and the default is used.
- **A video stays with the builder that made it,** also for changes, redos and retries, whatever the default is by then. In feedback,
  `#model-…` and `#effort-…` count from that version on, and a tag for the other builder only gets an explanation.
- `#compare`: I check the transcript, script and stats once. Right before the build, the bot copies all of it to a second video, `<slug>-astra`.
  Claude builds the first and Codex the second, one after the other. They're two separate videos after that. Approving one leaves the other
  alone, and the bot says how to cancel it.
- Every preview says builder, model, effort and how long each step took.
- Both get the same AGENTS.md, kit, house films, channel settings and stats, and the bot checks both films the same way. Collecting stats,
  scripts, post texts, lessons and chat always go to Claude.
- **Codex's sandbox:** its workspace-write sandbox, set up as a permission profile (`bot/src/codex.ts`), and `approval_policy="never"`. It can
  only write in the film's own folder, commands have no network, and `.env`, SSH keys and logins can't be read. Plain `--sandbox workspace-write`
  can't hide files. The effort goes in as `model_reasoning_effort`. `codex exec resume` doesn't remember any of this, so it's passed every time.
- So for Codex, the bot runs `start_film.py`, commits, and writes `memory/feedback-log.md`.
- Codex also reads my `astra-3d` and `astra-3d-custom` skills in `~/.agents/skills`, for art direction in tech videos. The repo's rules win.

## Secrets and auth (`.env`, gitignored)
`BOT_TOKEN`, `ALLOWED_CHAT_ID`, `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`,
`CLAUDE_CODE_OAUTH_TOKEN`, `NAS_ARCHIVE_PATH`, and optionally `SPORTS_API_KEY`
Not secret, but also there: `BUILDER`, `CLAUDE_MODEL`, `CLAUDE_EFFORT`, `CODEX_MODEL`, `CODEX_EFFORT`

- Claude Code logs in with a long-lived token from `claude setup-token`.
- **Never set `ANTHROPIC_API_KEY`** anywhere on this machine. It would bill API credits
  instead of my subscription.
- Codex logs in with `codex login --device-auth` on my ChatGPT plan. Never set `OPENAI_API_KEY` or `CODEX_API_KEY`, for the same reason.

## Phases
0. **Prerequisites (me):** bot token, my chat ID, Telegram api_id/api_hash, NAS share +
   `usab` user, private GitHub repo, Claude Code installed + `claude setup-token`.
1. **Bot skeleton:** local Bot API server + bot, locked to my chat. Receives audio, saves it
   to `~/video-media/<slug>/`, replies with the ffprobe report. `/disk`.
   *Test: send a file from my phone and from my laptop.*
2. **Jobs + queue:** SQLite, states, [Start]/[Later], status message, `/queue`, `/cancel`.
3. **Film kit on Linux:** install the toolchain (g++, FFmpeg with libx264, NumPy, Pillow,
   fontconfig, `faster-whisper` in a venv) and the caption fallback fonts. Run the skill's
   `new_film.py` demo to prove it renders. Run `voice.py` alignment on a test take.
   Measure render speed.
   *Test: the bot sends back a transcript excerpt and the demo's contact sheet.*
4. **House film (interactive, not automated):** with me, pick the house look (my Astra style
   guide shows the kit's eight looks), then build one full film by hand, starting from the
   skill's `plumber-schedule` example. It becomes `videos/_house`. Write CLAUDE.md /
   AGENTS.md here. **Don't automate building until I like this film.**
5. **Headless build + preview:** engine interface, Claude Code headless, draft render,
   send to Telegram. Before building:
   - **Name hint:** pass the Telegram caption and everything in `memory/glossary.md` to Whisper
     on every transcription (`hotwords` or `initial_prompt`; test which works better) so it
     spells names right. Whisper cuts long hints off, so put the caption first, then the newest
     glossary names.
   - **Transcript check:** after aligning, send me the full transcript with **[Looks right]
     [Edit]**, and don't start building until I confirm. **Edit**: I send the corrected text. It
     replaces the words and keeps the recording's timings, then I get the buttons again. Waiting
     for my answer must not block other jobs in the queue.
   - **Glossary:** when I fix a name in **[Edit]**, save the correct spelling to
     `memory/glossary.md` (one per line, no duplicates), commit it, and tell me what was saved.
     Only names and product terms go in, not ordinary wording fixes.
   *Test: a take that says "DeepRed" (phase 3 heard "deep red"), and one edited transcript.*
6. **Iteration:** Changes / Redo / replies, session resume, version numbers, git commits,
   and `/script <topic>`.
7. **Approve + archive:** final render, NAS copy, verify, delete local media, confirm.
8. **Learning memory:** suggest → confirm → update preferences.
9. **Housekeeping:** backups, cleanup, disk guard, systemd. Survives a reboot.
10. **Audio clean-up:** before the transcript check, remove background noise (DeepFilterNet), find
    what should be cut, and even out the loudness (FFmpeg `loudnorm`). `bot/python/clean.py`.
    - **What it finds:** filler sounds (um, uh), stutters, repeated words, false starts and
      repeated sentences (the last take stays). Pauses over 0.5 s are shortened to 0.35 s. What it
      isn't sure about is offered, not cut.
    - **Transcript check:** shows every cut struck through and every shortened pause. Each one can
      be kept, and I can always use my original instead. The list is in order of time.
    - **Find a repeat:** I send a phrase, and roughly when if I know. `clean.py takes` listens again (10 s around it, or to
      everything), cuts every take but the last, and the list is sent again. If the next time is more than 15 s later, it's only offered.
    - **Find stutters:** Whisper tidies up short stutters ("w- we") when it listens at normal speed. `clean.py stutters` listens to
      what's left in `take.wav` once more: slowed down to 75%, in overlapping parts of 8 s, with a prompt full of stutters. It also
      compares the sound with itself, which finds a sound that's made twice without any words. It's cut if it was found two ways, and
      otherwise only offered. What's in the list already stays as I left it. It takes about as long as the take.
    - **`cut 0:47–0:48`** cuts that part, also with tenths of a second. Times are in my original recording.
    - **Whisper** listens in pieces, split at pauses, with `condition_on_previous_text=False`: what it heard before makes it skip
      repeats. My caption and the glossary only give the spelling of names, because Whisper can write the hint itself into the text.
      Repeats are also found by the pauses between words: "It ends, | and it ends with".
    - **My original recording is never changed**, and it's what goes to the NAS as `voiceover.<ext>`.
      The cleaned-up one goes to `voice/take.wav`, with `voice/cuts.json`.
    - **Not the default until I say so:** until then I get a before and after of every recording.
    - **The question:** after the cuts, one short message asks: "Hey, I've cut … out for you. Do you want to proceed with
      this or not?", with **Yes, proceed**, **No, use my original** and **Upload new audio**.
    - **Upload new audio:** while the cuts are being checked, the next recording I send replaces that video's one. Its old
      recording, words and cuts are deleted, the old buttons go, and it's cleaned up and transcribed again; script, channel
      and settings stay. Not after the transcript is confirmed. *Never mind* keeps the old one.
    - **Licenses (the videos are monetized):** CrisperWhisper's weights are non-commercial, so it's
      not used. DeepFilterNet (MIT/Apache-2.0) and Whisper small (MIT) are fine.
    *Test: a take with an "um", a repeated sentence and a long pause.*
11. **Mascot, brand and looks:** see "Brand and looks" above.
    *Test: one video with "look: blueprint" in the caption, and one without a look.*
12. **Plain-language requests:** see "Plain messages" above. `bot/src/assistant.ts` (the AI's form), `talk.ts`
    (asking, confirming, doing), `library.ts` (search), `reopen.ts`.
    *Test: "can you please do the doordash video over again with my mascot", "send me the video we made
    today", "what was that video about doordash?"*
13. **Sports channel:** see "Channels" above. `bot/src/channels.ts`, `bot/src/stats.ts`, `bot/python/check_film.py`, `videos/sports/_house`.
    *Test: a 30–45 s take with `#sports` and a sample CSV, and a tech video that still works as before.*
14. **Script files:** see "Script files" above. `bot/src/scriptfile.ts`, `bot/python/compare_script.py`.
    *Test: `videos/_scripts/sports-test-script.md` and a recording of it, in one album.*
15. **AI builders:** Codex (GPT-6.3 Astra) next to Claude, tags per video, `#compare`, labels on previews and timings.
    *Test: one video with `#compare`, then a change to each of the two.*
16. **Saved styles:** see "Saved styles" above.
    *Test: `/savestyle <name>` on a finished video, then a new recording with `style: <name>` in the caption.*
17. **A look for every sports video:** see "Picking the look" under "Channels" above.
    *Test: a take with `#sports`, answered with "A with C's lettering", and a redo answered with "4 new ones".*
18. **The hyper kit:** see "Two kits" under "Channels" above.
    *Test: a redo of a sports video with `/kit hyper`, then `/kit classic` and another one.*
