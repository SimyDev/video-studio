import { execFile } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { promisify } from "node:util";

const run = promisify(execFile);

async function git(repo: string, ...args: string[]): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      return (await run("git", args, { cwd: repo })).stdout.trim();
    } catch (error) {
      // A headless AI run may be committing at the same moment.
      const busy = String((error as { stderr?: string }).stderr).includes("index.lock");
      if (!busy || attempt === 10) throw error;
      await sleep(500);
    }
  }
}

/** Commits these paths and nothing else. Returns false if nothing in them changed. */
export async function commitPaths(repo: string, paths: string[], message: string): Promise<boolean> {
  if (!(await git(repo, "status", "--porcelain", "--", ...paths))) return false;
  await git(repo, "add", "--", ...paths);
  await git(repo, "commit", "--quiet", "-m", message, "--", ...paths);
  return true;
}

/**
 * Puts a path back to how it was in an earlier commit, files added since then
 * included. What was there is committed first, so nothing is lost.
 */
export async function putBack(repo: string, path: string, commit: string, why: string): Promise<void> {
  await commitPaths(repo, [path], `${why}: unfinished work, undone in the next commit`);
  await git(repo, "restore", `--source=${commit}`, "--staged", "--worktree", "--", path);
  await commitPaths(repo, [path], `${why}: back to the last finished version`);
}

/** The newest commit that touched a path. */
export const lastCommit = (repo: string, path: string): Promise<string> =>
  git(repo, "log", "-1", "--format=%h", "--", path);
