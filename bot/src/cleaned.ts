import { existsSync } from "node:fs";
import { readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { MessageEntity } from "grammy/types";
import { PYTHON, runCommand } from "./command.ts";
import { type Job, takeOf } from "./jobs.ts";
import { formatDuration } from "./report.ts";
import { plain, transcriptText, type Word, writeWords } from "./transcript.ts";

/** Something clean.py found, or the owner asked for (manual). All times are in seconds of the recording as it was sent. */
export interface Cut {
  id: number;
  kind: "filler" | "repeat" | "restart" | "sentence" | "unclear" | "stutter" | "manual";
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
  if (!existsSync(planPath(job))) return null;
  const plan = JSON.parse(await readFile(planPath(job), "utf8")) as Plan;
  plan.cuts.sort((a, b) => a.start - b.start);
  return plan;
}

export async function writePlan(job: Job, plan: Plan): Promise<void> {
  await writeFile(`${planPath(job)}.part`, JSON.stringify(plan, null, 1));
  await rename(`${planPath(job)}.part`, planPath(job));
}

/** Runs clean.py. `find` does everything, `render` makes the take again after a cut was changed. */
export async function clean(repo: string, signal: AbortSignal, ...args: string[]): Promise<void> {
  await runCommand(PYTHON, [join(repo, "bot/python/clean.py"), ...args], { signal });
}

/** One time that a phrase was said. */
export interface Take {
  start: number;
  end: number;
  text: string;
  words: Word[];
}

/** Listens again for a phrase, around a rough time or in the whole recording. */
export async function findTakes(repo: string, signal: AbortSignal, job: Job, phrase: string, about: number | null): Promise<Take[]> {
  let line = "[]";
  await runCommand(PYTHON, [join(repo, "bot/python/clean.py"), "takes", job.voiceover_path, phrase, ...(about === null ? [] : [String(about)])], {
    signal, onLine: (text) => (line = text),
  });
  return JSON.parse(line) as Take[];
}

/** Two times a phrase was said count as takes of each other if they're this close, in seconds. */
const RETAKE_WITHIN = 15;
const overlaps = (a: { start: number; end: number }, b: { start: number; end: number }) => a.start < b.end && b.start < a.end;

/** Puts the takes of a phrase in the plan: every take but the last is cut. One that's said again much later is only offered. */
export function addTakes(plan: Plan, takes: Take[]): { added: Cut[]; last: Take | null; gone: number } {
  const isGone = (take: Take) => plan.cuts.some((c) => c.cut && Math.min(c.end, take.end) - Math.max(c.start, take.start) > (take.end - take.start) / 2);
  const left = takes.filter((take) => !isGone(take));
  const added = left.slice(0, -1).flatMap((take, i) => {
    const cut = left[i + 1]!.start - take.end <= RETAKE_WITHIN;
    if (!cut && plan.cuts.some((c) => overlaps(c, take))) return []; // offered already
    return addCut(plan, { kind: "repeat", start: take.start, end: take.end, cut }, take.words, left[i + 1]!.start) ?? [];
  });
  // The transcript can have had the words of the last take at the time of an earlier one.
  const last = left.at(-1);
  if (added.length > 0 && last && !plan.words.some((word) => overlaps(word, last))) {
    plan.words = [...plan.words, ...last.words].sort((a, b) => a.start - b.start);
  }
  return { added, last: last ?? null, gone: takes.length - left.length };
}

/** A stumble that was found when listening again. */
export interface Stutter {
  kind: Cut["kind"];
  start: number;
  end: number;
  /** False: only offered. */
  cut: boolean;
  words: Word[];
  /** The word that comes after it, which stays. Null if it was only found by its sound. */
  next: Word | null;
}

/** Listens to what's left after the cuts, slowed down, for stutters that were missed. */
export async function findStutters(repo: string, signal: AbortSignal, job: Job): Promise<Stutter[]> {
  let line = "[]";
  await runCommand(PYTHON, [join(repo, "bot/python/clean.py"), "stutters", job.voiceover_path], { signal, onLine: (text) => (line = text) });
  return JSON.parse(line) as Stutter[];
}

/**
 * Puts stutters in the plan. What's in the list already stays as the owner left it. The transcript usually has only the
 * word itself ("we" for "w- we"), so that word moves to after the cut, and what was stuttered is added as cut.
 */
export function addStutters(plan: Plan, found: Stutter[]): Cut[] {
  return found.flatMap(({ kind, start, end, cut, words, next }) => {
    if (plan.cuts.some((c) => overlaps(c, { start, end }))) return [];
    const said = (word: { word: string }) => plain(word.word);
    const isFree = (word: Word & { cut?: number }) => word.cut === undefined;
    const touched = plan.words.filter((word) => isFree(word) && word.start < end - 0.02 && word.end > start + 0.02);
    // Words that the transcript has twice too. Only the first time goes.
    const doubled = new Set<Word>();
    touched.forEach((word) => {
      const after = plan.words[plan.words.indexOf(word) + Math.max(1, words.length)];
      const middle = (word.start + word.end) / 2;
      if (start <= middle && middle <= end && (words.length > 0 ? words.some((w) => said(w) === said(word)) : true) && after && isFree(after) && said(after) === said(word)) doubled.add(word);
      else if (FILLER.test(said(word)) && words.some((w) => said(w) === said(word))) doubled.add(word);
    });
    let at = end;
    for (const word of touched) {
      if (doubled.has(word)) continue;
      if (word.start < start && word.end <= end) word.end = Math.max(word.start + 0.05, start); // the word before it runs into it
      else if (word.start < start && !(next && said(word) === said(next))) {
        // It runs over the whole stutter. It stays, on the side where most of it is.
        if (start - word.start > word.end - end) word.end = start;
        else word.start = end;
      }
      else {
        word.start = at;
        word.end = Math.max(word.end, at + 0.08);
        at += 0.01;
      }
    }
    // `end` as the next time, so the word itself is never taken for another copy of the stutter.
    const added = addCut(plan, { kind, start, end, cut }, doubled.size > 0 ? [] : words, end);
    return added ? [added] : [];
  });
}

const FILLER = /^(u+[hm]+|uhm+|e+r+m*|e+h+|a+h+|h+m+|mhm)$/;

const letters = (words: Word[]) => words.map((word) => plain(word.word)).join("");

/** The uncut words in the plan that say the same as a take, if they're close to it but before the next take. Typed words have rough times. */
function typedWords(plan: Plan, heard: Word[], next: number): Word[] {
  const { start } = heard[0]!;
  const runs = plan.words.flatMap((first, i) => {
    if (Math.abs(first.start - start) > 1 || first.start >= next) return [];
    for (let end = i + 1; end <= Math.min(plan.words.length, i + heard.length + 2); end++) {
      const run = plan.words.slice(i, end);
      if (letters(run) === letters(heard)) return run.some((word) => isCut(plan, word)) ? [] : [run];
    }
    return [];
  });
  return runs.sort((a, b) => Math.abs(a[0]!.start - start) - Math.abs(b[0]!.start - start))[0] ?? [];
}

/**
 * Adds a cut. It takes the place of everything inside it, and stops at cuts that it only partly covers. Null if it's all cut already.
 * `heard` is what was said there, if that's known, and `next` is when it's said again.
 */
export function addCut(plan: Plan, { kind, start, end, cut }: Pick<Cut, "kind" | "start" | "end" | "cut">, heard: Word[] = [], next = Infinity): Cut | null {
  for (const other of plan.cuts.filter((c) => c.cut)) {
    if (other.start <= start && end <= other.end) return null;
    if (other.start <= start && start < other.end) start = other.end;
    else if (other.start < end && end <= other.end) end = other.start;
  }
  if (end - start < 0.05) return null;
  const replaced = plan.cuts.filter((c) => overlaps(c, { start, end }));
  const id = Math.max(0, ...plan.cuts.map((c) => c.id)) + 1;
  const isReplaced = (word: { cut?: number }) => replaced.some((c) => c.id === word.cut);
  const isInside = (word: Word & { cut?: number }) => {
    const middle = (word.start + word.end) / 2;
    return start <= middle && middle <= end && (word.cut === undefined || isReplaced(word));
  };
  heard = heard.filter((word) => isInside({ ...word, cut: undefined }));
  let inside = plan.words.filter(isInside);
  let typed: Word[] = [];
  // The transcript can have missed this take, or have heard something else there.
  if (heard.length > 0 && letters(inside) !== letters(heard)) {
    typed = typedWords(plan, heard, next);
    inside = heard;
  }
  const outside = plan.words.filter((word) => !isInside(word) && !typed.includes(word)).map(({ cut: old, ...word }) => {
    if (old !== undefined && !isReplaced({ cut: old })) return { ...word, cut: old };
    // Word times are rough, so one next to a take that was missed can run into it.
    if (heard.length > 0 && word.start < start && word.end > start) return { ...word, end: start };
    if (heard.length > 0 && word.start < end && word.end > end) return { ...word, start: end };
    return word;
  });
  const added: Cut = { id, kind, start, end, cut, text: transcriptText(inside) };
  plan.words = [...outside, ...inside.map(({ word, start: from, end: to }) => ({ word, start: from, end: to, cut: id }))].sort((a, b) => a.start - b.start);
  plan.cuts = [...plan.cuts.filter((c) => !replaced.includes(c)), added].sort((a, b) => a.start - b.start);
  plan.stale = true;
  return added;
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
  filler: "filler", repeat: "said twice", restart: "false start", sentence: "said again, so the last take stays", unclear: "a sound I can't make out", stutter: "sounds like a stutter", manual: "your own cut",
};
export const quote = (cut: Cut): string => (cut.text ? `"${cut.text.length > 60 ? `${cut.text.slice(0, 59)}…` : cut.text}"` : "a sound");
/** 0:47, or 0:47.5 if it isn't a whole second. */
export const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(seconds % 1 ? 1 : 0).padStart(seconds % 1 ? 4 : 2, "0")}`;
/** What a cut is called in the list, in the transcript and on its button: its place in time. Its id never changes, so older buttons keep working. */
export const numberOf = (plan: Plan, id: number): number => plan.cuts.findIndex((cut) => cut.id === id) + 1;
const line = (plan: Plan) => (cut: Cut) => {
  const when = cut.kind === "manual" ? `${clock(cut.start)}–${clock(cut.end)}` : formatDuration(cut.start);
  return `${numberOf(plan, cut.id)}. ${cut.text ? `${quote(cut)} at` : "At"} ${when} (${KINDS[cut.kind]})`;
};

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
  // A sound without words only gets its number.
  const unclear = plan.cuts.filter((c) => !plan.words.some((word) => word.cut === c.id));
  const numberOfCut = (cut: Cut) => numberOf(plan, cut.id);
  for (let i = 0; i < plan.words.length; ) {
    const word = plan.words[i]!;
    while (unclear.length > 0 && unclear[0]!.start < word.start) add(`[${numberOfCut(unclear.shift()!)}]`);
    const cut = plan.cuts.find((c) => c.id === word.cut);
    let next = i + 1;
    while (cut && plan.words[next]?.cut === cut.id) next++;
    add(plan.words.slice(i, next).map((w) => w.word).join(" ").replace(/ -(?=\S)/g, "-"));
    if (cut) {
      const said = plan.words.slice(i, next).map((w) => w.word).join(" ").replace(/ -(?=\S)/g, "-");
      if (cut.cut) entities.push({ type: "strikethrough", offset: text.length - said.length, length: said.length });
      text += ` [${numberOfCut(cut)}]`;
    }
    const following = plan.words[next];
    while (pauses.length > 0 && (!following || pauses[0]!.at < following.start)) {
      pauses.shift();
      add("⏸");
    }
    i = next;
  }
  for (const cut of unclear) add(`[${numberOfCut(cut)}]`);
  return { text, entities };
}

/** As many lines as fit, so the message stays within Telegram's limit and can be edited. */
function lines(plan: Plan, cuts: Cut[]): string[] {
  const all = cuts.map(line(plan));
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
    on.length > 0 ? ["Cut, struck through above:", ...lines(plan, on)].join("\n") : "Nothing that you said is cut.",
    off.length > 0 ? ["Not cut, unless you tap it:", ...lines(plan, off)].join("\n") : "",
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
