import { existsSync } from "node:fs";
import { cp, mkdir } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";
import { filmPath } from "./channels.ts";
import { commitPaths } from "./git.ts";
import type { Job, JobStore } from "./jobs.ts";
import { scriptDir } from "./scriptfile.ts";

/**
 * Splits a #compare video in two, right before it's built: what the owner
 * confirmed (transcript, script file, stats, look) is copied, so nothing is asked
 * twice. From here on they're two videos, each with its own recording, film
 * folder, previews and feedback.
 */
export async function splitOff(store: JobStore, repo: string, job: Job, settings: (id: number) => string[]): Promise<Job> {
  let slug = `${job.slug}-astra`;
  for (let n = 2; store.slugTaken(slug); n++) slug = `${job.slug}-astra-${n}`;
  const from = dirname(job.voiceover_path);
  const to = join(dirname(from), slug);
  if (basename(from) !== job.slug) throw new Error(`the recording of ${job.slug} isn't in a folder of its own, so I can't copy it`);
  // Copying again after a restart is fine: there's nothing in there that isn't a copy.
  await cp(from, to, { recursive: true, force: true });

  const copied: string[] = [];
  const twin = { channel: job.channel, slug };
  for (const [source, target] of [[`${filmPath(job)}/data`, `${filmPath(twin)}/data`], [`${filmPath(job)}/looks`, `${filmPath(twin)}/looks`], [scriptDir(job), scriptDir(twin)]] as const) {
    if (!existsSync(join(repo, source))) continue;
    await mkdir(dirname(join(repo, target)), { recursive: true });
    await cp(join(repo, source), join(repo, target), { recursive: true, force: true });
    copied.push(target);
  }
  if (copied.length > 0) await commitPaths(repo, copied, `${slug}: script, stats and looks, copied from ${job.slug} to compare builders`);

  const moved = (path: string) => join(to, relative(from, path));
  return store.addTwin(job.id, { slug, voiceover_path: moved(job.voiceover_path), take_path: job.take_path && moved(job.take_path), engine: "codex" }, settings);
}
