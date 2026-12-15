import { setTimeout as sleep } from "node:timers/promises";
import type { Job, JobStatus } from "./jobs.ts";

export interface Step {
  status: JobStatus;
  /** Must stop promptly when the signal aborts. */
  run(job: Job, signal: AbortSignal): Promise<void>;
}

const PLACEHOLDER_MS = 20_000;

const placeholder = (status: JobStatus): Step => ({
  status,
  run: (_job, signal) => sleep(PLACEHOLDER_MS, undefined, { signal }),
});

// PLACEHOLDERS: they only wait, so the queue can be tested. Phase 3 replaces
// aligning, phase 5 replaces building and rendering_preview.
export const steps: Step[] = [
  placeholder("aligning"),
  placeholder("building"),
  placeholder("rendering_preview"),
];

/**
 * Where a job goes after the last step. Phase 5 changes this to
 * "awaiting_review". Until then there's no preview to review, so jobs go back
 * to "received" and can be started again once the real steps exist.
 */
export const STATUS_AFTER_STEPS: JobStatus = "received";
