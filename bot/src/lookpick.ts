import { existsSync, readdirSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { channelOf, filmPath } from "./channels.ts";
import { PYTHON, REPO, runCommand } from "./command.ts";
import { type Job, type Look, type LooksState, looksOf, requestOf } from "./jobs.ts";
import { askedStyle } from "./styles.ts";

/** Whether the next version gets a new look, which the owner picks from four stills first. A change keeps its look, and a saved style has one. */
export function picksLook(job: Job, repo = REPO): boolean {
  if (job.kind !== "video" || job.approved || !channelOf(job).pick_look) return false;
  const request = requestOf(job);
  if (request?.kind === "change") return false;
  if (!request) return job.current_version === 0 && job.style === null;
  const { style, unknown } = askedStyle(repo, request.text);
  return style === null && unknown === null;
}

/** The looks of the version that's made next, once there are any. */
export function currentLooks(job: Job): LooksState | null {
  const state = looksOf(job);
  return state?.version === job.current_version + 1 ? state : null;
}

/** A folder for the next four, inside the film's folder: looks/v2-1, then looks/v2-2. Never one that's there already. */
export function nextFolder(repo: string, job: Job): string {
  const root = join(repo, filmPath(job), "looks");
  const there = existsSync(root) ? readdirSync(root) : [];
  for (let n = 1; ; n++) {
    const name = `v${job.current_version + 1}-${n}`;
    if (!there.includes(name)) return `looks/${name}`;
  }
}

export const stillOf = (repo: string, job: Job, state: LooksState, letter: string, labelled = false): string =>
  join(repo, filmPath(job), state.folder, `${letter.toLowerCase()}${labelled ? "-label.jpg" : ".png"}`);

/** Draws the four stills with the house film's own tool, which also checks them. Throws with what's wrong. */
export async function drawLooks(repo: string, job: Job, folder: string, signal: AbortSignal): Promise<Look[]> {
  const path = join(repo, filmPath(job), folder);
  await runCommand(PYTHON, [join(repo, channelOf(job).films, "_house/looks.py"), path], { signal });
  const { looks } = JSON.parse(await readFile(join(path, "looks.json"), "utf8")) as { looks: Record<string, { name: string; idea: string }> };
  return Object.keys(looks).filter((key) => key.length === 1).sort().map((key) => ({ letter: key.toUpperCase(), name: looks[key]!.name.trim(), idea: looks[key]!.idea.trim() }));
}

export interface LookAnswer {
  /** In the order they're named: the first one is the look, the others are mixed in. */
  letters: string[];
  /** Asks for four other ones. */
  fresh: boolean;
  /** It starts with the letter, so that's the one that's chosen. */
  leads: boolean;
}

const LEAD = /^(?:(?:ok|okay|yes|no|nah|actually|hm+|please|i(?:'d| would)? (?:like|want|love|pick|choose|prefer|go (?:with|for))|let'?s (?:go|do|use)(?: (?:with|for))?|go (?:with|for)|pick|choose|use|give me|make(?: me)?|show me|send(?: me)?|try|do|can (?:i|you) (?:get|have|make|see|show me)|option|look|letter)[\s,.!:]+)*/i;
const FRESH = /^(?:(?:the |me )?(?:4|four|some|a few|completely|totally|all)\s+)*(?:new|other|different|more|another)\b(?! (?:number|word|name|title|headline|font|colou?r|background))|^(?:none|neither|nothing)\b|^(?:start over|try again|again)\b/i;

/**
 * What an answer to the four stills means: "A", "b but darker", "A with C's lettering", "4 new ones, warmer". Null if it
 * names none of them and doesn't ask for others. "A" is also a word, so "a bit darker" isn't a choice.
 */
export function parseLookAnswer(text: string, letters: string[]): LookAnswer | null {
  const said = text.trim().replace(/[‘’]/g, "'");
  const start = said.slice(LEAD.exec(said)![0].length);
  if (FRESH.test(start)) return { letters: [], fresh: true, leads: true };
  const found: string[] = [];
  for (const match of said.matchAll(/(?<![\p{L}\d'-])([a-dA-D])(?='s\b|(?!['\p{L}\d-]))/gu)) {
    const [, letter] = match as unknown as [string, string];
    const before = said.slice(0, match.index);
    const after = said.slice(match.index + 1);
    const named = /(?:\b(?:look|option|letter|still|pick|choose|and|with|from|of|like|plus|than)|[+&/,])\s*$/i.test(before);
    const ends = /^(?:\s*$|'s\b|\s*[,.;:!?+&/)]|\s+(?:with|but|and|is|in|plus|please|looks?|though|only|as|from|because|for|it is|has)\b)/i.test(after);
    // A capital A in the middle of a sentence is always the letter. A small one, or the first word, can be "a bit darker".
    if (/(?:\b(?:not|no|instead of|rather than|except|hate)|don't (?:like|want|use))\s+$/i.test(before)) continue;
    const first = match.index === said.length - start.length || /[.!?]\s*$/.test(before);
    const article = letter === "a" ? !(ends && (named || before.length === 0 || /[\s,]$/.test(before))) : letter === "A" && first ? !ends : false;
    if (!article) found.push(letter.toUpperCase());
  }
  const known = [...new Set(found)].filter((letter) => letters.includes(letter));
  return known.length > 0 ? { letters: known, fresh: false, leads: new RegExp(`^${known[0]}(?!'s\\b|[\\p{L}\\d])`, "iu").test(start) } : null;
}

const named = (looks: Look[], letter: string) => looks.find((look) => look.letter === letter)!;
const short = (looks: Look[]) => looks.map(({ letter, name }) => `${letter} ${name}`).join(", ");
const quoted = (text: string) => text.replace(/\s+/g, " ").trim();

/** "A with C": for a message. */
export const pickTitle = ({ looks, pick }: LooksState): string =>
  pick!.letters.map((letter) => `${letter} (${named(looks, letter).name})`).join(" with ");

/** Writes the choice and the owner's reasons into the film's notes.md. Once for each version. */
export async function notePick(repo: string, job: Job, state: LooksState): Promise<void> {
  const path = join(repo, filmPath(job), "notes.md");
  const notes = await readFile(path, "utf8").catch(() => `# Notes: ${job.slug}\n`);
  const heading = `### Look picked for v${state.version}`;
  if (notes.includes(heading)) return;
  const { looks, pick, before, folder } = state;
  const first = named(looks, pick!.letters[0]!);
  const lines = [
    heading,
    `- **Picked:** ${pickTitle(state)}. ${first.idea}`,
    `- **The owner's words:** ${pick!.text ? `"${quoted(pick!.text)}"` : "none, only the letter"}`,
    `- **The four were:** ${short(looks)}. They're in \`${folder}/\``,
    ...before.map((set) => `- **Turned down before:** ${short(set.looks)} (\`${set.folder}/\`). ${set.text ? `The owner said: "${quoted(set.text)}"` : "No reason given"}`),
  ];
  await writeFile(path, `${notes.trimEnd()}\n\n${lines.join("\n")}\n`);
}

/** The name of the look that a film of its own kit is made in, or null. */
export async function ownLook(film: string): Promise<string | null> {
  const code = await readFile(join(film, "look.py"), "utf8").catch(() => "");
  return code.match(/^NAME\s*=\s*['"]([a-z]+(?:-[a-z]+)*)['"]/m)?.[1] ?? null;
}
