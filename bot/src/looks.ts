import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PYTHON, runCommand } from "./command.ts";
import { commitPaths, lastCommit } from "./git.ts";

/** The kit's looks. The brand (Mitch, captions, hook, outro) is the same in all of them. */
export const LOOKS = ["clay", "graphite", "blueprint", "print", "riviera", "voxel", "woodshop", "deco"];
export const HOUSE = "videos/_house";

const LOOK = /(?:[\s,;.(]*\blook\s*:\s*["'“”]?|(?:(?<=^)|[\s,;.(]+)#look-)([\p{L}\d_-]+)["'“”]?\)?/giu;

export interface Asked {
  /** The text without "look: …" and "#look-…". */
  text: string;
  /** The look it names, if it's one there is. The last one counts. */
  look: string | null;
  /** What it names, if there's no such look. */
  unknown: string | null;
}

/** "doordash dispatch, look: Blueprint" or "doordash dispatch #look-blueprint" -> doordash dispatch, blueprint */
export function askedLook(text: string): Asked {
  const name = [...text.matchAll(LOOK)].at(-1)?.[1]!.toLowerCase() ?? null;
  const known = name !== null && LOOKS.includes(name);
  return { text: text.replace(LOOK, "").replace(/^[\s,;.]+|[\s,;]+$/g, ""), look: known ? name : null, unknown: known ? null : name };
}

/** The look a film is made in, or null if there's no film. More than one is joined with a plus. */
export async function filmLook(film: string): Promise<string | null> {
  const code = await readFile(join(film, "film.py"), "utf8").catch(() => "");
  const names = code.match(/^STYLES\s*=\s*\[(.*?)\]/m)?.[1]!.match(/[a-z]+(-[a-z]+)*/g);
  return names?.join("+") ?? null;
}

/** The default is whatever the default house film is made in, so changing that film changes it everywhere. */
export const defaultLook = async (repo: string): Promise<string> => (await filmLook(join(repo, HOUSE))) ?? "clay";

/** The house film to start from, inside the repo. Makes it the first time a look is used. */
export async function houseFilm(repo: string, look: string | null, signal: AbortSignal): Promise<string> {
  if (look === null || !LOOKS.includes(look) || look === (await defaultLook(repo))) return HOUSE;
  const path = `${HOUSE}-${look}`;
  if (!existsSync(join(repo, path, "film.py"))) {
    await runCommand(PYTHON, [join(repo, "bot/python/house_film.py"), look], { signal });
  }
  if (!(await lastCommit(repo, path))) await commitPaths(repo, [path], `House film for the ${look} look, made from ${HOUSE}`);
  return path;
}

/** Puts the look in the video's line in videos/index.md, right after its folder. Null if it has no line. */
export function recordLook(index: string, slug: string, look: string): string | null {
  const lines = index.split("\n");
  const at = lines.findIndex((line) => line.startsWith("- ") && line.split(" · ")[1]?.replace(/[`*]/g, "").trim() === slug);
  if (at < 0) return null;
  const parts = lines[at]!.split(" · ");
  const hasLook = parts[2]?.trim() === look || parts[2]?.trim().split("+").every((name) => LOOKS.includes(name));
  parts.splice(2, hasLook ? 1 : 0, look);
  lines[at] = parts.join(" · ");
  return lines.join("\n");
}
