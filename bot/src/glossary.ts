import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { plain, type Word } from "./transcript.ts";

/** One name per line, newest last. Inside the repo. */
export const GLOSSARY = "memory/glossary.md";

export async function readGlossary(repo: string): Promise<string[]> {
  try {
    const text = await readFile(join(repo, GLOSSARY), "utf8");
    return text.split("\n").map((line) => line.trim()).filter(Boolean);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

/** Adds names and returns the ones that weren't there yet. A new spelling replaces the old one. */
export async function addToGlossary(repo: string, names: string[]): Promise<string[]> {
  let lines = await readGlossary(repo);
  const saved: string[] = [];
  for (const name of names) {
    if (lines.includes(name)) continue;
    lines = [...lines.filter((line) => plain(line) !== plain(name)), name];
    saved.push(name);
  }
  if (saved.length > 0) await writeFile(join(repo, GLOSSARY), `${lines.join("\n")}\n`);
  return saved;
}

// Whisper reads about 220 tokens of hint and drops the rest.
const HINT_LENGTH = 700;

/**
 * Names for Whisper to listen for: the caption, then the glossary from newest to oldest.
 * Whisper copies the hint's capitals, so names in the caption get the glossary's spelling.
 */
export function nameHint(caption: string, glossary: string[]): string {
  const spelling = new Map(glossary.map((name) => [plain(name), name]));
  const topic = caption.split(/\s+/).filter(Boolean).map((word) => spelling.get(plain(word)) ?? word);
  let hint = topic.join(" ");
  for (const name of glossary.toReversed()) {
    if (topic.includes(name)) continue;
    const longer = hint ? `${hint}, ${name}` : name;
    if (longer.length > HINT_LENGTH) break;
    hint = longer;
  }
  return hint.slice(0, HINT_LENGTH);
}

const NOT_NAMES = new Set(
  ("i im ill ive id ok monday tuesday wednesday thursday friday saturday sunday january february march april " +
    "may june july august september october november december").split(" "),
);

/** The names among the corrected words: "DeepRed", "GPT-6", "Taco Bell". Ordinary rewording isn't included. */
export function findNames(words: Word[], changed: boolean[]): string[] {
  const bare = words.map(({ word }) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").replace(/['’]s$/u, ""));
  const isName = words.map((_, i) => {
    const word = bare[i]!;
    if (NOT_NAMES.has(plain(word))) return false;
    // A capital inside the word, or capitals only: a name wherever it stands.
    if (/\p{Ll}\p{Lu}/u.test(word) || /^(?=.*\p{Lu})[\p{Lu}\p{N}-]{2,}$/u.test(word)) return true;
    // A plain capital means nothing on the first word of a sentence.
    const startsSentence = i === 0 || /[.!?…:]["'”’)]*$/u.test(words[i - 1]!.word);
    return /^\p{Lu}/u.test(word) && !startsSentence;
  });
  const names: string[] = [];
  for (let i = 0; i < words.length; i++) {
    if (!isName[i]) continue;
    let end = i;
    while (isName[end + 1] && /[\p{L}\p{N}]$/u.test(words[end]!.word)) end++;
    if (changed.slice(i, end + 1).includes(true)) names.push(bare.slice(i, end + 1).join(" "));
    i = end;
  }
  return [...new Set(names)];
}
