import { existsSync } from "node:fs";
import { copyFile, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, parse } from "node:path";
import { clean, cleanTake, readPlan, saveWords } from "./cleaned.ts";
import { deleteMedia } from "./cleanup.ts";
import { CommandError, PYTHON, runCommand } from "./command.ts";
import { type Engine, type EngineRun, SessionLostError } from "./engine.ts";
import { commitPaths, lastCommit, putBack } from "./git.ts";
import { nameHint, readGlossary } from "./glossary.ts";
import { APPROVED_STAGES, type ApprovedStage, type Job, type JobStatus, type JobStore, requestOf, takeOf } from "./jobs.ts";
import { askedLook, defaultLook, filmLook, houseFilm, recordLook } from "./looks.ts";
import { parseLessons, PREFERENCES, readRules } from "./lessons.ts";
import {
  changePrompt, continuePrompt, firstBuildPrompt, lessonsPrompt, postPrompt, redoPrompt, scriptChangePrompt, scriptPath, scriptPrompt, type Task,
} from "./prompts.ts";
import { parseScript } from "./script.ts";
import { readWords, transcriptText } from "./transcript.ts";

/** Lets a step send something to the chat while it runs. */
export interface Outbox {
  /** Says that the recording couldn't be cleaned up, so it's used as it is. Never fails. */
  notCleaned(jobId: number, error: unknown): Promise<void>;
  /** Sends the job's current version. */
  preview(jobId: number, path: string): Promise<void>;
  /** Sends the final video with its post text. Never fails: the NAS gets the video either way. */
  final(jobId: number, video: string, sheet: string): Promise<void>;
  /** Says that the video is on the NAS. Never fails. */
  archived(jobId: number): Promise<void>;
  /** Shows the job's unanswered lessons, or why there are none. Never fails. */
  lessons(jobId: number, error?: unknown): Promise<void>;
}

/** Nothing is wrong with the job, but the NAS can't take it now. It's tried again later. */
export class NasError extends Error {}

export interface Step {
  status: JobStatus;
  /** The kind of job this step belongs to. Videos if not given. */
  kind?: Job["kind"];
  /** Only for approved jobs. */
  approved?: true;
  /** True if an earlier run already finished this step. */
  done?(job: Job): boolean;
  /** Must stop promptly when the signal aborts. */
  run(job: Job, signal: AbortSignal, outbox: Outbox): Promise<void>;
  /** After this step the job leaves the queue and waits in this state for an answer. */
  waitAs?: JobStatus;
}

const LESSONS_LIMIT_MS = 5 * 60_000;
/** How much earlier feedback the AI sees when it looks for patterns. */
const OTHER_FEEDBACK = 60;

/** For first builds, redos, scripts and lessons. */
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

