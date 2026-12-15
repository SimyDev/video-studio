import { existsSync } from "node:fs";
import { readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { MessageEntity } from "grammy/types";
import { PYTHON, runCommand } from "./command.ts";
import { type Job, takeOf } from "./jobs.ts";
import { formatDuration } from "./report.ts";
import { type Word, writeWords } from "./transcript.ts";

/** Something clean.py found. All times are in seconds of the recording as it was sent. */
export interface Cut {
  id: number;
  kind: "filler" | "repeat" | "restart" | "sentence" | "unclear";
  start: number;
  end: number;
  text: string;
  /** False: it's only offered, or the owner wants to keep it. */
  cut: boolean;
}

/** What clean.py decided about a recording, and what the owner changed. */
export interface Plan {
  length: number;
  shorten_pauses: boolean;
  cuts: Cut[];
  /** Everything that was said. `cut` is the cut that a word belongs to. */
  words: (Word & { cut?: number })[];
  /** The parts of the recording in clean/take.wav. */
  kept: [number, number][];
  pauses: { at: number; seconds: number }[];
  /** The owner changed a cut, so clean/take.wav has to be made again. */
  stale?: boolean;
}

const folder = (job: Job) => join(dirname(job.voiceover_path), "clean");
export const cleanTake = (job: Job): string => join(folder(job), "take.wav");
const planPath = (job: Job) => join(folder(job), "plan.json");

/** Null if the recording wasn't cleaned up. */
export async function readPlan(job: Job): Promise<Plan | null> {
  return existsSync(planPath(job)) ? (JSON.parse(await readFile(planPath(job), "utf8")) as Plan) : null;
}

export async function writePlan(job: Job, plan: Plan): Promise<void> {
  await writeFile(`${planPath(job)}.part`, JSON.stringify(plan, null, 1));
  await rename(`${planPath(job)}.part`, planPath(job));
}

/** Runs clean.py. `find` does everything, `render` makes the take again after a cut was changed. */
export async function clean(repo: string, signal: AbortSignal, ...args: string[]): Promise<void> {
  await runCommand(PYTHON, [join(repo, "bot/python/clean.py"), ...args], { signal });
}

const isClean = (job: Job) => job.take_path !== null;
const isCut = (plan: Plan, word: { cut?: number }) => plan.cuts.some((c) => c.id === word.cut && c.cut);

/** The words of the version that's chosen, at their times in the recording as it was sent. */
export function spokenWords(job: Job, plan: Plan): Plan["words"] {
  return isClean(job) ? plan.words.filter((word) => !isCut(plan, word)) : plan.words;
}

/** Puts corrected words in the plan. The ones that are cut stay as they were. */
export function replaceWords(job: Job, plan: Plan, words: Plan["words"]): void {
  const hidden = isClean(job) ? plan.words.filter((word) => isCut(plan, word)) : [];
  const tagged = words.map((word) => {
    const middle = (word.start + word.end) / 2;
    const inside = word.cut ?? (isClean(job) ? undefined : plan.cuts.find((c) => c.start <= middle && middle <= c.end)?.id);
    return inside === undefined ? word : { ...word, cut: inside };
  });
  plan.words = [...hidden, ...tagged].sort((a, b) => a.start - b.start);
}

/** Saves the word times for the version that's chosen, in the file that the film is built from. */
export async function saveWords(job: Job, plan: Plan): Promise<void> {
  const round = (n: number) => Math.round(n * 1000) / 1000;
  const words = spokenWords(job, plan).map(({ word, start, end }) =>
    isClean(job) ? { word, start: round(inTake(plan, start)), end: round(inTake(plan, end)) } : { word, start, end },
  );
  await writeWords(takeOf(job), words);
}

/** When a moment of the recording comes in clean/take.wav. */
function inTake(plan: Plan, time: number): number {
  let at = 0;
  for (const [start, end] of plan.kept) {
    if (time < start) return at;
    if (time <= end) return at + time - start;
    at += end - start;
  }
  return at;
}

const KINDS: Record<Cut["kind"], string> = {
  filler: "filler", repeat: "said twice", restart: "false start", sentence: "said again, so the last take stays", unclear: "a sound I can't make out",
};
export const quote = (cut: Cut): string => (cut.text ? `"${cut.text.length > 60 ? `${cut.text.slice(0, 59)}…` : cut.text}"` : "a sound");
const line = (cut: Cut) => `${cut.id}. ${cut.text ? `${quote(cut)} at` : "At"} ${formatDuration(cut.start)} (${KINDS[cut.kind]})`;

/** The transcript with everything that's cut struck through and numbered, and every shortened pause marked. */
export function markedTranscript(job: Job, plan: Plan): { text: string; entities: MessageEntity[] } {
  let text = "";
  const entities: MessageEntity[] = [];
  const add = (word: string) => {
    // Whisper splits "door-dash" into "door" and "-dash".
    if (text && !text.endsWith("\n") && !/^-\S/.test(word)) text += " ";
    text += word;
  };
  const pauses = plan.shorten_pauses ? [...plan.pauses] : [];
  const unclear = plan.cuts.filter((c) => c.kind === "unclear");
  for (let i = 0; i < plan.words.length; ) {
    const word = plan.words[i]!;
    while (unclear.length > 0 && unclear[0]!.start < word.start) add(`[${unclear.shift()!.id}]`);
    const cut = plan.cuts.find((c) => c.id === word.cut);
    let next = i + 1;
    while (cut && plan.words[next]?.cut === cut.id) next++;
    add(plan.words.slice(i, next).map((w) => w.word).join(" ").replace(/ -(?=\S)/g, "-"));
    if (cut) {
      const said = plan.words.slice(i, next).map((w) => w.word).join(" ").replace(/ -(?=\S)/g, "-");
      if (cut.cut) entities.push({ type: "strikethrough", offset: text.length - said.length, length: said.length });
      text += ` [${cut.id}]`;
    }
    const following = plan.words[next];
    while (pauses.length > 0 && (!following || pauses[0]!.at < following.start)) {
      pauses.shift();
      add("⏸");
    }
    i = next;
  }
  for (const { id } of unclear) add(`[${id}]`);
  return { text, entities };
}

/** As many lines as fit, so the message stays within Telegram's limit and can be edited. */
function lines(cuts: Cut[]): string[] {
  const all = cuts.map(line);
  let room = 1700;
  const fit = all.filter((text) => (room -= text.length + 1) > 0);
  return fit.length < all.length ? [...fit, `…and ${all.length - fit.length} more, marked above`] : all;
}

/** What was done to the recording, in words. */
export function describePlan(plan: Plan): string {
  const after = plan.kept.reduce((sum, [start, end]) => sum + end - start, 0);
  const on = plan.cuts.filter((c) => c.cut);
  const off = plan.cuts.filter((c) => !c.cut);
  const saved = plan.pauses.reduce((sum, p) => sum + p.seconds, 0) - 0.35 * plan.pauses.length;
  const many = plan.pauses.length > 1;
  const pauses =
    plan.pauses.length === 0
      ? "No pauses over half a second."
      : plan.shorten_pauses
        ? `⏸ ${plan.pauses.length} pause${many ? "s" : ""} over half a second ${many ? "are" : "is"} shortened, ${saved.toFixed(1)} s in total.`
        : "Long pauses are kept.";
  const parts = [
    plan.stale ? "✂️ You changed the cuts. Tap Hear it again to check them." : `✂️ ${formatDuration(plan.length)} became ${formatDuration(after)}. The background noise is gone and the loudness is even.`,
    on.length > 0 ? ["Cut, struck through above:", ...lines(on)].join("\n") : "Nothing that you said is cut.",
    off.length > 0 ? ["Not cut, unless you tap it:", ...lines(off)].join("\n") : "",
    pauses,
    on.length + off.length > 0 ? "Times are in your original recording, which is untouched." : "Your original recording is untouched.",
  ];
  return parts.filter(Boolean).join("\n\n");
}

/** Splits a long text with its marks into messages, at spaces. */
export function splitMarked(text: string, entities: MessageEntity[], limit = 4000): { text: string; entities: MessageEntity[] }[] {
  const parts: { text: string; entities: MessageEntity[] }[] = [];
  for (let at = 0; at < text.length; ) {
    let end = Math.min(text.length, at + limit);
    if (end < text.length) end = text.lastIndexOf(" ", end) > at ? text.lastIndexOf(" ", end) : end;
    const inside = entities.flatMap((e) => {
      const [from, to] = [Math.max(e.offset, at), Math.min(e.offset + e.length, end)];
      return from < to ? [{ ...e, offset: from - at, length: to - from } as MessageEntity] : [];
    });
    parts.push({ text: text.slice(at, end), entities: inside });
    at = end;
    while (text[at] === " ") at++;
  }
  return parts;
}

/** The recording before and after, small enough to play in the chat. Returns their paths. */
export async function listeningCopies(job: Job, signal: AbortSignal): Promise<{ before: string; after: string }> {
  const copies = { before: join(folder(job), "before.m4a"), after: join(folder(job), "after.m4a") };
  for (const [from, to] of [[job.voiceover_path, copies.before], [cleanTake(job), copies.after]] as const) {
    await runCommand("ffmpeg", ["-v", "error", "-y", "-i", from, "-vn", "-ac", "1", "-c:a", "aac", "-b:a", "160k", to], { signal });
  }
  return copies;
}
