import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { filmPath, type StatsApi } from "./channels.ts";
import { PYTHON, runCommand } from "./command.ts";
import type { Job, JobStore } from "./jobs.ts";
import { safeExtension } from "./media.ts";

/** The work can't go on without an answer from the owner. The message is the question. */
export class NeedsAnswer extends Error {
  waitAs: "awaiting_stats" | "awaiting_check" = "awaiting_stats";
}

/** The owner can switch the stats check off with /stats. It's on unless they did. */
export const statsCheckIsOn = (store: JobStore): boolean => store.setting("stats_check") !== "off";

/** A film with this file in its data folder was made while the check was off. Its own check.py reads it too. */
export const uncheckedFile = (job: Job): string => `${filmPath(job)}/data/unchecked`;

export async function markUnchecked(repo: string, job: Job, unchecked: boolean): Promise<void> {
  const path = join(repo, uncheckedFile(job));
  if (unchecked) await writeFile(path, "The owner had the stats check switched off when this version was made. Only the bot adds or removes this file.\n");
  else await rm(path, { force: true });
}

/** Without the check, a film still needs a stats.json to read. This makes an empty one if there's none. */
export async function ensureStats(repo: string, job: Job): Promise<void> {
  const path = join(dataDir(repo, job), "stats.json");
  await mkdir(sourcesDir(repo, job), { recursive: true });
  if (!existsSync(path)) await writeFile(path, `${JSON.stringify({ stats: {}, spoken: [], missing: [] }, null, 1)}\n`);
}

/** What's known about a file in data/sources. The check only believes a source and a date that are in here or in the file. */
interface Origin {
  source?: string;
  as_of?: string;
  /** What the owner wrote with it. */
  note: string;
  /** The question it answers. */
  about?: string;
  added: string;
  by: "telegram" | "folder" | "api";
}

/** The part of data/stats.json that the bot looks at. */
export interface StatsFile {
  stats?: Record<string, unknown>;
  missing?: { said?: string; need?: string }[];
  fetch?: { name?: string; path?: string }[];
}

const KINDS = new Set(["csv", "json", "txt"]);
const MAX_BYTES = 10_000_000;
const API_LIMIT_MS = 30_000;

const dataDir = (repo: string, job: Job) => join(repo, filmPath(job), "data");
export const sourcesDir = (repo: string, job: Job) => join(dataDir(repo, job), "sources");
export const isStatsFile = (file: { file_name?: string }): boolean => KINDS.has(safeExtension(file.file_name));

/** In the server's time zone. */
export const todayIso = (date = new Date()): string =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

const readOrigins = async (folder: string): Promise<Record<string, Origin>> =>
  JSON.parse(await readFile(join(folder, "index.json"), "utf8").catch(() => "{}")) as Record<string, Origin>;

/** Adds a source file to a video and notes where it's from. Returns the name it got. */
export async function addSource(repo: string, job: Job, name: string, text: string, origin: Omit<Origin, "added">): Promise<string> {
  if (Buffer.byteLength(text) > MAX_BYTES) throw new Error("that file is over 10 MB, which is more than a video needs");
  const ext = safeExtension(name);
  if (!KINDS.has(ext)) throw new Error("stats come as a CSV, JSON or text file");
  if (ext === "json") JSON.parse(text);
  const folder = sourcesDir(repo, job);
  await mkdir(folder, { recursive: true });
  let stem = name.slice(0, -ext.length - 1).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "stats";
  if (stem === "index") stem = "index-data";
  const origins = await readOrigins(folder);
  await writeFile(join(folder, `${stem}.${ext}`), text);
  origins[`${stem}.${ext}`] = { ...origin, added: todayIso() };
  await writeFile(join(folder, "index.json"), `${JSON.stringify(origins, null, 1)}\n`);
  return `${stem}.${ext}`;
}

/** What the owner answered in the chat, kept word for word. The numbers in it can be used, because they said them. */
export async function addAnswer(repo: string, job: Job, text: string): Promise<void> {
  const folder = sourcesDir(repo, job);
  let n = 1;
  while (existsSync(join(folder, `answer-${n}.txt`))) n++;
  await addSource(repo, job, `answer-${n}.txt`, text, { note: "", about: job.error ?? "", by: "telegram" });
}

/** Files the owner put in the video's data folder by hand, on the server. A stats.json from them is a source like any other. */
export async function takeInFiles(repo: string, job: Job, ownStatsFile: boolean): Promise<void> {
  const folder = dataDir(repo, job);
  for (const name of await readdir(folder).catch(() => [])) {
    if (!isStatsFile({ file_name: name }) || (name === "stats.json" && ownStatsFile)) continue;
    const kept = await addSource(repo, job, name, await readFile(join(folder, name), "utf8"), { note: "", by: "folder" });
    await rename(join(folder, name), join(folder, "sources", kept));
  }
}

export const sourceNames = async (repo: string, job: Job): Promise<string[]> =>
  (await readdir(sourcesDir(repo, job)).catch(() => [])).filter((name) => isStatsFile({ file_name: name }) && name !== "index.json");

export async function readStats(repo: string, job: Job): Promise<StatsFile> {
  try {
    return JSON.parse(await readFile(join(dataDir(repo, job), "stats.json"), "utf8")) as StatsFile;
  } catch (error) {
    throw new Error(`the AI finished without a readable data/stats.json (${(error as Error).message})`);
  }
}

export const apiKey = (api: StatsApi): string | null =>
  (api.base_url && /^[A-Z0-9_]+_API_KEY$/.test(api.key_env) && process.env[api.key_env]?.trim()) || null;

/** Asks the sports data API and keeps its answer as a source. The key stays in the bot: the AI only names the path. */
export async function fetchStats(repo: string, job: Job, api: StatsApi, name: string, path: string, signal: AbortSignal): Promise<string> {
  const base = new URL(api.base_url);
  const url = new URL(api.base_url.replace(/\/$/, "") + path);
  if (!path.startsWith("/") || url.origin !== base.origin || base.protocol !== "https:") throw new Error("the path has to start with / and stay on the API");
  const response = await fetch(url, {
    headers: { [api.key_header]: `${api.key_prefix}${apiKey(api)}`, accept: "application/json" },
    redirect: "error", // a redirect could take the key somewhere else
    signal: AbortSignal.any([signal, AbortSignal.timeout(API_LIMIT_MS)]),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${response.status}: ${text.replace(/\s+/g, " ").slice(0, 200)}`);
  return addSource(repo, job, `${name}.json`, JSON.stringify(JSON.parse(text), null, 1), { source: api.name, as_of: todayIso(), note: path, by: "api" });
}

/** The numbers someone says, in order. */
export const saidNumbers = (repo: string, house: string, textFile: string, signal: AbortSignal): Promise<string[]> =>
  output<string[]>(repo, house, ["numbers", textFile], signal);

/** What's wrong with a video's stats.json, compared with its sources and with what's said. */
export const checkStats = async (repo: string, house: string, job: Job, textFile: string, signal: AbortSignal): Promise<string[]> =>
  (await output<{ problems: string[] }>(repo, house, ["check", dataDir(repo, job), textFile], signal)).problems;

/** Runs the house film's stats.py, never the film's own copy. It prints one line of JSON, also when it finds problems. */
async function output<T>(repo: string, house: string, args: string[], signal: AbortSignal): Promise<T> {
  let line = "";
  try {
    await runCommand(PYTHON, [join(repo, house, "stats.py"), ...args], { signal, onLine: (text) => (line = text) });
  } catch (error) {
    signal.throwIfAborted();
    if (!line) throw error;
  }
  return JSON.parse(line) as T;
}
