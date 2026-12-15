import { readFile } from "node:fs/promises";
import { parse, join } from "node:path";
import { formatDuration } from "./report.ts";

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

const EXCERPT_WORDS = 60;
const LINE_WORDS = 10;

/** The first words of the take, with the time each line starts. */
export function formatExcerpt(slug: string, words: Word[]): string {
  const lines: string[] = [];
  for (let i = 0; i < Math.min(words.length, EXCERPT_WORDS); i += LINE_WORDS) {
    const line = words.slice(i, Math.min(i + LINE_WORDS, EXCERPT_WORDS));
    lines.push(`${formatDuration(line[0]!.start)}  ${line.map((w) => w.word).join(" ").replaceAll(" -", "-")}`);
  }
  if (words.length > EXCERPT_WORDS) lines.push("…");
  const last = formatDuration(words.at(-1)?.end ?? null);
  return [`Transcript: ${slug}`, `${words.length} words, last one ends at ${last}`, "", ...lines].join("\n");
}
