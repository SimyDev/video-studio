# Video Studio: Build Spec

## What we're building
An automated pipeline on the USAB (my Ubuntu Server AI Box) that turns a voiceover I
record into a finished 9:16 explainer video. I review it and ask for changes through a
Telegram bot.

- What the channel is about: `memory/channel.md`
- My confirmed style rules: `memory/preferences.md`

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
   the topic as the caption (e.g. "doordash drivers").
2. The bot saves it on the USAB, checks it with ffprobe, and replies with its format and
   length plus **[Start] [Later]**.
3. **Start** → transcribe (word-level timings) → AI builds the video in this Remotion
   project → half-resolution preview render.
4. The bot sends the preview (v1) with **[Approve] [Changes] [Redo]**.
5. I reply to a preview with feedback (e.g. "add a smooth pan at 0:32", "change the
   character to a woman with a hat"). The AI resumes the same session and makes v2.
   Repeat as needed.
6. **Approve** → full-quality render → copy the final files to the NAS → verify the copy →
   delete the local media → the bot confirms with the NAS path.
7. The bot suggests 0–3 preference "lessons" from this video's feedback. I confirm or
   skip each one. Only confirmed ones go into `memory/preferences.md`.

## Components
| Part | Choice | Notes |
|---|---|---|
| Language | TypeScript on Node 22 | My main stack |
| Telegram bot | grammY | Long polling, pointed at the local Bot API server |
| Local Bot API server | Docker, `--local` mode | Removes the 20 MB bot download limit and allows uploads up to 2000 MB. Needs `api_id` + `api_hash` from my.telegram.org. Follow Telegram's steps for moving a bot from the cloud API to a local server. |
| Transcription | whisper.cpp | Prefer Remotion's own whisper.cpp tooling if it fits. Must give word-level timestamps. Also produces `captions.srt`. |
| Video | Remotion (this repo) | One shared project. Each video is a folder under `videos/` with its own composition. Shared parts live in `kit/`. |
| AI engine | Claude Code, headless (`claude -p`) | Behind an `Engine` interface so Codex (`codex exec`, GPT-6.3 Astra) can be added later. Save the session ID per job and resume it for feedback. |
| Job tracking | SQLite (better-sqlite3) | `~/video-data/jobs.db` |
| Media checks | ffprobe / ffmpeg | |
| Services | systemd | Units for the bot and the Bot API server, timers for backup and cleanup. Everything must come back after a reboot. |

## Folder layout
```
~/video-studio/                 ← this repo, code only (pushed to private GitHub)
├── BUILD_SPEC.md
├── CLAUDE.md / AGENTS.md       ← how to build a video (Claude / Codex); same rules
├── memory/
│   ├── channel.md              ← what the channel is
│   ├── preferences.md          ← my confirmed taste rules (read every run)
│   └── feedback-log.md         ← every request + what changed (history)
├── kit/                        ← shared components, themes, 3D building blocks
├── videos/
│   ├── index.md                ← one line per past video
│   └── 2026-12-15_doordash-drivers/
│       ├── scenes.tsx
│       ├── transcript.json
│       └── notes.md            ← brief, feedback, version history
└── bot/                        ← Telegram bot + job runner

~/video-media/<slug>/           ← NOT in git. Voiceover, previews, renders. Emptied after archive.
~/video-data/jobs.db            ← NOT in git. Job state.
```

Use **one** shared `node_modules`. Never create a separate Remotion project per video
(the USAB has a 256 GB SSD).

## Job states
`received → queued → transcribing → building → rendering_preview → awaiting_review`
`→ (changes_requested → building → …) → approved → rendering_final → archiving → archived`

- Any step can go to `failed`: the bot sends me the step, a short error excerpt and **[Retry]**.
- Jobs with no activity for 7 days → `abandoned` → local media deleted (code and notes kept).
- **One job runs at a time.** The rest wait in a queue. Rendering is heavy and AI runs count
  against my plan's usage.

Minimum tables:
- `jobs`: id, slug, title, status, created_at, updated_at, voiceover_path, duration_s,
  engine, session_id, current_version, preview_message_ids, nas_path, error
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
- Commands: `/queue`, `/status`, `/go <slug>` (start a "Later" item), `/cancel <slug>`,
  `/disk` (free space).
- Progress: keep one status message per job and edit it (transcribing → building →
  rendering), instead of sending a new message per step.

## Building a video (rules for CLAUDE.md / AGENTS.md)
Create these in phase 4, together with me. They must tell the AI to:
- Read `memory/preferences.md` and `memory/channel.md` on every run.
- Check `videos/index.md` for similar past videos, and reuse `kit/` components first.
- Work only inside `videos/<slug>/`, unless improving `kit/` (and say so when it does).
- Time scenes to the transcript's word timings.
- Output 1080×1920, 30 fps. The video length matches the voiceover length.
- Treat timestamps in feedback ("at 0:32") as frames: seconds × fps.
- After each version: `git commit -m "<slug> vN: <summary>"`, and add an entry to
  `videos/<slug>/notes.md` and `memory/feedback-log.md`.
- On **Redo**: start a new session, keep the transcript and voiceover, and read
  `notes.md` for what I didn't like.
- Add a line to `videos/index.md` when a video is approved.

Headless runs get limited permissions: file edits inside the repo plus specific commands
(`npx remotion`, `git`, `ffprobe`). No sudo, and no installs without asking me. Check the
current Claude Code headless docs (code.claude.com/docs/en/headless) for the right
permission and session-resume flags.

## Rendering
- Previews: half resolution (scale 0.5) for speed.
- Final: full 1080×1920 at high quality, only after **Approve**.
- Tune render concurrency to the USAB's CPU and RAM. Don't let a render use all the memory.

## NAS archive
- Unraid share `video-archive` (private SMB). User `usab` has read/write. Mounted at
  `/mnt/video-archive` via fstab, with a root-only credentials file and `nofail` so boot
  doesn't hang if the NAS is down.
- Archive only on approval:
  ```
  video-archive/YYYY-MM/YYYY-MM-DD_<slug>/
    final.mp4, voiceover.<ext>, captions.srt, thumbnail.png, transcript.json,
    post.md   ← caption + hashtags, ready for upload automation later
  ```
- Copy, verify (size + checksum), then delete local media. If the NAS can't be reached,
  keep the files, retry every 30 minutes, and tell me.
- Never archive old preview versions. They can be recreated from git + the voiceover.
- To re-edit an archived video later, copy its voiceover back from the NAS.

## Learning memory
- `memory/preferences.md`: short, confirmed rules only. Read on every run.
- `memory/feedback-log.md`: full history of what I asked for and what changed. Not read
  on every run.
- After approval, the AI suggests 0–3 lessons phrased as general rules. The bot asks
  **[Remember] [Skip]** for each one. Only confirmed lessons are added, then committed.
- Never add a rule without my confirmation. A change for one video is not a rule.

## Housekeeping
- **Nightly backup:** `git push` to the private GitHub repo, and rsync `~/video-studio`
  and `jobs.db` to `video-archive/_backups/`. Message me if either fails.
- **Cleanup:** delete media for abandoned jobs after 7 days, plus temp and render caches.
- **Disk guard:** warn me in Telegram below 30 GB free. Refuse to start new jobs below 15 GB.

## Secrets and auth (`.env`, gitignored)
`BOT_TOKEN`, `ALLOWED_CHAT_ID`, `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`,
`CLAUDE_CODE_OAUTH_TOKEN`, `NAS_ARCHIVE_PATH`

- Claude Code logs in with a long-lived token from `claude setup-token`.
- **Never set `ANTHROPIC_API_KEY`** anywhere on this machine. It would bill API credits
  instead of my subscription.

## Phases
0. **Prerequisites (me):** bot token, my chat ID, Telegram api_id/api_hash, NAS share +
   `usab` user, private GitHub repo, Claude Code installed + `claude setup-token`.
1. **Bot skeleton:** local Bot API server + bot, locked to my chat. Receives audio, saves it
   to `~/video-media/<slug>/`, replies with the ffprobe report. `/disk`.
   *Test: send a file from my phone and from my laptop.*
2. **Jobs + queue:** SQLite, states, [Start]/[Later], status message, `/queue`, `/cancel`.
3. **Transcription:** word timings + `captions.srt`.
   *Test: the bot sends back a transcript excerpt.*
4. **Studio kit (interactive, not automated):** build one video by hand with me in
   Claude Code to set the look, the `kit/` components and the CLAUDE.md rules.
   **Don't automate building until I like this video.**
5. **Headless build + preview:** engine interface, Claude Code headless, preview render,
   send to Telegram.
6. **Iteration:** Changes / Redo / replies, session resume, version numbers, git commits.
7. **Approve + archive:** final render, NAS copy, verify, delete local media, confirm.
8. **Learning memory:** suggest → confirm → update preferences.
9. **Housekeeping:** backups, cleanup, disk guard, systemd. Survives a reboot.
10. **Later:** Codex engine (GPT-6.3 Astra) behind the same interface.
