import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { CommandError, PYTHON, runCommand } from "./command.ts";

/** Nothing is wrong with the job, but the NAS can't be used now. It's tried again later. */
export class NasError extends Error {}

const FETCH_LIMIT_MS = 5 * 60_000;

/** Runs archive.py, which refuses to work with anything but the real share. */
export async function runArchive(repo: string, types: string[], nasPath: string, args: string[], signal: AbortSignal): Promise<void> {
  try {
    await runCommand(PYTHON, [join(repo, "bot/python/archive.py"), types.join(","), nasPath, ...args], { signal });
  } catch (error) {
    if (error instanceof CommandError && error.code === 75) throw new NasError(error.message);
    throw error;
  }
}

/** Copies files back from an archived video's folder. A name that ends with a slash is a whole folder. */
export async function fetchFiles(repo: string, types: string[], folder: string, files: Record<string, string>): Promise<void> {
  for (const path of Object.values(files)) await mkdir(dirname(path), { recursive: true });
  const abort = new AbortController();
  let timer: NodeJS.Timeout | undefined;
  // A dead share can block a process so hard that it can't even be stopped, so this doesn't wait for it.
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      abort.abort();
      reject(new NasError("the NAS didn't answer within 5 minutes"));
    }, FETCH_LIMIT_MS);
  });
  // The share is two folders up: <share>/2026-12/<slug>
  const share = dirname(dirname(folder));
  const copy = runArchive(repo, types, share, [folder.slice(share.length + 1), "--fetch", ...Object.entries(files).map(([name, path]) => `${name}=${path}`)], abort.signal);
  copy.catch(() => {});
  try {
    await Promise.race([copy, limit]);
  } finally {
    clearTimeout(timer);
  }
}
