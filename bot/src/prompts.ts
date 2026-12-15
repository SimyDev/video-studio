import type { Job } from "./jobs.ts";

/** For every headless run, first or continued. */
const rules = (job: Job, repo: string) => `Nobody can answer questions while you work, so decide for yourself and tell me at the end. Rules for this run:

- Only these commands are allowed: \`.venv/bin/python …\` from the repo root, \`cd videos/${job.slug} && ../../.venv/bin/python …\`, \`ffmpeg\`, \`ffprobe\`, \`git -C ${repo} add …\`, \`git -C ${repo} commit …\` (never with \`cd\` in the same command), and plain \`ls\` and \`cat\`. One thing per command, without pipes, redirects or environment variables. Change files only with the Edit and Write tools.
- If something is refused, don't retry it, and don't work around it with another tool, including Python, even if the refusal says you may. Skip it, carry on with the rest, and mention it in your closing message.
- Never change \`videos/_house\` or any other house film. They're read-only. If you think a house film should change, say what and why in your closing message, and I'll decide.
- Don't run \`export.py\` or \`validate.py\`. The bot renders the draft and sends it. Your check is the review sheets: open every one and judge it.
- Commit only \`videos/${job.slug}\` and \`memory/feedback-log.md\`. Never push.

End with a closing message for me, which goes into Telegram under the preview: plain text, at most 700 characters, no headings. Say what the film shows, anything you cut from the recording, any claim in it you couldn't back up, anything that was refused, and any change you'd suggest to the house film. Leave out what doesn't apply.`;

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

Start the folder with this command, from the repo root. Add \`--from videos/_house-<name>\` or \`--looks <name>\` if my caption asks for another look:
\`.venv/bin/python bot/python/start_film.py ${job.slug} --take ${job.voiceover_path}\`
It copies the recording and its word times into \`voice/\`. If \`videos/${job.slug}\` already exists, an earlier attempt stopped halfway: continue in it.

${rules(job, repo)}`;
}

/** For a session that was cut off by an error, a usage limit, /cancel or a restart. */
export function continuePrompt(job: Job, repo: string): string {
  return `You were stopped before you finished \`${job.slug}\`. Check what's already in \`videos/${job.slug}\`, then carry on and finish the version I asked for.

${rules(job, repo)}`;
}