export function createSteps(
  store: JobStore, engine: Engine, repo: string, nasPath: string, nasTypes = ["cifs", "smb3"],
): Step[] {
  const filmDir = (job: Job) => join(repo, "videos", job.slug);
  const versionMade = (job: Job) => !job.request && store.version(job.id, job.current_version) !== undefined;

  const aligning: Step = {
    status: "aligning",
    waitAs: "awaiting_transcript",
    done: (job) => job.transcript_ok === 1,
    async run(job, signal, outbox) {
      const kit = join(repo, ".claude/skills/3d-animated-video/assets/starter");
      const hint = nameHint(job.title, await readGlossary(repo));
      try {
        await clean(repo, signal, "find", kit, job.voiceover_path, hint);
        store.setTake(job.id, cleanTake(job));
        await saveWords(store.get(job.id)!, (await readPlan(job))!);
        return;
      } catch (error) {
        signal.throwIfAborted();
        // A recording as it was sent is better than no video.
        await rm(dirname(cleanTake(job)), { recursive: true, force: true });
        store.setTake(job.id, null);
        await outbox.notCleaned(job.id, error);
      }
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
    async run(job, signal) {
      await makeVersion(job, signal, {
        access: "film",
        path: `videos/${job.slug}`,
        async prompt(plain) {
          const asked = askedLook(plain.request?.text ?? "").look;
          const look = asked ?? job.look;
          // The AI sees the house films read-only, so a new look's has to be there before it starts.
          const task = { ...plain, look, house: await houseFilm(repo, look, signal), defaultLook: await defaultLook(repo) };
          if (task.request?.kind === "change") return changePrompt({ ...task, look: asked });
          const transcript = transcriptText(await readWords(takeOf(job)));
          return task.request ? redoPrompt(task, transcript) : firstBuildPrompt(task, transcript);
        },
        check: () => checkFilm(job, signal),
      });
      const look = await filmLook(filmDir(job));
      if (look) store.setLook(job.id, look);
    },
  };

  /** The AI says it's finished. Makes sure there really is a film, made from this recording, that compiles. */
  async function checkFilm(job: Job, signal: AbortSignal): Promise<void> {
    const film = filmDir(job);
    const size = async (path: string) => (await stat(path).catch(() => null))?.size;
    if ((await size(join(film, "film.py"))) === undefined) {
      throw new Error(`the AI finished without making videos/${job.slug}/film.py`);
    }
    const take = join(film, "voice", `take${parse(takeOf(job)).ext}`);
    if ((await size(take)) !== (await size(takeOf(job))) || (await size(join(film, "voice", "take.words.json"))) === undefined) {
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

  const past = (job: Job, stage: ApprovedStage) =>
    job.approved !== null && APPROVED_STAGES.indexOf(job.approved) > APPROVED_STAGES.indexOf(stage);

  const writingPost: Step = {
    status: "approved",
    approved: true,
    done: (job) => past(job, "post"),
    async run(job, signal) {
      const version = job.current_version;
      const film = `videos/${job.slug}`;
      const index = "videos/index.md";
      // The final has to be the film that was approved, not a later change that was cancelled.
      const { git_commit } = store.version(job.id, version)!;
      if (git_commit) await putBack(repo, film, git_commit, job.slug);
      await engine.run({
        prompt: postPrompt({ job, version }),
        model: SMALL_MODEL,
        sessionId: null,
        access: "post",
        signal,
        onSession() {},
      });
      const text = (path: string) => readFile(join(repo, path), "utf8").catch(() => "");
      if (!(await text(`${film}/post.md`)).includes("## Caption")) throw new Error(`the AI finished without writing ${film}/post.md`);
      const list = recordLook(await text(index), job.slug, (await filmLook(filmDir(job))) ?? "unknown");
      if (list === null) throw new Error(`the AI finished without adding the video to ${index}`);
      await writeFile(join(repo, index), list);
      await commitPaths(repo, [film, index], `${job.slug}: v${version} approved`);
      store.setStage(job.id, "render");
    },
  };

  const finalFile = (job: Job) => join(filmDir(job), "out", "final.mp4");

  const renderingFinal: Step = {
    status: "rendering_final",
    approved: true,
    done: (job) => past(job, "copy") || (past(job, "send") && existsSync(finalFile(job))),
    async run(job, signal, outbox) {
      const sheet = join(filmDir(job), "out", "check.jpg");
      // After a restart the render may be done and only the sending left.
      if (!past(job, "render") || !existsSync(finalFile(job))) await renderFinal(job, sheet, signal);
      await outbox.final(job.id, finalFile(job), sheet);
      signal.throwIfAborted();
      store.setStage(job.id, "copy");
    },
  };

  async function renderFinal(job: Job, sheet: string, signal: AbortSignal): Promise<void> {
    const film = filmDir(job);
    const out = join(film, "out");
    const finals = async () =>
      (await readdir(out).catch(() => [])).filter((f) => f.endsWith(".mp4") && !f.startsWith("preview-") && !f.endsWith("-draft.mp4"));
    for (const old of await finals()) await rm(join(out, old));
    await runCommand(PYTHON, ["export.py"], { cwd: film, signal });
    await runCommand(PYTHON, ["validate.py"], { cwd: film, signal });
    const [video] = await finals();
    if (!video) throw new Error("the render finished without writing a video");
    await copyFile(join(film, "review", `check-${parse(video).name}.jpg`), sheet);
    await runCommand("ffmpeg", ["-v", "error", "-y", "-i", join(out, video), "-frames:v", "1", "-q:v", "2", join(out, "thumbnail.jpg")], { signal });
    await rename(join(out, video), finalFile(job));
    store.setStage(job.id, "send");
  }

  /** Runs archive.py, which refuses to work with anything but the real share. */
  async function nas(args: string[], signal: AbortSignal): Promise<void> {
    try {
      await runCommand(PYTHON, [join(repo, "bot/python/archive.py"), nasTypes.join(","), nasPath, ...args], { signal });
    } catch (error) {
      if (error instanceof CommandError && error.code === 75) throw new NasError(error.message);
      throw error;
    }
  }

  const archiving: Step = {
    status: "archiving",
    approved: true,
    done: (job) => past(job, "clean"),
    async run(job, signal, outbox) {
      const film = filmDir(job);
      const folder = join(job.slug.slice(0, 7), job.slug);
      if (job.approved !== "clean") {
        const voice = join(film, "voice");
        const takes = new Set(["take.words.json", ...(job.take_path ? [] : [`take${parse(job.voiceover_path).ext}`])]);
        // The cleaned-up take, retakes of single shots and the like. The film can't be rebuilt without them.
        const extras = (await readdir(voice, { withFileTypes: true })).filter((f) => f.isFile() && !takes.has(f.name));
        const files = [
          ["final.mp4", finalFile(job)],
          ["thumbnail.jpg", join(film, "out", "thumbnail.jpg")],
          ["check.jpg", join(film, "out", "check.jpg")],
          ["post.md", join(film, "post.md")],
          [`voiceover${parse(job.voiceover_path).ext}`, job.voiceover_path],
          ["words.json", join(voice, "take.words.json")],
          ...extras.map((f) => [`voice/${f.name}`, join(voice, f.name)]),
          ...(job.take_path ? [["voice/cuts.json", join(dirname(job.take_path), "plan.json")]] : []),
        ];
        await nas([folder, ...files.map(([name, path]) => `${name}=${path}`)], signal);
        store.setArchived(job.id, join(nasPath, folder));
      }
      // The copies were compared. This asks once more, right before deleting: after a restart the share may be gone.
      await nas([folder, "--check", "final.mp4", `voiceover${parse(job.voiceover_path).ext}`, "words.json"], signal);
      await deleteMedia(repo, job);
      await outbox.archived(job.id);
      store.setStage(job.id, "learn");
    },
  };

  const learning: Step = {
    status: "learning",
    approved: true,
    waitAs: "archived",
    done: (job) => past(job, "learn"),
    async run(job, signal, outbox) {
      // The video is finished. Whatever goes wrong here must not make it look failed.
      let problem: unknown;
      try {
        await suggestLessons(job, AbortSignal.any([signal, AbortSignal.timeout(LESSONS_LIMIT_MS)]));
      } catch (error) {
        signal.throwIfAborted();
        problem = error;
      }
      await outbox.lessons(job.id, problem);
      store.setStage(job.id, "done");
    },
  };

  async function suggestLessons(job: Job, signal: AbortSignal): Promise<void> {
    const lessons = store.lessons();
    // Asked before and not answered yet: show those again.
    if (lessons.some((lesson) => lesson.job_id === job.id && lesson.status === "suggested")) return;
    const all = store.feedback().filter((version) => version.feedback_text);
    const mine = all.filter((version) => version.job_id === job.id).reverse();
    if (mine.length === 0) return;
    const others = all.filter((version) => version.job_id !== job.id).slice(0, OTHER_FEEDBACK);
    const what = (kind: string) => (kind === "redo" ? "asked to start over" : "asked for a change");
    const preferences = await readFile(join(repo, PREFERENCES), "utf8");
    const rules = (await readRules(repo)).map((rule) => rule.text);
    // A rule that was remembered and later removed is turned down too.
    const turnedDown = lessons.filter((l) => l.status === "skipped" || (l.status === "remembered" && !rules.includes(l.rule)));
    const answer = await engine.run({
      prompt: lessonsPrompt({
        slug: job.slug,
        feedback: mine.map((v) => `v${v.version}, ${what(v.kind)}: ${v.feedback_text}`),
        others: others.map((v) => `${v.slug}, ${what(v.kind)}: ${v.feedback_text}`),
        preferences,
        skipped: turnedDown.map((lesson) => lesson.rule),
      }),
      model: BIG_MODEL,
      sessionId: null,
      access: "none",
      signal,
      onSession() {},
    });
    for (const lesson of parseLessons(answer, [...rules, ...lessons.map((l) => l.rule)])) store.addLesson(job.id, lesson);
  }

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

  return [aligning, building, renderingPreview, writingPost, renderingFinal, archiving, learning, writing];
}

/** Where a job goes after its last step, unless that step says otherwise. */
export const STATUS_AFTER_STEPS: JobStatus = "awaiting_review";
