import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, parse } from "node:path";
import { BIG_MODEL, type Defaults, loadDefaults, type Settings, settingsFor, SMALL_MODEL } from "./builders.ts";
import { type Channel, channelOf, filmPath } from "./channels.ts";
import { clean, cleanTake, readPlan, saveWords } from "./cleaned.ts";
import { deleteMedia } from "./cleanup.ts";
import { dayOf } from "./dates.ts";
import { PYTHON, runCommand } from "./command.ts";
import { type Engine, type EngineRun, SessionLostError } from "./engine.ts";
import { FEEDBACK_LOG, logVersion } from "./feedbacklog.ts";
import { commitPaths, lastCommit, putBack } from "./git.ts";
import { nameHint, readGlossary } from "./glossary.ts";
import { APPROVED_STAGES, type ApprovedStage, type Job, type JobStatus, type JobStore, type LooksState, requestOf, takeOf } from "./jobs.ts";
import { houseIn, nextKit } from "./kits.ts";
import { currentLooks, drawLooks, nextFolder, notePick, ownLook, picksLook, picturesOf, readPitches, routeOf } from "./lookpick.ts";
import { askedLook, defaultLook, filmLook, houseFilm, recordLook } from "./looks.ts";
import { runArchive } from "./nas.ts";
import { parseLessons, readRules } from "./lessons.ts";
import {
  changePrompt, continuePrompt, boardsPrompt, faultNote, firstBuildPrompt, fixPrompt, lessonsPrompt, looksProblemPrompt, looksPrompt, pitchesProblemPrompt, pitchesPrompt, postPrompt, redoPrompt, scriptChangePrompt, scriptPath, scriptPrompt, statsPrompt, type Task,
} from "./prompts.ts";
import { parseScript } from "./script.ts";
import { giveFixes, giveStats, NeedsCheck, planKeys, planText, readScript, scriptDir, stateOf, updateStats } from "./scriptfile.ts";
import {
  apiKey, checkStats, ensureStats, fetchStats, markUnchecked, NeedsAnswer, readStats, saidNumbers, sourceNames, statsCheckIsOn, takeInFiles, uncheckedFile,
} from "./stats.ts";
import { askedStyle, readStyle, type Style, STYLES } from "./styles.ts";
import { timed } from "./timings.ts";
import { readWords, transcriptText } from "./transcript.ts";
import { splitOff } from "./twin.ts";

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
  /** Says that a #compare is two videos now. Never fails. */
  split(jobId: number, twinId: number): Promise<void>;
}

/** Something is wrong with the film itself, so the AI that made it may be able to fix it. */
export class FilmError extends Error {}

/** For work on the film's own code: whatever goes wrong in it counts as the film's fault. */
async function onFilm<T>(signal: AbortSignal, work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (signal.aborted) throw error;
    throw new FilmError(error instanceof Error ? error.message : String(error), { cause: error });
  }
}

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

/** How often the AI can come back to a video's stats: for more from the API, or to fix what the check found. */
const STATS_ROUNDS = 5;
const MAX_FETCHES = 5;
/** How often the AI can come back to the four stills, to fix what the tool found. */
const LOOKS_ROUNDS = 4;

/** What the stats were last checked for: this version, with this request. */
export const statsDone = (job: Job): [string, string] =>
  [`stats:${job.id}`, `${job.current_version + 1}:${createHash("sha256").update(job.request ? requestOf(job)!.text : "").digest("hex").slice(0, 16)}`];

/** Set once the stats.json in the film's folder is the bot's, not one the owner put there. */
const statsMade = (job: Job): string => `stats-made:${job.id}`;

/** "given" once the film has the script file's numbers, and "answered" once the owner said something about its problems. Empty for a new file. */
export const scriptProgress = (job: Job): string => `script:${job.id}`;

/** "1" if the version that's being made got past the stats step with the check switched off. */
const withoutCheck = (job: Job): string => `stats-off:${job.id}`;

/** What the bot remembers about a job outside its row. */
const settingsOf = (id: number): string[] => [`stats:${id}`, `stats-made:${id}`, `script:${id}`, `stats-off:${id}`];

const LESSONS_LIMIT_MS = 5 * 60_000;
/** How much earlier feedback the AI sees when it looks for patterns. */
const OTHER_FEEDBACK = 60;

