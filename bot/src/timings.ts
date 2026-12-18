import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Settings } from "./builders.ts";
import { TIME_ZONE } from "./dates.ts";
import type { Job } from "./jobs.ts";
import { log } from "./log.ts";
import { formatDuration } from "./report.ts";

/** The steps that are timed, in the order they happen. A change is an edit; a first version or a redo is a build. */
const NAMES = {
  transcribe: "Transcribe",
  ai_pitches: "AI ideas",
  ai_looks: "AI looks",
  ai_build: "AI build",
  ai_edit: "AI edit",
  draft_render: "Draft render",
  final_render: "Final render",
  archive: "Archive",
} as const;
export type TimedStep = keyof typeof NAMES;

interface Timing {
  slug: string;
  version: number;
  step: TimedStep;
  seconds: number;
  /** "stopped" is a cancel or a restart of the bot. */
  result: "done" | "failed" | "stopped";
}

const OLD_HEADER = "slug,version,step,start,end,duration_s,result";
const HEADER = `${OLD_HEADER},builder,model,effort`;
export const timingsFile = (repo: string): string => join(repo, "logs", "timings.csv");

/** In the owner's time zone, the way spreadsheets read it: 2026-12-16 14:03:22 */
const stamp = (time: Date): string => time.toLocaleString("sv-SE", { timeZone: TIME_ZONE });

/** Gives a file from before there were builders its new columns. They stay empty for what's in it. */
function widen(path: string): void {
  const [header, ...rows] = readFileSync(path, "utf8").split(/\r?\n/);
  if (header !== OLD_HEADER) return;
  writeFileSync(`${path}.part`, [HEADER, ...rows.map((row) => row && `${row},,,`)].join("\n"));
  renameSync(`${path}.part`, path);
}

/** Runs one step of a job and adds a line about it to logs/timings.csv, also if it fails or is stopped. `by` is what builds that version. */
export async function timed<T>(repo: string, job: Job, version: number, by: Settings, step: TimedStep, signal: AbortSignal, work: () => Promise<T>): Promise<T> {
  const start = new Date();
  const began = performance.now(); // the clock on the wall can be moved
  let result: Timing["result"] = "failed";
  try {
    const value = await work();
    result = "done";
    return value;
  } finally {
    if (result === "failed" && signal.aborted) result = "stopped";
    const seconds = ((performance.now() - began) / 1000).toFixed(1);
    try {
      const path = timingsFile(repo);
      mkdirSync(dirname(path), { recursive: true });
      if (existsSync(path)) widen(path);
      else writeFileSync(path, `${HEADER}\n`);
      appendFileSync(path, `${[job.slug, version, step, stamp(start), stamp(new Date()), seconds, result, by.builder, by.model, by.effort ?? "default"].join(",")}\n`);
    } catch (error) {
      log(`couldn't write the timing of ${job.slug}: ${(error as Error).message}`); // never a reason to fail a video
    }
  }
}

function timingsOf(repo: string, slug: string): Timing[] {
  let text = "";
  try {
    text = readFileSync(timingsFile(repo), "utf8");
  } catch {
    return []; // nothing was timed yet
  }
  return text.split(/\r?\n/).map((line) => line.split(",")).filter(([name, , step]) => name === slug && step! in NAMES)
    .map(([, version, step, , , seconds, result]) => ({ slug, version: Number(version), step: step as TimedStep, seconds: Number(seconds), result: result as Timing["result"] }));
}

const sum = (rows: Timing[]) => formatDuration(rows.reduce((total, { seconds }) => total + seconds, 0));

/** How long each step of a finished video took, every try included. After a reopened one: only since it was last archived. Empty if nothing was timed. */
export function timingSummary(repo: string, slug: string): string {
  const all = timingsOf(repo, slug);
  const before = all.slice(0, -1).findLastIndex(({ step, result }) => step === "archive" && result === "done");
  const rows = all.slice(before + 1);
  if (rows.length === 0) return "";
  const lines = (Object.keys(NAMES) as TimedStep[]).flatMap((step) => {
    const mine = rows.filter((row) => row.step === step);
    if (mine.length === 0) return [];
    const count = (result: Timing["result"]) => mine.filter((row) => row.result === result).length;
    const notes = [mine.length > 1 && `${mine.length} runs`, count("failed") > 0 && `${count("failed")} failed`, count("stopped") > 0 && `${count("stopped")} stopped`].filter(Boolean);
    return [`${NAMES[step]}: ${sum(mine)}${notes.length > 0 ? ` (${notes.join(", ")})` : ""}`];
  });
  return ["⏱️ Timing (min:sec)", ...lines, `Total: ${sum(rows)}`].join("\n");
}

/** How long one version took the AI. Null if that wasn't timed. */
export function aiTime(repo: string, slug: string, version: number): string | null {
  const rows = timingsOf(repo, slug).filter((row) => row.version === version && row.step.startsWith("ai_"));
  return rows.length > 0 ? sum(rows) : null;
}

/** The steps that led to one version's preview, on one line. Empty if nothing was timed. */
export function stepTimes(repo: string, slug: string, version: number): string {
  const rows = timingsOf(repo, slug).filter((row) => row.version === version && row.step !== "final_render" && row.step !== "archive");
  const steps = (Object.keys(NAMES) as TimedStep[]).flatMap((step) => {
    const mine = rows.filter((row) => row.step === step);
    return mine.length > 0 ? [`${NAMES[step]} ${sum(mine)}`] : [];
  });
  return steps.length > 0 ? `⏱️ ${steps.join(" · ")} (min:sec)` : "";
}
