import { readdir, rm, stat } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import type { Job, JobStore } from "./jobs.ts";

const DAY = 24 * 3600_000;
const ABANDON_AFTER = 7 * DAY;
/** The owner hears about it this long before anything is deleted. */
const NOTICE = DAY;

/** A finished or abandoned video's media: the film folder's recordings and renders, and the job's own folder. */
export async function deleteMedia(repo: string, job: Job): Promise<void> {
  for (const name of ["voice", "out", "review"]) await rm(join(repo, "videos", job.slug, name), { recursive: true, force: true });
  const media = dirname(job.voiceover_path);
  if (basename(media) === job.slug) await rm(media, { recursive: true, force: true });
}

export interface CleanupReport {
  /** Quiet for almost a week. Their media goes next time. */
  warned: Job[];
  deleted: Job[];
}

/** Deletes the media of videos that were warned about and stayed quiet. The code and notes are kept. */
export async function abandonQuietJobs(store: JobStore, repo: string, now = Date.now()): Promise<CleanupReport> {
  const report: CleanupReport = { warned: [], deleted: [] };
  for (const job of store.quiet(new Date(now - ABANDON_AFTER + NOTICE))) {
    const warned = job.warned_at ? Date.parse(job.warned_at) : null;
    if (warned === null) {
      store.warn(job.id, new Date(now));
      report.warned.push(job);
      // A little under a day, so a run that's a few minutes early still counts.
    } else if (now - warned > NOTICE - 3600_000 && Date.parse(job.updated_at) < now - ABANDON_AFTER) {
      // False means it was started again a moment ago.
      // A reopened video is still on the NAS as it was approved, so it just goes back to that.
      if (!(job.archived_path ? store.closeAgain(job.id, job.status) : store.transition(job.id, [job.status], "abandoned"))) continue;
      await deleteMedia(repo, job);
      report.deleted.push(job);
    }
  }
  return report;
}

/** Deletes compiled files of finished films, and folders that a stopped redo left behind. All of it can be made again. */
export async function deleteCaches(store: JobStore, repo: string): Promise<void> {
  const videos = join(repo, "videos");
  for (const { slug } of store.withStatus("archived", "abandoned")) {
    for (const name of ["__pycache__", "engine.so", "film.gen.hpp"]) await rm(join(videos, slug, name), { recursive: true, force: true });
  }
  for (const name of await readdir(videos)) {
    if (!name.endsWith(".new")) continue;
    const path = join(videos, name);
    if ((await stat(path)).mtimeMs < Date.now() - DAY) await rm(path, { recursive: true, force: true });
  }
}