/** One version of something the AI makes: how to ask for it, and how to tell that it's really there. */
interface Work {
  access: EngineRun["access"];
  /** The film's folder, for a film. */
  folder?: string;
  readOnly?: string[];
  /** What belongs to the job, inside the repo. */
  path: string;
  prompt(task: Task): Promise<string> | string;
  check(): Promise<void>;
}

/** The other AI that can build videos, and what's used when the owner doesn't say. */
export interface Builders {
  codex?: Engine;
  defaults?: Defaults;
}

/** `engine` is Claude. It also does everything around the films: stats, scripts, post texts and lessons. */
export function createSteps(
  store: JobStore, engine: Engine, repo: string, nasPath: string, nasTypes = ["cifs", "smb3"], { codex, defaults = loadDefaults({}) }: Builders = {},
): Step[] {
  /** What made the job's current version. */
  const madeBy = (job: Job): Settings => {
    const made = store.version(job.id, job.current_version);
    return made?.builder && made.model ? { builder: made.builder, model: made.model, effort: made.effort } : settingsFor(job, made?.kind === "initial" ? undefined : made?.kind, defaults);
  };
  const filmDir = (job: Job) => join(repo, filmPath(job));
  const houseOf = (job: Job) => houseIn(channelOf(job), nextKit(store, repo, job));
  /** The fault in a version that's already made, if the owner asked to have it fixed. */
  const repairing = (job: Job): string | null => (versionMade(job) ? store.fixing(job.id) : null);
  const versionMade = (job: Job) => !job.request && store.version(job.id, job.current_version) !== undefined;

  const aligning: Step = {
    status: "aligning",
    waitAs: "awaiting_transcript",
    done: (job) => job.transcript_ok === 1,
    run: (job, signal, outbox) => timed(repo, job, job.current_version + 1, settingsFor(job, undefined, defaults), "transcribe", signal, async () => {
      const kit = join(repo, ".claude/skills/3d-animated-video/assets/starter");
      const hint = nameHint(job.title, await readGlossary(repo));
      // The owner asked for the recording as it is, often one they fixed by hand: only its words are needed.
      if (job.raw) {
        await rm(dirname(cleanTake(job)), { recursive: true, force: true });
        store.setTake(job.id, null);
        await runCommand(PYTHON, [join(repo, "bot/python/align.py"), kit, job.voiceover_path, hint], { signal });
        return;
      }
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
    }),
  };

  /** Only with a script file: what's wrong with it, and then what it isn't sure about. Nothing is built before both are settled. */
  const checkingScript: Step = {
    status: "checking_script",
    done: (job) => !job.script || job.current_version > 0,
    async run(job) {
      const script = await readScript(repo, job);
      const own = channelOf(job).stats !== null;
      if (own && script.stats && !store.setting(scriptProgress(job))) {
        await giveStats(repo, job, script.stats);
        store.set(statsMade(job), "1"); // so that file isn't taken for one the owner put there
        store.set(scriptProgress(job), "given");
      }
      // Without a step that looks for stats, only a corrected file can settle it.
      const problems = own && !statsCheckIsOn(store) ? script.problems.filter((problem) => !script.statProblems.includes(problem)) : script.problems;
      if (problems.length > 0 && !(own && store.setting(scriptProgress(job)) === "answered")) {
        throw new NeedsAnswer(`Your script file isn't complete:\n${problems.map((problem) => `- ${problem}`).join("\n")}`);
      }
      const { items } = stateOf(job)!;
      const open = items.filter(({ state }) => state === "open");
      if (open.length > 0) throw new NeedsCheck(`${open.length} of ${items.length} still to confirm`);
      if (own) await giveFixes(repo, job, script.stats ?? []);
      await commitPaths(repo, [scriptDir(job)], `${job.slug}: script file`);
    },
  };

  /** For channels that have to prove their numbers: collects them from the sources, and asks the owner for what isn't there. */
  const checkingStats: Step = {
    status: "checking_stats",
    done: (job) => !channelOf(job).stats || versionMade(job) || store.setting(statsDone(job)[0]) === statsDone(job)[1],
    async run(job, signal) {
      if (!statsCheckIsOn(store)) return skipCheck(job);
      try {
        await collectStats(job, signal);
      } catch (error) {
        // It may have been switched off in the meantime. Then there's nothing to ask any more.
        if (!(error instanceof NeedsAnswer) || statsCheckIsOn(store)) throw error;
        await skipCheck(job);
      }
    },
  };

  /** The check is off: the film gets the numbers as they are, and nobody is asked anything. */
  async function skipCheck(job: Job): Promise<void> {
    await takeInFiles(repo, job, store.setting(statsMade(job)) !== null);
    await ensureStats(repo, job);
    store.set(statsMade(job), "1");
    await commitPaths(repo, [`${filmPath(job)}/data`], `${job.slug}: stats for v${job.current_version + 1}, not checked`);
    store.set(withoutCheck(job), "1");
    store.set(...statsDone(job));
  }

  async function collectStats(job: Job, signal: AbortSignal): Promise<void> {
    const from = channelOf(job);
    const house = houseIn(from, "classic"); // only for its stats.py, which both kits have
    const path = `${filmPath(job)}/data`;
    const made = statsMade(job);
    const temp = await mkdtemp(join(tmpdir(), "stats-"));
    try {
      await takeInFiles(repo, job, store.setting(made) !== null);
      const transcript = transcriptText(await readWords(takeOf(job)));
      const words = join(temp, "transcript.txt");
      await writeFile(words, transcript);
      const said = await saidNumbers(repo, house, words, signal);
      const sources = await sourceNames(repo, job);
      const { api } = from.stats!;
      const canFetch = apiKey(api) !== null;
      if (sources.length === 0 && !canFetch) {
        throw new NeedsAnswer(`There are no stats for this video yet.${said.length > 0 ? ` These are the numbers you say:\n${said.map((n) => `- ${n}`).join("\n")}` : ""}`);
      }
      store.set(made, "1");
      const needed = job.script ? planKeys(await readScript(repo, job)) : null;
      let session: string | null = null;
      let problems: string[] = [];
      let prompt = statsPrompt({
        job, repo, version: job.current_version + 1, request: requestOf(job), channel: from, transcript, said, sources, api: canFetch ? api.name : null, planKeys: needed,
      });
      for (let round = 1; round <= STATS_ROUNDS; round++) {
        await engine.run({ prompt, model: BIG_MODEL, sessionId: session, access: "stats", readOnly: ["channels", `${path}/sources`], signal, onSession: (id) => (session = id) });
        const { fetch = [], missing = [], stats = {} } = await readStats(repo, job);
        if (canFetch && fetch.length > 0 && round < STATS_ROUNDS) {
          const results = [];
          for (const { name = "answer", path: at = "" } of fetch.slice(0, MAX_FETCHES)) {
            results.push(await fetchStats(repo, job, api, name, at, signal).then((file) => `- ${at}: sources/${file}`, (error: Error) => {
              signal.throwIfAborted();
              return `- ${at}: failed, ${error.message}`;
            }));
          }
          prompt = `This is what ${api.name} answered:\n${results.join("\n")}\n\nCarry on with \`stats.json\`. Take out \`fetch\`, or put in what you still need.`;
          continue;
        }
        if (missing.length > 0) throw new NeedsAnswer(missing.map(({ said: n, need }) => `- ${n ? `You say "${n}". ` : ""}${need ?? ""}`).join("\n"));
        problems = await checkStats(repo, house, job, words, signal);
        if (Object.keys(stats).length === 0) problems.push("there are no stats in it at all");
        for (const key of needed ?? []) if (!(key in stats)) problems.push(`the scene list needs ${key}, and it isn't there`);
        if (problems.length === 0) {
          if (job.script) await updateStats(repo, job, { stats });
          await commitPaths(repo, job.script ? [path, scriptDir(job)] : [path], `${job.slug}: stats for v${job.current_version + 1}, with their sources`);
          store.set(withoutCheck(job), "");
          store.set(...statsDone(job));
          return;
        }
        prompt = `The check found this in \`stats.json\`:\n${problems.map((p) => `- ${p}`).join("\n")}\n\nFix it from the source files. What they don't have goes in \`missing\`. Never change a number to make the check pass.`;
      }
      throw new NeedsAnswer(`I couldn't back these up:\n${problems.map((p) => `- ${p}`).join("\n")}`);
    } finally {
      await rm(temp, { recursive: true, force: true });
    }
  }

  /** Has the AI make the next version, or finish the one it was stopped in. */
  const makeVersion = (job: Job, signal: AbortSignal, work: Work): Promise<void> =>
    timed(repo, job, job.current_version + 1, settingsFor(job, requestOf(job)?.kind, defaults), requestOf(job)?.kind === "change" ? "ai_edit" : "ai_build", signal, () => makeIt(job, signal, work));

  async function makeIt(job: Job, signal: AbortSignal, work: Work): Promise<void> {
    const request = requestOf(job);
    const version = job.current_version + 1;
    if (request?.undo) {
      const commit = store.version(job.id, job.current_version)?.git_commit;
      if (commit) await putBack(repo, work.path, commit, job.slug);
      store.updateRequest(job.id, { undo: false });
    }
    const by = settingsFor(job, request?.kind, defaults);
    const ai = by.builder === "codex" ? codex : engine;
    if (!ai) throw new Error("Codex isn't set up for this bot");
    // Stopped by the bot's own check, so going on without knowing what it found would end the same way.
    const fault = store.fixing(job.id);
    const prompt = `${await work.prompt({ job, repo, version, request })}${fault ? `\n\n${faultNote(fault)}` : ""}`;
    const ask = (text: string, sessionId: string | null) =>
      ai.run({
        prompt: text,
        model: by.model,
        effort: by.effort,
        sessionId,
        access: work.access,
        folder: work.folder,
        readOnly: work.readOnly,
        signal,
        onSession(id) {
          store.setSession(job.id, ai.name, id);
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

    if (job.kind === "video") await onFilm(signal, () => work.check());
    else await work.check();
    const kind = request?.kind ?? "initial";
    if (by.builder === "codex") await logVersion(repo, job, version, request, summary, by);
    // Claude commits its own films, and this catches anything it left behind. Codex can't: it only writes in the film's folder.
    const paths = job.kind === "video" ? [work.path, FEEDBACK_LOG] : [work.path];
    await commitPaths(repo, paths, `${job.slug} v${version}: ${{ initial: "first version", change: "changes", redo: "redo" }[kind]}`);
    store.addVersion(job.id, {
      version,
      kind,
      feedback_text: request?.text ?? null,
      git_commit: await lastCommit(repo, work.path),
      summary,
    }, by);
  }

  /** Has the AI that made the current version repair it. It stays the same version: nobody has asked for another film. */
  async function repair(job: Job, signal: AbortSignal, work: Work): Promise<void> {
    const version = job.current_version;
    const by = madeBy(job);
    const ai = by.builder === "codex" ? codex : engine;
    if (!ai) throw new Error("Codex isn't set up for this bot");
    const prompt = await work.prompt({ job, repo, version, request: null });
    const ask = (sessionId: string | null) =>
      ai.run({
        prompt, model: by.model, effort: by.effort, sessionId, access: work.access, folder: work.folder, readOnly: work.readOnly, signal,
        onSession: (id) => store.setSession(job.id, ai.name, id),
      });
    let summary: string;
    try {
      summary = await ask(job.session_id);
    } catch (error) {
      if (!(error instanceof SessionLostError)) throw error;
      summary = await ask(null);
    }
    await onFilm(signal, () => work.check());
    await commitPaths(repo, [work.path, FEEDBACK_LOG], `${job.slug} v${version}: fixed what stopped it`);
    store.setFixed(job.id, version, await lastCommit(repo, work.path), summary);
  }

  /** Does what Claude does itself with start_film.py. Only once: after that, the work in the folder counts. */
  async function startFilm(job: Job, house: string, style: Style | null, signal: AbortSignal): Promise<void> {
    const request = requestOf(job);
    const exists = existsSync(join(filmDir(job), "film.py"));
    if (request ? request.kind === "change" || request.started : exists) return;
    await runCommand(PYTHON, [join(repo, "bot/python/start_film.py"), job.slug, "--take", takeOf(job), "--from", house, ...(style ? ["--style", style.name] : []), ...(request ? ["--redo"] : [])], { cwd: repo, signal });
  }

  /** The saved style for the next version. A redo only has one if it names it: without it, starting over means something new. */
  function styleOf(job: Job): Style | null {
    const request = requestOf(job);
    const name = request?.kind === "redo" ? (askedStyle(repo, request.text).style?.name ?? askedStyle(repo, request.text).unknown) : job.style;
    if (!name) return null;
    const style = readStyle(repo, name);
    // A change goes on with the film as it is.
    if (!style && request?.kind !== "change") throw new Error(`the saved style ${name} is gone from ${STYLES}/. Save it again, or start the video without it.`);
    return style;
  }

  /**
   * For channels where every video gets its own look, and nothing is built before the owner picked one. A hyper film comes here twice:
   * first for ideas in words, then for storyboards of the ones the owner chose. A classic film has four stills.
   */
  const makingLooks: Step = {
    status: "making_looks",
    waitAs: "awaiting_look",
    done: (job) => versionMade(job) || !picksLook(job, repo) || Boolean(currentLooks(job)?.pick),
    run: (job, signal) => timed(repo, job, job.current_version + 1, settingsFor(job, undefined, defaults), currentLooks(job)?.pitches?.length || nextKit(store, repo, job) !== "hyper" ? "ai_looks" : "ai_pitches", signal, () => makeLooks(job, signal)),
  };

  async function makeLooks(job: Job, signal: AbortSignal): Promise<void> {
    const film = filmPath(job);
    let state: LooksState = currentLooks(job) ?? { version: job.current_version + 1, folder: nextFolder(repo, job), looks: [], session: null, before: [] };
    const save = (changes: Partial<LooksState>) => store.setLooks(job.id, (state = { ...state, ...changes }));
    if (state.looks.length > 0) {
      // Made before, and cancelled while they waited for an answer. The pictures aren't in git, so they may be gone.
      if (!picturesOf(repo, job, state).every((path) => existsSync(path))) await drawLooks(repo, job, houseOf(job), state.folder, signal);
      return;
    }
    const pitched = state.pitches !== undefined && state.pitches.length > 0;
    if (pitched && !state.chosen) return; // the ideas are still waiting for an answer
    const pitching = !pitched && nextKit(store, repo, job) === "hyper";
    const folder = join(repo, film, state.folder);
    // The ideas are in the same folder as their storyboards, so that folder alone doesn't say that this part was started.
    const wasStopped = pitched ? (await readdir(folder).catch(() => [])).some((name) => name !== "pitches.json") : existsSync(folder);
    await mkdir(folder, { recursive: true });
    save({});
    const by = settingsFor(job, undefined, defaults);
    const ai = by.builder === "codex" ? codex : engine;
    if (!ai) throw new Error("Codex isn't set up for this bot");
    await ensureStats(repo, job);
    const house = houseOf(job);
    const plan = job.script ? planText(job, await readScript(repo, job)) : undefined;
    const whole = (pitching ? pitchesPrompt : pitched ? boardsPrompt : looksPrompt)({
      job, repo, version: state.version, request: requestOf(job), house, folder: state.folder, transcript: transcriptText(await readWords(takeOf(job))), plan, before: state.before, state, byCodex: by.builder === "codex", unchecked: store.setting(withoutCheck(job)) === "1",
    });
    // Only the stills are made now, so the rest of the film's folder stays as it is.
    const readOnly = ["channels", ...(plan ? [scriptDir(job)] : []), ...(await readdir(join(repo, film))).filter((name) => !["looks", "out", "review"].includes(name)).map((name) => `${film}/${name}`)];
    const ask = (prompt: string) => ai.run({ prompt, model: by.model, effort: by.effort, sessionId: state.session, access: "film", folder: film, readOnly, signal, onSession: (session) => save({ session }) });
    let prompt = wasStopped ? continuePrompt(whole) : whole;
    for (let round = 1; ; round++) {
      try {
        await ask(prompt);
      } catch (error) {
        if (!(error instanceof SessionLostError)) throw error;
        save({ session: null });
        await ask(continuePrompt(whole));
      }
      try {
        if (pitching) {
          const pitches = await readPitches(folder);
          await commitPaths(repo, [`${film}/${state.folder}`], `${job.slug}: ideas for v${state.version} to pick from`);
          save({ pitches });
          return;
        }
        const looks = await drawLooks(repo, job, house, state.folder, signal);
        await commitPaths(repo, [`${film}/${state.folder}`], `${job.slug}: ${pitched ? "storyboards" : "four looks"} for v${state.version} to pick from`);
        save({ looks });
        return;
      } catch (error) {
        signal.throwIfAborted();
        const problem = error instanceof Error ? error.message : String(error);
        if (round === LOOKS_ROUNDS) throw new Error(`the AI couldn't get the ${pitching ? "ideas" : pitched ? "storyboards" : "four stills"} right. ${problem}`);
        prompt = pitching ? pitchesProblemPrompt(problem) : looksProblemPrompt(problem, pitched);
      }
    }
  }

  const building: Step = {
    status: "building",
    done: (job) => versionMade(job) && repairing(job) === null,
    async run(job, signal, outbox) {
      const style = styleOf(job);
      if (job.compare) {
        const twin = await splitOff(store, repo, job, settingsOf);
        await outbox.split(job.id, twin.id);
      }
      const byCodex = settingsFor(job, undefined, defaults).builder === "codex";
      const from = channelOf(job);
      const own = from.style !== null;
      const picked = picksLook(job, repo) ? currentLooks(job) : null;
      const house = houseOf(job); // now, because the folder is different once the film is in it
      // Only a saved style can bring it here. Codex would build without ever seeing a picture of it.
      if (byCodex && own && nextKit(store, repo, job) === "hyper") throw new Error("this style is made with the hyper kit, and Codex can't draw with that. Send the recording again without #astra, or with another style");
      const plan = job.script ? planText(job, await readScript(repo, job)) : undefined;
      const unchecked = own && store.setting(withoutCheck(job)) === "1";
      if (unchecked) await markUnchecked(repo, job, true); // it has to be there before the AI starts, to be read-only
      const fault = repairing(job);
      const work: Work = {
        access: "film",
        folder: filmPath(job),
        readOnly: own ? ["channels", ...(unchecked ? [`${filmPath(job)}/data/sources`, uncheckedFile(job)] : [`${filmPath(job)}/data`]), ...(plan ? [scriptDir(job)] : [])] : plan ? [scriptDir(job)] : undefined,
        path: filmPath(job),
        async prompt(plain) {
          if (own) {
            await markUnchecked(repo, job, unchecked); // again, because going back to an older version brings its data folder back too
            await ensureStats(repo, job);
            const task = { ...plain, look: null, house, style, defaultLook: from.style!, plan, unchecked, byCodex, picked };
            if (fault) return fixPrompt(task, fault);
            if (byCodex) await startFilm(job, task.house, style, signal);
            if (task.request?.kind === "change") return changePrompt(task);
            const transcript = transcriptText(await readWords(takeOf(job)));
            return task.request ? redoPrompt(task, transcript) : firstBuildPrompt(task, transcript);
          }
          const asked = askedLook(plain.request?.text ?? "").look;
          const look = asked ?? job.look;
          // A saved style brings its own look.
          // The AI sees the house films read-only, so a new look's has to be there before it starts.
          const task = { ...plain, look, house: await houseFilm(repo, style ? null : look, signal), style, defaultLook: await defaultLook(repo), plan, byCodex };
          if (fault) return fixPrompt(task, fault);
          if (byCodex) await startFilm(job, task.house, style, signal);
          if (task.request?.kind === "change") return changePrompt({ ...task, look: asked });
          const transcript = transcriptText(await readWords(takeOf(job)));
          return task.request ? redoPrompt(task, transcript) : firstBuildPrompt(task, transcript);
        },
        async check() {
          if (picked && (await ownLook(filmDir(job))) === (await ownLook(join(repo, house)))) throw new Error(`the film isn't in the look you picked: its look.py is still the house film's`);
          await checkFilm(job, signal);
          if (picked) await notePick(repo, job, picked);
        },
      };
      if (fault) await timed(repo, job, job.current_version, madeBy(job), "ai_edit", signal, () => repair(job, signal, work));
      else await makeVersion(job, signal, work);
      const look = from.pick_look ? await ownLook(filmDir(job)) : await filmLook(filmDir(job));
      if (look) store.setLook(job.id, look);
      store.setStyle(job.id, style?.name ?? null);
    },
  };

  /** The AI says it's finished. Makes sure there really is a film, made from this recording, that compiles. */
  async function checkFilm(job: Job, signal: AbortSignal): Promise<void> {
    const film = filmDir(job);
    const size = async (path: string) => (await stat(path).catch(() => null))?.size;
    if ((await size(join(film, "film.py"))) === undefined) {
      throw new Error(`the AI finished without making ${filmPath(job)}/film.py`);
    }
    const take = join(film, "voice", `take${parse(takeOf(job)).ext}`);
    if ((await size(take)) !== (await size(takeOf(job))) || (await size(join(film, "voice", "take.words.json"))) === undefined) {
      throw new Error("the film isn't using your recording and its word times");
    }
    if (channelOf(job).stats) await runCommand(PYTHON, [join(repo, "bot/python/check_film.py"), filmPath(job), "--sponsor", job.sponsor ?? "none", ...(routeOf(job, repo) ? ["--places"] : [])], { signal });
    else await runCommand(PYTHON, ["kit.py"], { cwd: film, signal });
  }

  const renderingPreview: Step = {
    status: "rendering_preview",
    done: (job) => Boolean(store.version(job.id, job.current_version)?.preview_path),
    async run(job, signal, outbox) {
      const film = filmDir(job);
      const out = join(film, "out");
      const drafts = async () => (await readdir(out).catch(() => [])).filter((f) => f.endsWith("-draft.mp4"));
      for (const old of await drafts()) await rm(join(out, old));
      await timed(repo, job, job.current_version, madeBy(job), "draft_render", signal, () => onFilm(signal, () => runCommand(PYTHON, ["export.py", "--draft"], { cwd: film, signal })));
      const [draft] = await drafts();
      if (!draft) throw new FilmError("the render finished without writing a video");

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
      const film = filmPath(job);
      const { index } = channelOf(job);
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
      const list = recordLook(await text(index), job.slug, (channelOf(job).pick_look ? await ownLook(filmDir(job)) : null) ?? channelOf(job).style ?? (await filmLook(filmDir(job))) ?? "unknown");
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
      if (!past(job, "render") || !existsSync(finalFile(job))) await timed(repo, job, job.current_version, madeBy(job), "final_render", signal, () => onFilm(signal, () => renderFinal(job, sheet, signal)));
      await outbox.final(job.id, finalFile(job), sheet);
      signal.throwIfAborted();
      store.setStage(job.id, "copy");
    },
  };

  async function renderFinal(job: Job, sheet: string, signal: AbortSignal): Promise<void> {
    const film = filmDir(job);
    // The film is back as it was approved, so its numbers are checked once more.
    if (channelOf(job).stats) await checkFilm(job, signal);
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

  const nas = (args: string[], signal: AbortSignal) => runArchive(repo, nasTypes, nasPath, args, signal);

  const archiving: Step = {
    status: "archiving",
    approved: true,
    done: (job) => past(job, "clean"),
    async run(job, signal, outbox) {
      await timed(repo, job, job.current_version, madeBy(job), "archive", signal, () => archive(job, signal));
      await outbox.archived(job.id);
      store.setStage(job.id, "learn");
    },
  };

  async function archive(job: Job, signal: AbortSignal): Promise<void> {
    const film = filmDir(job);
    // A Video ID from a script file may have no date in it.
    const month = (/^\d{4}-\d\d-/.test(job.slug) ? job.slug : dayOf(job.created_at)).slice(0, 7);
    const folder = join(channelOf(job).archive, month, job.slug);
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
        ...(channelOf(job).stats ? [["stats.json", join(film, "data", "stats.json")]] : []),
        ...(job.script && existsSync(join(dirname(job.voiceover_path), "script.md")) ? [["script.md", join(dirname(job.voiceover_path), "script.md")]] : []),
        ...extras.map((f) => [`voice/${f.name}`, join(voice, f.name)]),
        ...(job.take_path ? [["voice/cuts.json", join(dirname(job.take_path), "plan.json")]] : []),
      ];
      // A reopened video: what was approved before stays next to the new version.
      const keep = job.archived_version !== null && job.archived_version < job.current_version ? ["--keep", `v${job.archived_version}`] : [];
      await nas([folder, ...keep, ...files.map(([name, path]) => `${name}=${path}`)], signal);
      store.setArchived(job.id, join(nasPath, folder));
    }
    // The copies were compared. This asks once more, right before deleting: after a restart the share may be gone.
    await nas([folder, "--check", "final.mp4", `voiceover${parse(job.voiceover_path).ext}`, "words.json"], signal);
    await deleteMedia(repo, job);
  }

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
    const others = all.filter((version) => version.job_id !== job.id && store.get(version.job_id)!.channel === job.channel).slice(0, OTHER_FEEDBACK);
    const what = (kind: string) => (kind === "redo" ? "asked to start over" : "asked for a change");
    const { preferences: file } = channelOf(job);
    const preferences = await readFile(join(repo, file), "utf8");
    const rules = (await readRules(repo, file)).map((rule) => rule.text);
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

  return [aligning, checkingScript, checkingStats, makingLooks, building, renderingPreview, writingPost, renderingFinal, archiving, learning, writing];
}

/** Where a job goes after its last step, unless that step says otherwise. */
export const STATUS_AFTER_STEPS: JobStatus = "awaiting_review";
