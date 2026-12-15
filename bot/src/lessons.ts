import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { plain } from "./transcript.ts";

/** The owner's confirmed rules, inside the repo. Every build reads them. */
export const PREFERENCES = "memory/preferences.md";

export interface Suggestion {
  /** The heading it belongs under in preferences.md. */
  section: string;
  rule: string;
  /** The feedback it comes from. */
  why: string;
}

const MOST = 3;
const oneLine = (value: unknown, length: number) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").replace(/^[-#*\s]+/, "").trim().slice(0, length) : "";

/** Reads the AI's answer. Throws if it isn't the JSON it was asked for. */
export function parseLessons(answer: string, known: string[]): Suggestion[] {
  const json = /\{[^]*\}/.exec(answer)?.[0];
  const { lessons } = JSON.parse(json ?? "") as { lessons?: unknown };
  if (!Array.isArray(lessons)) throw new Error("the AI's answer has no list of lessons");
  const seen = new Set(known.map(plain));
  const good: Suggestion[] = [];
  for (const item of lessons) {
    const lesson = { section: oneLine(item?.section, 40), rule: oneLine(item?.rule, 250), why: oneLine(item?.why, 250) };
    if (!lesson.section || !lesson.rule || seen.has(plain(lesson.rule))) continue;
    seen.add(plain(lesson.rule));
    good.push(lesson);
  }
  return good.slice(0, MOST);
}

/** Adds a confirmed rule under its heading, or under a new one at the end. */
export async function addPreference(repo: string, { section, rule }: Pick<Suggestion, "section" | "rule">): Promise<void> {
  const path = join(repo, PREFERENCES);
  const lines = (await readFile(path, "utf8")).trimEnd().split("\n");
  if (lines.includes(`- ${rule}`)) return;
  const start = lines.findIndex((line) => line.startsWith("## ") && plain(line) === plain(section));
  if (start < 0) {
    lines.push("", `## ${section}`, `- ${rule}`);
  } else {
    let end = start + 1;
    while (end < lines.length && !lines[end]!.startsWith("#")) end++;
    while (!lines[end - 1]!.trim()) end--;
    lines.splice(end, 0, `- ${rule}`);
  }
  await writeFile(path, `${lines.join("\n")}\n`);
}
