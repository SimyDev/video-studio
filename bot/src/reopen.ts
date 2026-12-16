import { copyFile, mkdir, rename, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, parse } from "node:path";
import { filmPath } from "./channels.ts";
import { deleteMedia } from "./cleanup.ts";
import type { Job } from "./jobs.ts";
import { fetchFiles } from "./nas.ts";
import { wordsPath } from "./transcript.ts";

/** Puts an archived video's recordings back where they were before it was archived. The NAS keeps its copies. */
export async function bringBack(repo: string, nasTypes: string[], job: Job): Promise<void> {
  const voice = join(repo, filmPath(job), "voice");
  const words = join(voice, "take.words.json");
  const ext = parse(job.voiceover_path).ext;
  try {
    await fetchFiles(repo, nasTypes, job.archived_path!, {
      [`voiceover${ext}`]: job.voiceover_path,
      "voice/": voice,
      "words.json": words,
    });
    let take = job.voiceover_path;
    if (job.take_path) {
      take = job.take_path;
      await mkdir(dirname(take), { recursive: true });
      await copyFile(join(voice, "take.wav"), take);
      const cuts = join(voice, "cuts.json");
      if (existsSync(cuts)) await rename(cuts, join(dirname(take), "plan.json"));
    } else {
      await copyFile(take, join(voice, `take${ext}`));
    }
    await copyFile(words, wordsPath(take));
  } catch (error) {
    await deleteMedia(repo, job); // half a copy is no use, and the NAS still has all of it
    throw error;
  } finally {
    await rm(join(voice, "take.words.json.part"), { force: true });
  }
}
