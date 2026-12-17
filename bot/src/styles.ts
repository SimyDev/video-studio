import { existsSync, readdirSync, readFileSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { channel, channelNames, channelOf, filmPath } from "./channels.ts";
import { runCommand } from "./command.ts";
import { commitPaths } from "./git.ts";
import type { Job, Version } from "./jobs.ts";
import { LOOKS } from "./looks.ts";

/** Where saved styles are, inside the repo. Each folder is one, and there's no other list of them. */
export const STYLES = "styles";
export const MAX_NAME = 40;

/** Where a style came from. Saved as source.json. */
export interface Source {
  video: string;
  version: number;
  commit: string;
  date: string;
  channel: string;
  builder: string | null;
  model: string | null;
  effort: string | null;
}

export interface Style {
  name: string;
  /** One line: what it looks like. */
  about: string;
  bestUse: string;
  /** True if every video picks its own colors. */
  openColors: boolean;
  /** The palette it was saved with, as it's written in STYLE.md. */
  guide: string;
  source: Source;
  /** Null if there's no picture. */
  preview: string | null;
}

/** What the AI writes about a style. */
export interface StyleText {
  about: string;
  best_use: string;
  colors: string[];
  fonts: string[];
  layout: string[];
  animation: string[];
  reuse: { file: string; what: string }[];
  change: string[];
}

/** What's wrong with a name for a new style, or null. */
export function nameProblem(name: string): string | null {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) return "A style's name can only have lowercase letters, numbers and dashes, like pixel-arcade.";
  if (name.length > MAX_NAME) return `A style's name can have at most ${MAX_NAME} characters.`;
  if (isBuiltIn(name)) return `"${name}" already means something else here. Pick another name.`;
  return null;
}

/** The kit's looks and the channels' own styles are there without being saved. */
const isBuiltIn = (name: string) => name === "none" || LOOKS.includes(name) || channelNames().some((one) => channel(one).style === name);

const line = (guide: string, label: string) => guide.match(new RegExp(`^- \\*\\*${label}:\\*\\*[ \\t]*(.+)$`, "m"))?.[1]!.trim() ?? "";

/** Reads the folders every time, so a style that's added by hand counts too. */
export function readStyle(repo: string, name: string): Style | null {
  const folder = join(repo, STYLES, name);
  try {
    const guide = readFileSync(join(folder, "STYLE.md"), "utf8");
    const source = JSON.parse(readFileSync(join(folder, "source.json"), "utf8")) as Source;
    if (!existsSync(join(folder, "files", "film.py"))) return null;
    const preview = join(folder, "preview.png");
    return {
      name, guide, source,
      about: guide.split("\n").find((text) => text.trim() && !text.startsWith("#"))?.trim() ?? "",
      bestUse: line(guide, "Best use"),
      openColors: /^open\b/i.test(line(guide, "Colors")),
      preview: existsSync(preview) ? preview : null,
    };
  } catch {
    return null;
  }
}

export function listStyles(repo: string): Style[] {
  const folder = join(repo, STYLES);
  if (!existsSync(folder)) return [];
  return readdirSync(folder).filter((name) => !name.startsWith(".")).sort().flatMap((name) => readStyle(repo, name) ?? []);
}

export interface AskedStyle {
  /** The text without "style: …" and "#style-…". */
  text: string;
  /** The saved style it names. The last one counts. */
  style: Style | null;
  /** What it names, if there's no such style. */
  unknown: string | null;
}

