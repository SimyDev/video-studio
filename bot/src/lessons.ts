import { createHash } from "node:crypto";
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
export async function addPreference(repo: string, { section, rule }: Pick<Suggestion, "section" | "rule">, file = PREFERENCES): Promise<void> {
  const path = join(repo, file);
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

export interface Rule {
  /** Stays the same while the rule's text does. Short enough for a button. */
  id: string;
  section: string;
  text: string;
}

/** Every rule with the lines it takes up. Rules can run over several lines. */
function findRules(lines: string[]): (Rule & { from: number; to: number })[] {
  const rules: (Rule & { from: number; to: number })[] = [];
  let section = "";
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]!.startsWith("## ")) section = lines[i]!.slice(3).trim();
    if (!section || !lines[i]!.startsWith("- ")) continue;
    let to = i + 1;
    while (/^\s+\S/.test(lines[to] ?? "")) to++;
    const text = lines.slice(i, to).join(" ").slice(2).replace(/\s+/g, " ").trim();
    const id = createHash("sha256").update(`${section}\n${text}`).digest("hex").slice(0, 16);
    rules.push({ id, section, text, from: i, to });
  }
  return rules;
}

export async function readRules(repo: string, file = PREFERENCES): Promise<Rule[]> {
  return findRules((await readFile(join(repo, file), "utf8")).split("\n"));
}

/** The rules of several files. Each knows which one it's in. A file that isn't there has none. */
export const readRulesOf = async (repo: string, files: string[]): Promise<(Rule & { file: string })[]> =>
  (await Promise.all(files.map(async (file) => (await readRules(repo, file).catch(() => [])).map((rule) => ({ ...rule, file }))))).flat();

/** Removes a rule, and its heading if nothing is left under it. Returns the rule, or undefined if it's already gone. */
export async function removeRule(repo: string, id: string, file = PREFERENCES): Promise<Rule | undefined> {
  const path = join(repo, file);
  const lines = (await readFile(path, "utf8")).trimEnd().split("\n");
  const rule = findRules(lines).find((r) => r.id === id);
  if (!rule) return undefined;
  lines.splice(rule.from, rule.to - rule.from);
  const heading = lines.lastIndexOf(`## ${rule.section}`, rule.from);
  let next = heading + 1;
  while (next < lines.length && !lines[next]!.trim()) next++;
  if (heading >= 0 && (next === lines.length || lines[next]!.startsWith("#"))) lines.splice(heading, next - heading);
  await writeFile(path, `${lines.join("\n").trimEnd()}\n`);
  return rule;
}
