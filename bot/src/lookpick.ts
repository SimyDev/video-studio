import { existsSync, readdirSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { channelOf, filmPath } from "./channels.ts";
import { PYTHON, REPO, runCommand } from "./command.ts";
import { type Job, type Look, type LooksState, looksOf, type Pitch, requestOf } from "./jobs.ts";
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

/** One frame of a storyboard: 1, 2 or 3. */
export const frameOf = (repo: string, job: Job, state: LooksState, letter: string, frame: number): string =>
  join(repo, filmPath(job), state.folder, `${letter.toLowerCase()}-${frame}-label.jpg`);

/** Every picture that goes to the owner. */
export const picturesOf = (repo: string, job: Job, state: LooksState): string[] =>
  state.looks.flatMap(({ letter, frames }) => (frames ? frames.map((_, i) => frameOf(repo, job, state, letter, i + 1)) : [stillOf(repo, job, state, letter, true)]));

export const PITCHES = 6;
/** How many different places an idea goes to. Fewer, and the film stays in one spot. More don't fit in one message. */
export const PLACES = { min: 8, max: 10 };
const PLACE_LENGTH = 40;

/** The ideas the AI wrote down in pitches.json. Throws with everything that's wrong. */
export async function readPitches(folder: string): Promise<Pitch[]> {
  const text = await readFile(join(folder, "pitches.json"), "utf8").catch(() => null);
  if (text === null) throw new Error("there is no pitches.json");
  let found: unknown;
  try {
    found = (JSON.parse(text) as { pitches?: unknown } | null)?.pitches;
  } catch (error) {
    throw new Error(`pitches.json can't be read: ${(error as Error).message}`);
  }
  if (!Array.isArray(found)) throw new Error('pitches.json needs a list called "pitches"');
  const bad: string[] = [];
  if (found.length !== PITCHES) bad.push(`there are ${found.length} pitches. Make it ${PITCHES}`);
  const line = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const pitches = found.map((raw: Record<string, unknown> | null, i): Pitch => {
    const name = line(raw?.name);
    const idea = line(raw?.idea);
    const places = (Array.isArray(raw?.places) ? raw.places : []).map(line);
    const of = name || `pitch ${i + 1}`;
    if (name.length < 2 || name.length > 28) bad.push(`${of}: its name needs 2 to 28 characters`);
    if (!idea || idea.includes("\n") || idea.length > 160) bad.push(`${of}: its idea has to be one line, of at most 160 characters`);
    if (places.length < PLACES.min || places.length > PLACES.max) bad.push(`${of}: it goes to ${places.length} places, and needs ${PLACES.min} to ${PLACES.max}`);
    if (new Set(places.map((place) => place.toLowerCase())).size < places.length) bad.push(`${of}: it has the same place twice`);
    for (const place of places) if (!place || place.includes("\n") || place.length > PLACE_LENGTH) bad.push(`${of}: "${place.slice(0, 60)}" has to be 1 to ${PLACE_LENGTH} characters`);
    return { letter: "ABCDEFGHIJKL"[i] ?? "?", name, idea, places };
  });
  if (new Set(pitches.map(({ name }) => name.toLowerCase())).size < pitches.length) bad.push("two pitches have the same name");
  if (bad.length > 0) throw new Error(bad.map((problem) => `- ${problem}`).join("\n"));
  return pitches;
}

/** The places of the film that's there or being made, if it was picked from a storyboard. A film in a saved style has none. */
export function routeOf(job: Job, repo = REPO): string[] | null {
  const state = looksOf(job);
  if (!state?.pick) return null;
  const isNext = state.version === job.current_version + 1;
  if (isNext ? !picksLook(job, repo) : job.style !== null || requestOf(job)?.kind === "redo") return null;
  return named(state.looks, state.pick.letters[0]!).places ?? null;
}

/** Draws the stills or storyboards with the house film's own tool, which also checks them. Throws with what's wrong. */
export async function drawLooks(repo: string, job: Job, house: string, folder: string, signal: AbortSignal): Promise<Look[]> {
  const path = join(repo, filmPath(job), folder);
  await runCommand(PYTHON, [join(repo, house, "looks.py"), path], { signal });
  const { looks } = JSON.parse(await readFile(join(path, "looks.json"), "utf8")) as { looks: Record<string, { name: string; idea: string; places?: string[]; frames?: string[] }> };
  return Object.keys(looks).filter((key) => key.length === 1).sort().map((key) => {
    const { name, idea, places, frames } = looks[key]!;
    return { letter: key.toUpperCase(), name: name.trim(), idea: idea.trim(), ...(places && frames ? { places, frames } : {}) };
  });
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
const FRESH = /^(?:(?:the |me )?(?:2|two|4|four|6|six|some|a few|completely|totally|all)\s+)*(?:new|other|different|more|another)\b(?! (?:number|word|name|title|headline|font|colou?r|background))|^(?:none|neither|nothing)\b|^(?:start over|try again|again)\b/i;

/**
 * What an answer to the ideas, the storyboards or the four stills means: "A", "b but darker", "A with C's lettering", "4 new ones, warmer". Null if it
 * names none of them and doesn't ask for others. "A" is also a word, so "a bit darker" isn't a choice.
 */
export function parseLookAnswer(text: string, letters: string[]): LookAnswer | null {
  const said = text.trim().replace(/[‘’]/g, "'");
  const start = said.slice(LEAD.exec(said)![0].length);
  if (FRESH.test(start)) return { letters: [], fresh: true, leads: true };
  const found: string[] = [];
  for (const match of said.matchAll(/(?<![\p{L}\d'-])([a-fA-F])(?='s\b|(?!['\p{L}\d-]))/gu)) {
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
    ...(first.places ? [`- **The places:** ${first.places.join(" → ")}`] : []),
    `- **${first.places ? "The storyboards" : "The four"} were:** ${short(looks)}. They're in \`${folder}/\``,
    ...(state.pitches && state.chosen ? [`- **Picked from these ideas:** ${state.pitches.map(({ letter, name }) => `${letter} ${name}`).join(", ")}. The owner chose ${state.chosen.letters.join(" and ")}${state.chosen.text ? `: "${quoted(state.chosen.text)}"` : ""}`] : []),
    ...(state.pitchesBefore ?? []).map((set) => `- **Ideas turned down before:** ${set.pitches.map(({ name }) => name).join(", ")}. ${set.text ? `The owner said: "${quoted(set.text)}"` : "No reason given"}`),
    ...before.map((set) => `- **Turned down before:** ${short(set.looks)} (\`${set.folder}/\`). ${set.text ? `The owner said: "${quoted(set.text)}"` : "No reason given"}`),
  ];
  await writeFile(path, `${notes.trimEnd()}\n\n${lines.join("\n")}\n`);
}

/** The name of the look that a film of its own kit is made in, or null. */
export async function ownLook(film: string): Promise<string | null> {
  const code = await readFile(join(film, "look.py"), "utf8").catch(() => "");
  return code.match(/^NAME\s*=\s*['"]([a-z]+(?:-[a-z]+)*)['"]/m)?.[1] ?? null;
}