const NAMED = /(?:[\s,;.(]*\b(?:saved\s+)?style\s*:\s*["'“”]?|(?:(?<=^)|[\s,;.(]+)#style-)([\p{L}\d_-]+)["'“”]?\)?/giu;

/** "Bears playoff odds, style: pixel-arcade, in navy" -> Bears playoff odds, in navy + the style pixel-arcade */
export function askedStyle(repo: string, text: string): AskedStyle {
  const name = [...text.matchAll(NAMED)].at(-1)?.[1]!.toLowerCase() ?? null;
  const rest = text.replace(NAMED, "").replace(/^[\s,;.]+|[\s,;]+$/g, "");
  if (name === null || isBuiltIn(name)) return { text: name === null ? text : rest, style: null, unknown: null };
  const style = readStyle(repo, name);
  return { text: rest, style, unknown: style ? null : name };
}

/**
 * A line like "**Style:** pixel-arcade, in navy" in a script file. Only counts if it's exactly a saved one: a script can
 * say anything there. `more` is what comes after the name.
 */
export function styleInScript(repo: string, script: string): { style: Style; more: string } | null {
  for (const [, name, more] of script.matchAll(/^[\s*_-]*(?:saved\s+)?style[\s*_]*:[\s*_`"]*([a-z0-9-]+)[*_`".]*[ \t]*(?:[,(][ \t]*(.*?)\)?)?[ \t]*$/gim)) {
    const style = readStyle(repo, name!.toLowerCase());
    if (style) return { style, more: more?.trim() ?? "" };
  }
  return null;
}

// ---- Saving one.

/** What belongs to the video and not to its look. Mitch's own pictures are made by the house film. */
const LEAVE_OUT = /^(data|looks|voice|out|review|__pycache__|README\.md|notes\.md|post\.md|mascot\.py|film\.gen\.hpp|.*\.so)$/;

/** The film's code as it was in a commit. Work that's going on in the folder isn't in it. */
async function copyFiles(repo: string, film: string, commit: string, to: string, signal: AbortSignal): Promise<void> {
  const temp = await mkdtemp(join(tmpdir(), "style-"));
  try {
    const tar = join(temp, "film.tar");
    await runCommand("git", ["-C", repo, "archive", "--format=tar", "-o", tar, `${commit}:${film}`], { signal });
    const all = join(temp, "film");
    await mkdir(all);
    await runCommand("tar", ["-xf", tar, "-C", all], { signal });
    await mkdir(to, { recursive: true });
    const copy = async (from: string, into: string, top: boolean): Promise<void> => {
      for (const entry of await readdir(from, { withFileTypes: true })) {
        if (top && LEAVE_OUT.test(entry.name)) continue;
        const [source, target] = [join(from, entry.name), join(into, entry.name)];
        // Nothing else: a link could point at a file outside the film.
        if (entry.isFile()) await copyFile(source, target);
        else if (entry.isDirectory()) {
          await mkdir(target);
          await copy(source, target, false);
        }
      }
    };
    await copy(all, to, true);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
  if (!existsSync(join(to, "film.py"))) throw new Error("there's no film.py in that version");
}

const SAMPLES = 12;
/** The frame with the most in it, out of a few. An empty or plain one makes a smaller picture. */
export async function previewFrame(video: string, seconds: number, to: string, signal: AbortSignal): Promise<void> {
  const temp = await mkdtemp(join(tmpdir(), "style-frame-"));
  try {
    let best = { size: 0, path: "" };
    for (let i = 0; i < SAMPLES; i++) {
      const path = join(temp, `${i}.png`);
      const at = seconds * (0.08 + (0.84 * i) / (SAMPLES - 1));
      await runCommand("ffmpeg", ["-v", "error", "-y", "-ss", at.toFixed(2), "-i", video, "-frames:v", "1", "-vf", "scale=540:-2", path], { signal });
      const size = (await stat(path).catch(() => null))?.size ?? 0;
      if (size > best.size) best = { size, path };
    }
    if (!best.path) throw new Error("no frame could be read from the video");
    await copyFile(best.path, to);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

/** The colors that the film's own files name, or else the channel's own. */
export function palette(code: string, of: string): string[] {
  const named = (text: string) => text.split("\n").flatMap((row) => {
    // DARK, SHADE = '#100C14', '#261A27', or else accent='#EF3340' and 'accent': '#EF3340'
    const [, names, values] = row.match(/^(\w+(?:\s*,\s*\w+)+)\s*=\s*(.+)$/) ?? [];
    const pairs = names
      ? names.split(/\s*,\s*/).map((name, i) => [name, values!.split(/\s*,\s*/)[i]?.match(/^['"](#[0-9a-f]{6})['"]$/i)?.[1]] as const)
      : [...row.matchAll(/(\w+)['"]?\s*[=:]\s*['"](#[0-9a-f]{6})['"]/gi)].map(([, name, hex]) => [name, hex] as const);
    return pairs.flatMap(([name, hex]) => (hex ? `${name} ${hex.toUpperCase()}` : []));
  });
  const own = [...new Set(named(code))].slice(0, 24);
  if (own.length > 0) return own;
  const { colors } = channel(of) as { colors?: Record<string, string> };
  return Object.entries(colors ?? {}).map(([name, hex]) => `${name} ${hex}`);
}

const MAX_FILE = 30_000;
const MAX_ALL = 90_000;

/** What the AI reads to describe a style: the film's own files, so not the ones that are the same in every film. */
async function material(repo: string, job: Job, files: string): Promise<{ text: string; own: string[] }> {
  const house = join(repo, channelOf(job).films, existsSync(join(files, "world.js")) ? "_house-hyper" : "_house");
  const own: string[] = [];
  for (const entry of await readdir(files, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const [ours, theirs] = [await readFile(join(files, entry.name)), await readFile(join(house, entry.name)).catch(() => null)];
    if (entry.name === "film.py" || !theirs?.equals(ours)) own.push(entry.name);
  }
  // The film itself first, then what's new in it.
  own.sort((a, b) => Number(b === "film.py") - Number(a === "film.py") || a.localeCompare(b));
  let room = MAX_ALL;
  const parts: string[] = [];
  for (const name of [...own, ...(own.includes("fonts.py") || !existsSync(join(files, "fonts.py")) ? [] : ["fonts.py"])]) {
    const text = (await readFile(join(files, name), "utf8")).slice(0, Math.min(MAX_FILE, room));
    if (!text) break;
    room -= text.length;
    parts.push(`<file name="${name}">\n${text}\n</file>`);
  }
  return { text: parts.join("\n\n"), own };
}

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
const bullets = (items: string[], otherwise: string) => (items.length > 0 ? items.map((item) => `- ${oneLine(item)}`).join("\n") : `- ${otherwise}`);

/** STYLE.md. Without the AI's part it says what's still missing. */
export function styleGuide(name: string, source: Source, colors: string[], own: string[], text: StyleText | null): string {
  const missing = "Not described. Look at `preview.png` and the code in `files/`.";
  const known = (text?.reuse ?? []).filter(({ file }) => own.includes(file));
  const rest = own.filter((file) => !known.some((one) => one.file === file));
  return `# ${name}

${text ? oneLine(text.about) : `The look of ${source.video} v${source.version}.`}

- **Best use:** ${text ? oneLine(text.best_use) : "not described"}
- **Channel:** ${source.channel}
- **Colors:** fixed

## Colors
${colors.length > 0 ? `The video it came from has: ${colors.join(", ")}.\n\n` : ""}${bullets(text?.colors ?? [], missing)}

## Fonts
${bullets(text?.fonts ?? [], missing)}

## Layout
${bullets(text?.layout ?? [], missing)}

## Animation and transitions
${bullets(text?.animation ?? [], missing)}

## Reuse these files
${bullets([...known.map(({ file, what }) => `\`${file}\`: ${what}`), ...rest.map((file) => `\`${file}\``), "The rest comes from the house film, and stays as it is."], missing)}

## Change per video
- The words, the title, the numbers and the timing in \`film.py\`, and every text or name of the old video in the other files. Nothing of that may stay.
- \`voice/\`${channel(source.channel).stats ? " and `data/stats.json` are" : " is"} the new video's own.
${(text?.change ?? []).map((item) => `- ${oneLine(item)}\n`).join("")}`;
}

export interface Saving {
  name: string;
  job: Job;
  version: Version;
  /** The video to take a picture from, if there still is one. */
  video: { path: string; seconds: number } | null;
  describe(material: string): Promise<StyleText>;
  /** Told about a problem that doesn't stop it. */
  warn(error: unknown): void;
}

/** Saves the look of a finished version. It's complete or it isn't there: the old one with this name stays until then. */
export async function saveStyle(repo: string, { name, job, version, video, describe, warn }: Saving, signal: AbortSignal): Promise<Style> {
  const problem = nameProblem(name);
  if (problem) throw new Error(problem);
  const folder = join(repo, STYLES, name);
  const making = join(repo, STYLES, `.${name}.new`);
  await rm(making, { recursive: true, force: true });
  try {
    const files = join(making, "files");
    await mkdir(making, { recursive: true });
    await copyFiles(repo, filmPath(job), version.git_commit!, files, signal);
    if (video) await previewFrame(video.path, video.seconds, join(making, "preview.png"), signal).catch(warn);
    const source: Source = {
      video: job.slug, version: version.version, commit: version.git_commit!, date: version.created_at.slice(0, 10), channel: job.channel,
      builder: version.builder, model: version.model, effort: version.effort,
    };
    await writeFile(join(making, "source.json"), `${JSON.stringify(source, null, 2)}\n`);
    const { text, own } = await material(repo, job, files);
    const words = await describe(text).catch((error) => (warn(error), null));
    await writeFile(join(making, "STYLE.md"), styleGuide(name, source, palette(text, job.channel), own, words));
    signal.throwIfAborted();
    await rm(folder, { recursive: true, force: true });
    await rename(making, folder);
  } finally {
    await rm(making, { recursive: true, force: true });
  }
  await commitPaths(repo, [`${STYLES}/${name}`], `Style ${name}: the look of ${job.slug} v${version.version}`);
  return readStyle(repo, name)!;
}

/** It stays in git's history. */
export async function deleteStyle(repo: string, name: string): Promise<void> {
  if (nameProblem(name)) throw new Error("that isn't the name of a style");
  await rm(join(repo, STYLES, name), { recursive: true, force: true });
  await commitPaths(repo, [`${STYLES}/${name}`], `Style ${name}: deleted`);
}

/** Whether every video picks its own colors, or they stay as they are. */
export async function setOpenColors(repo: string, name: string, open: boolean): Promise<Style | null> {
  const style = readStyle(repo, name);
  if (!style) return null;
  const path = `${STYLES}/${name}/STYLE.md`;
  await writeFile(join(repo, path), style.guide.replace(/^(- \*\*Colors:\*\*).*$/m, `$1 ${open ? "open" : "fixed"}`));
  await commitPaths(repo, [path], `Style ${name}: ${open ? "every video picks its own colors" : "the colors stay as they are"}`);
  return readStyle(repo, name);
}
