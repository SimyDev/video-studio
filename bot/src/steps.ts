import { readdir, readFile, rename, rm, stat } from "node:fs/promises";
import { join, parse } from "node:path";
import { PYTHON, runCommand } from "./command.ts";
import { type Engine, type EngineRun, SessionLostError } from "./engine.ts";
import { commitPaths, lastCommit, putBack } from "./git.ts";
import { nameHint, readGlossary } from "./glossary.ts";
import { type Job, type JobStatus, type JobStore, requestOf } from "./jobs.ts";
import {
  changePrompt, continuePrompt, firstBuildPrompt, redoPrompt, scriptChangePrompt, scriptPath, scriptPrompt, type Task,
} from "./prompts.ts";
import { parseScript } from "./script.ts";
import { readWords, transcriptText } from "./transcript.ts";

/** Lets a step send something to the chat while it runs. */
export interface Outbox {
  /** Sends the job's current version. */
  preview(jobId: number, path: string): Promise<void>;
}

export interface Step {
  status: JobStatus;
  /** The kind of job this step belongs to. Videos if not given. */
  kind?: Job["kind"];
  /** True if an earlier run already finished this step. */
  done?(job: Job): boolean;
  /** Must stop promptly when the signal aborts. */
  run(job: Job, signal: AbortSignal, outbox: Outbox): Promise<void>;
  /** After this step the job leaves the queue and waits in this state for an answer. */
  waitAs?: JobStatus;
}

/** For first builds, redos and scripts. */
const BIG_MODEL = "claude-opus-5-5";
/** For changes. */
const SMALL_MODEL = "claude-sonnet-5-5";

/** One version of something the AI makes: how to ask for it, and how to tell that it's really there. */
interface Work {
  access: EngineRun["access"];
  /** What belongs to the job, inside the repo. */
  path: string;
  prompt(task: Task): Promise<string> | string;
  check(): Promise<void>;
}

export function createSteps(store: JobStore, engine: Engine, repo: string): Step[] {
  const filmDir = (job: Job) => join(repo, "videos", job.slug);
  const versionMade = (job: Job) => !job.request && store.version(job.id, job.current_version) !== undefined;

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

  /** Has the AI make the next version, or finish the one it was stopped in. */
  async function makeVersion(job: Job, signal: AbortSignal, work: Work): Promise<void> {
    const request = requestOf(job);
    const version = job.current_version + 1;
    if (request?.undo) {
      const commit = store.version(job.id, job.current_version)?.git_commit;
      if (commit) await putBack(repo, work.path, commit, job.slug);
      store.updateRequest(job.id, { undo: false });
    }
    const prompt = await work.prompt({ job, repo, version, request });
    const ask = (text: string, sessionId: string | null) =>
      engine.run({
        prompt: text,
        model: request?.kind === "change" ? SMALL_MODEL : BIG_MODEL,
        sessionId,
        access: work.access,
        signal,
        onSession(id) {
          store.setSession(job.id, engine.name, id);
          store.updateRequest(job.id, { started: true });
        },
      });
    const wasStopped = request ? request.started : job.session_id !== null;
    let summary: string;
    try {
      summary = await ask(wasStopped ? continuePrompt(prompt) : prompt, job.session_id);
    } catch (error) {
      if (!(error instanceof SessionLostError)) throw error;
      summary = await ask(wasStopped ? continuePrompt(prompt) : prompt, null);
    }

    await work.check();
    const kind = request?.kind ?? "initial";
    // The AI commits its own films. This catches anything it left behind.
    const paths = job.kind === "video" ? [work.path, "memory/feedback-log.md"] : [work.path];
    await commitPaths(repo, paths, `${job.slug} v${version}: ${{ initial: "first version", change: "changes", redo: "redo" }[kind]}`);
    store.addVersion(job.id, {
      version,
      kind,
      feedback_text: request?.text ?? null,
      git_commit: await lastCommit(repo, work.path),
      summary,
    });
  }

  const building: Step = {
    status: "building",
    done: versionMade,
    run: (job, signal) =>
      makeVersion(job, signal, {
        access: "film",
        path: `videos/${job.slug}`,
        async prompt(task) {
          if (task.request?.kind === "change") return changePrompt(task);
          const transcript = transcriptText(await readWords(job.voiceover_path));
          return task.request ? redoPrompt(task, transcript) : firstBuildPrompt(task, transcript);
        },
        check: () => checkFilm(job, signal),
      }),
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

      const preview = join(out, `preview-v${job.current_version}.mp4`);
      await rename(join(out, draft), preview);
      await outbox.preview(job.id, preview);
      // Last, so a preview that couldn't be sent is tried again.
      store.setPreview(job.id, job.current_version, preview);
    },
  };

  const writing: Step = {
    kind: "script",
    status: "writing",
    waitAs: "script_ready",
    done: versionMade,
    run: (job, signal) =>
      makeVersion(job, signal, {
        access: "script",
        path: scriptPath(job),
        prompt: (task) => (task.request ? scriptChangePrompt(task) : scriptPrompt(task)),
        async check() {
          const text = await readFile(join(repo, scriptPath(job)), "utf8").catch(() => "");
          if (parseScript(text).lines.length === 0) throw new Error(`the AI finished without a script in ${scriptPath(job)}`);
        },
      }),
  };

  return [aligning, building, renderingPreview, writing];
}

/** Where a job goes after its last step, unless that step says otherwise. */
export const STATUS_AFTER_STEPS: JobStatus = "awaiting_review";
