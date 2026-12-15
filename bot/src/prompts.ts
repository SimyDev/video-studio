import type { Job } from "./jobs.ts";

const CLOSING = `End with a message for me, which goes into Telegram under the preview: plain text, at most 600 characters, no headings. Say what the film shows, anything you cut from the recording, and any claim in it you couldn't back up.`;

/** Asks for a video's first version. AGENTS.md has the rules; this only adds what's specific to this run. */
export function firstBuildPrompt(
  { job, transcript, version, repo }: { job: Job; transcript: string; version: number; repo: string },
): string {
  return `Build version ${version} of the video \`${job.slug}\`, following AGENTS.md from start to finish.

My caption for it, with the topic and any wishes:
<caption>
${job.title}
</caption>

What I say in the recording. I have confirmed this text, so these are the film's words:
<transcript>
${transcript}
</transcript>

The bot started you and nobody can answer questions, so decide for yourself and tell me at the end. Specific to this run:

- Start the folder with this command, from the repo root. Add \`--from videos/_house-<name>\` or \`--looks <name>\` if my caption asks for another look:
  \`.venv/bin/python bot/python/start_film.py ${job.slug} --take ${job.voiceover_path}\`
  It copies the recording and its word times into \`voice/\`. If \`videos/${job.slug}\` already exists, an earlier attempt stopped halfway: continue in it.
- Only these commands are allowed: \`.venv/bin/python …\` from the repo root, \`cd videos/${job.slug} && ../../.venv/bin/python …\`, \`ffmpeg\`, \`ffprobe\`, \`git -C ${repo} add …\`, \`git -C ${repo} commit …\` (never with \`cd\` in the same command), and looking at files. Don't add redirects or environment variables. Create and change files with the Write and Edit tools. If something is refused, find another way and don't repeat it.
- Don't run \`export.py\` or \`validate.py\`. The bot renders the draft and sends it. Your check is the review sheets: open every one and judge it.
- Commit only \`videos/${job.slug}\` and \`memory/feedback-log.md\`, plus the house film if you improved it. Never push.

${CLOSING}`;
}

/** For a session that was cut off by an error, a usage limit, /cancel or a restart. */
export function continuePrompt(job: Job): string {
  return `You were stopped before you finished \`${job.slug}\`. Check what's already in \`videos/${job.slug}\`, then carry on and finish the version I asked for, with the same rules as before.

${CLOSING}`;
}
