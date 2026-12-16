import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PYTHON, runCommand } from "./command.ts";
import type { JobStore } from "./jobs.ts";

const KEEP_DAYS = 30;
const LIMIT_MS = 60 * 60_000;

/** The code, notes and films in git, to the private GitHub repo. */
export async function pushToGitHub(repo: string): Promise<void> {
  const signal = AbortSignal.timeout(LIMIT_MS);
  // Fail instead of waiting for a password nobody can type.
  const env = { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_SSH_COMMAND: "ssh -o BatchMode=yes -o ConnectTimeout=30" };
  await runCommand("git", ["-C", repo, "remote", "get-url", "origin"], { signal, env }).catch(() => {
    throw new Error("no GitHub repo is connected yet (git remote \"origin\")");
  });
  await runCommand("git", ["-C", repo, "push", "--quiet", "origin", "HEAD"], { signal, env });
}

// Secrets stay on this machine. The rest can be installed or rendered again.
const LEFT_OUT = [
  ".env", "node_modules/", ".venv/", "__pycache__/", "*.so", "videos/*/out/", "videos/*/review/", "videos/*.new/",
  "videos/*/*/out/", "videos/*/*/review/", "videos/*/*.new/", // other channels are one folder deeper
];

/** A copy of the repo and of the jobs database, on the NAS. */
export async function backUpToNas(
  store: JobStore, repo: string, nasPath: string, nasTypes = ["cifs", "smb3"], today = new Date(),
): Promise<void> {
  const signal = AbortSignal.timeout(LIMIT_MS);
  const day = today.toISOString().slice(0, 10);
  const archive = (...args: string[]) =>
    runCommand(PYTHON, [join(repo, "bot/python/archive.py"), nasTypes.join(","), nasPath, ...args], { signal });

  const temp = await mkdtemp(join(tmpdir(), "video-studio-backup-"));
  try {
    const copy = join(temp, "jobs.db");
    await store.backup(copy);
    // Also proves that the share is really mounted, before rsync writes to it.
    await archive("_backups/jobs", `jobs-${day}.db=${copy}`);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }

  const backups = join(nasPath, "_backups");
  // SMB has no Linux links, so they're copied as files. A read-only file there can't get its
  // date, and would be copied again every night, so all are made writable. What changed
  // or disappeared is moved aside, so a mistake here doesn't wipe the backup too.
  await runCommand(
    "rsync",
    [
      "-rtL", "--chmod=u+w", "--modify-window=2", "--delete", "--backup", `--backup-dir=${join(backups, "changed", day)}`,
      ...LEFT_OUT.map((pattern) => `--exclude=${pattern}`), `${repo}/`, `${join(backups, "video-studio")}/`,
    ],
    { signal },
  );

  const oldest = new Date(today.getTime() - KEEP_DAYS * 24 * 3600_000).toISOString().slice(0, 10);
  for (const [folder, dated] of [["jobs", /^jobs-(\d{4}-\d\d-\d\d)\.db$/], ["changed", /^(\d{4}-\d\d-\d\d)$/]] as const) {
    for (const name of await readdir(join(backups, folder)).catch(() => [])) {
      const date = dated.exec(name)?.[1];
      if (date && date < oldest) await rm(join(backups, folder, name), { recursive: true, force: true });
    }
  }
}
