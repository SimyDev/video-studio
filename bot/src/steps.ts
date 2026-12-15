import { mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { PYTHON, REPO, runCommand } from "./command.ts";
import type { Job, JobStatus } from "./jobs.ts";
import { formatExcerpt, readWords } from "./transcript.ts";

/** Lets a step send something to the chat while it runs. */
export interface Outbox {
  text(text: string): Promise<void>;
  image(path: string, caption: string): Promise<void>;
}

export interface Step {
  status: JobStatus;
  /** Must stop promptly when the signal aborts. */
  run(job: Job, signal: AbortSignal, outbox: Outbox): Promise<void>;
}

const SKILL = join(REPO, ".claude/skills/3d-animated-video");

const aligning: Step = {
  status: "aligning",
  async run(job, signal, outbox) {
    const script = join(REPO, "bot/python/align.py");
    await runCommand(PYTHON, [script, join(SKILL, "assets/starter"), job.voiceover_path], { signal });
    await outbox.text(formatExcerpt(job.slug, await readWords(job.voiceover_path)));
  },
};

// PLACEHOLDER until phase 5: renders the kit's demo, not a film about the topic.
const building: Step = {
  status: "building",
  async run(job, signal, outbox) {
    const folder = join(dirname(job.voiceover_path), "kit-demo");
    await rm(folder, { recursive: true, force: true });
    await mkdir(dirname(folder), { recursive: true });
    const script = join(SKILL, "scripts/new_film.py");
    await runCommand(PYTHON, [script, folder, "--looks", "clay", "--size", "1080x1920"], { signal });
    await outbox.image(
      join(folder, "review/stills.jpg"),
      "The film kit's demo, rendered on the USAB. It isn't about your topic yet.",
    );
    await rm(folder, { recursive: true, force: true });
  },
};

// PLACEHOLDER until phase 5: only waits.
const renderingPreview: Step = {
  status: "rendering_preview",
  run: (_job, signal) => sleep(5_000, undefined, { signal }),
};

export const steps: Step[] = [aligning, building, renderingPreview];

/**
 * Where a job goes after the last step. Phase 5 changes this to
 * "awaiting_review". Until then there's no preview to review, so jobs go back
 * to "received" and can be started again once the real steps exist.
 */
export const STATUS_AFTER_STEPS: JobStatus = "received";
