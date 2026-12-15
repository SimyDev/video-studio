import { constants } from "node:fs";
import { copyFile, mkdir, rename, rm } from "node:fs/promises";
import { extname, join } from "node:path";

const AUDIO_EXTENSIONS = new Set([
  "wav", "flac", "m4a", "mp3", "aac", "aif", "aiff", "caf", "ogg", "opus", "wma", "amr", "3gp",
]);

/** Lowercase extension without the dot, or "" if it's missing or odd. */
export function safeExtension(name: string | undefined): string {
  const ext = extname(name ?? "").slice(1).toLowerCase();
  return /^[a-z0-9]{1,5}$/.test(ext) ? ext : "";
}

export function looksLikeAudio(file: { file_name?: string; mime_type?: string }): boolean {
  return (
    (file.mime_type?.startsWith("audio/") ?? false) ||
    AUDIO_EXTENSIONS.has(safeExtension(file.file_name))
  );
}

/** "DoorDash drivers!" -> "doordash-drivers" */
export function slugify(topic: string): string {
  return topic
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 50)
    .replace(/^-+|-+$/g, "");
}

/** "DoorDash drivers!" -> "2026-12-15_doordash-drivers" (date in the server's time zone). */
export function makeSlug(topic: string, date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `${day}_${slugify(topic) || "untitled"}`;
}

/** Creates the job's folder. If the slug is taken, adds -2, -3, ... */
export async function createJobDir(
  mediaDir: string,
  baseSlug: string,
  slugTaken: (slug: string) => boolean,
) {
  await mkdir(mediaDir, { recursive: true });
  for (let n = 1; ; n++) {
    const slug = n === 1 ? baseSlug : `${baseSlug}-${n}`;
    // An archived job keeps its slug after its folder is gone.
    if (slugTaken(slug)) continue;
    const dir = join(mediaDir, slug);
    try {
      await mkdir(dir);
      return { slug, dir };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
  }
}

/** Moves a file, including across filesystems. */
export async function moveFile(from: string, to: string): Promise<void> {
  try {
    await rename(from, to);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EXDEV") throw error;
    await copyFile(from, to, constants.COPYFILE_EXCL);
    await rm(from);
  }
}
