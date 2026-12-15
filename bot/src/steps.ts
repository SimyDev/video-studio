import { readdir, rename, rm, stat } from "node:fs/promises";
import { join, parse } from "node:path";
import { PYTHON, runCommand } from "./command.ts";
import { type Engine, SessionLostError } from "./engine.ts";
import { commitPaths, lastCommit } from "./git.ts";
import { nameHint, readGlossary } from "./glossary.ts";
import type { Job, JobStatus, JobStore } from "./jobs.ts";
import { probeVideo, type VideoInfo } from "./probe.ts";
import { continuePrompt, firstBuildPrompt } from "./prompts.ts";
import { formatDuration } from "./report.ts";
import { readWords, transcriptText } from "./transcript.ts";

/** Lets a step send something to the chat while it runs. */
export interface Outbox {
  /** Returns the message's ID. */
  video(path: string, info: VideoInfo, caption: string): Promise<number>;
}

export interface Step {
  status: JobStatus;
  /** True if an earlier run already finished this step. */
  done?(job: Job): boolean;
  /** Must stop promptly when the signal aborts. */
  run(job: Job, signal: AbortSignal, outbox: Outbox): Promise<void>;
  /** After this step the job leaves the queue and waits in this state for an answer. */
  waitAs?: JobStatus;
}

const FIRST_BUILD_MODEL = "claude-opus-5-5";
// Telegram allows 1024 characters in a caption.
const SUMMARY_LENGTH = 850;

export function createSteps(store: JobStore, engine: Engine, repo: string): Step[] {
  const filmDir = (job: Job) => join(repo, "videos", job.slug);

  const aligning: Step = {
    status: "aligning",
    waitAs: "awaiting_transcript",
    done: (job) => job.transcript_ok === 1,
    async run(job, signal) {
      const kit = join(repo, ".claude/skills/3d-animated-video/assets/starter");
      const hint = nameHint(job.title, await readGlossary(repo));
      await runCommand(PYTHON, [join(repo, "bot/python/align.py"), kit, job.voiceover_path, hint], { signal });
    },
  };

  const building: Step = {
    status: "building",
    done: (job) => store.version(job.id, job.current_version) !== undefined,
    async run(job, signal) {
      const version = job.current_version + 1;
      const transcript = transcriptText(await readWords(job.voiceover_path));
      const first = firstBuildPrompt({ job, transcript, version, repo });
      const ask = (prompt: string, sessionId: string | null) =>
        engine.run({
          prompt,
          model: FIRST_BUILD_MODEL,
          sessionId,
          signal,
          onSession: (id) => store.setSession(job.id, engine.name, id),
        });
      let summary: string;
      try {
        summary = await ask(job.session_id ? continuePrompt(job, repo) : first, job.session_id);
      } catch (error) {
        if (!(error instanceof SessionLostError)) throw error;
        summary = await ask(first, null);
      }

      await checkFilm(job, signal);
      // The AI commits its own work. This catches anything it left behind.
      const folder = `videos/${job.slug}`;
      await commitPaths(repo, [folder, "memory/feedback-log.md"], `${job.slug} v${version}: first build`);
      store.addVersion(job.id, { version, kind: "initial", git_commit: await lastCommit(repo, folder), summary });
    },
  };

  /** The AI says it's finished. Makes sure there really is a film, made from this recording, that compiles. */
  async function checkFilm(job: Job, signal: AbortSignal): Promise<void> {
    const film = filmDir(job);
    const size = async (path: string) => (await stat(path).catch(() => null))?.size;
    if ((await size(join(film, "film.py"))) === undefined) {
      throw new Error(`the AI finished without making videos/${job.slug}/film.py`);
    }
    const take = join(film, "voice", `take${parse(job.voiceover_path).ext}`);
    if ((await size(take)) !== (await size(job.voiceover_path)) || (await size(join(film, "voice", "take.words.json"))) === undefined) {
      throw new Error("the film isn't using your recording and its word times");
    }
    await runCommand(PYTHON, ["kit.py"], { cwd: film, signal });
  }

  const renderingPreview: Step = {
    status: "rendering_preview",
    done: (job) => Boolean(store.version(job.id, job.current_version)?.preview_path),
    async run(job, signal, outbox) {
      const film = filmDir(job);
      const out = join(film, "out");
      const drafts = async () => (await readdir(out).catch(() => [])).filter((f) => f.endsWith("-draft.mp4"));
      for (const old of await drafts()) await rm(join(out, old));
      await runCommand(PYTHON, ["export.py", "--draft"], { cwd: film, signal });
      const [draft] = await drafts();
      if (!draft) throw new Error("the render finished without writing a video");

      const version = job.current_version;
      const preview = join(out, `preview-v${version}.mp4`);
      await rename(join(out, draft), preview);
      const info = await probeVideo(preview);
      const summary = store.version(job.id, version)?.summary ?? "";
      const caption = [
        `${job.slug} v${version}`,
        `${formatDuration(info.durationS)}, draft quality`,
        "",
        summary.length > SUMMARY_LENGTH ? `${summary.slice(0, SUMMARY_LENGTH - 1)}…` : summary,
      ].join("\n").trim();
      const messageId = await outbox.video(preview, info, caption);
      store.setPreview(job.id, version, preview, messageId);
    },
  };

  return [aligning, building, renderingPreview];
}

/** Where a job goes after the last step. */
export const STATUS_AFTER_STEPS: JobStatus = "awaiting_review";
