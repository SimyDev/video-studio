import { readFile, rename, writeFile } from "node:fs/promises";
import { parse, join } from "node:path";

export interface Word {
  word: string;
  start: number;
  end: number;
}

/** Where align.py saves the word times for a recording. */
export function wordsPath(recording: string): string {
  const { dir, name } = parse(recording);
  return join(dir, `${name}.words.json`);
}

export async function readWords(recording: string): Promise<Word[]> {
  return JSON.parse(await readFile(wordsPath(recording), "utf8")) as Word[];
}

export async function writeWords(recording: string, words: Word[]): Promise<void> {
  const path = wordsPath(recording);
  await writeFile(`${path}.part`, JSON.stringify(words, null, 1));
  await rename(`${path}.part`, path);
}

/** The take as plain text. Whisper splits "door-dash" into "door" and "-dash". */
export function transcriptText(words: Word[]): string {
  return words.map((w) => w.word).join(" ").replace(/ -(?=\S)/g, "-");
}

/** Lowercase letters and digits only, for comparing words. */
export const plain = (word: string): string => word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const trimPunctuation = (word: string) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

export interface Correction {
  words: Word[];
  /** Which of the new words differ from what was there, ignoring punctuation around them. */
  changed: boolean[];
  /** The share of words that stayed the same, 0 to 1. Low means it's some other text. */
  kept: number;
}

/** Puts corrected text on a recording's word times. Unchanged words keep their times exactly. */
export function correctWords(old: Word[], text: string): Correction {
  const tokens = text.split(/\s+/).filter((t) => plain(t));
  const pairs = matchingPairs(old.map((w) => plain(w.word)), tokens.map(plain));
  const words: Word[] = [];
  const changed: boolean[] = [];
  let i = 0;
  let j = 0;
  for (const [oi, nj] of [...pairs, [old.length, tokens.length] as const]) {
    const added = tokens.slice(j, nj);
    if (added.length > 0) {
      words.push(...spread(added, ...gap(old, i, oi)));
      changed.push(...added.map(() => true));
    }
    if (oi < old.length) {
      const before = old[oi]!;
      words.push({ ...before, word: tokens[nj]! });
      changed.push(trimPunctuation(before.word) !== trimPunctuation(tokens[nj]!));
    }
    i = oi + 1;
    j = nj + 1;
  }
  return { words, changed, kept: pairs.length / Math.max(1, old.length, tokens.length) };
}

/** When the replaced words i to j were said. If nothing was replaced, the pause between their neighbours. */
function gap(old: Word[], i: number, j: number): [number, number] {
  if (j > i) return [old[i]!.start, old[j - 1]!.end];
  const start = old[i - 1]?.end ?? 0;
  return [start, old[j]?.start ?? start];
}

/** Shares a stretch of time between words, longer words getting more. */
function spread(tokens: string[], start: number, end: number): Word[] {
  const length = Math.max(end - start, 0.05 * tokens.length);
  const total = tokens.reduce((sum, t) => sum + plain(t).length, 0);
  const round = (n: number) => Math.round(n * 1000) / 1000;
  let at = start;
  return tokens.map((word) => {
    const from = at;
    at += (length * plain(word).length) / total;
    return { word, start: round(from), end: round(at) };
  });
}

/** The longest run of words two texts share in the same order, as pairs of positions. */
function matchingPairs(a: string[], b: string[]): (readonly [number, number])[] {
  const best = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      best[i]![j] = a[i] === b[j] ? best[i + 1]![j + 1]! + 1 : Math.max(best[i + 1]![j]!, best[i]![j + 1]!);
    }
  }
  const pairs: [number, number][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) pairs.push([i++, j++]);
    else if (best[i + 1]![j]! >= best[i]![j + 1]!) i++;
    else j++;
  }
  return pairs;
}
