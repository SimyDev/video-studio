import type { Job, JobStatus, JobStore } from "./jobs.ts";
import { NasError } from "./nas.ts";
import { NeedsAnswer } from "./stats.ts";
import type { Outbox, Step } from "./steps.ts";

export interface RunnerEvents {
  onChange(jobId: number): void;
  /** The job has left the queue and needs an answer. */
  onWaiting(job: Job): void;
  /** The NAS can't be reached. The job is tried again by itself. */
  onNasDown(job: Job, error: NasError): void;
  onFailed(job: Job, step: JobStatus, error: unknown): void;
  onCrash(error: unknown): void;
}

const NAS_RETRY_MS = 30 * 60_000;

/** Runs queued jobs one at a time, in order. */
export class Runner {
  #store: JobStore;
  #steps: Step[];
  #statusAfter: JobStatus;
  #events: RunnerEvents;
  #outbox: Outbox;
  #nasTimer: NodeJS.Timeout | undefined;
  #busy = false;
  #stopped = false;
  #current: { id: number; abort: AbortController } | null = null;

  constructor(store: JobStore, steps: Step[], statusAfter: JobStatus, events: RunnerEvents, outbox: Outbox) {
    this.#store = store;
    this.#steps = steps;
    this.#statusAfter = statusAfter;
    this.#events = events;
    this.#outbox = outbox;
  }

  /** Call once at startup. Picks up whatever a restart interrupted. */
  start(): void {
    for (const { id } of this.#store.requeueInterrupted()) this.#events.onChange(id);
    this.retryNas();
    this.#nasTimer = setInterval(() => this.retryNas(), NAS_RETRY_MS);
    this.#nasTimer.unref();
    this.kick();
  }

  /** Queues the jobs that were waiting for the NAS. */
  retryNas(): void {
    for (const { id } of this.#store.withStatus("waiting_for_nas")) {
      if (this.#store.transition(id, ["waiting_for_nas"], "queued")) this.#events.onChange(id);
    }
    this.kick();
  }

  /** Call after queueing a job. Does nothing if a job is already running. */
  kick(): void {
    if (this.#busy || this.#stopped) return;
    this.#drain().catch((error) => this.#events.onCrash(error));
  }

  /** Stops the job's current step if it's the one running. */
  abort(jobId: number): void {
    if (this.#current?.id === jobId) this.#current.abort.abort();
  }

  /** For shutdown. The job keeps its state, so start() requeues it next time. */
  stop(): void {
    this.#stopped = true;
    clearInterval(this.#nasTimer);
    this.#current?.abort.abort();
  }

  async #drain(): Promise<void> {
    this.#busy = true;
    try {
      let job: Job | undefined;
      while (!this.#stopped && (job = this.#store.withStatus("queued")[0])) await this.#run(job);
    } finally {
      this.#busy = false;
      this.#current = null;
    }
  }

  async #run(job: Job): Promise<void> {
    const abort = new AbortController();
    this.#current = { id: job.id, abort };
    let status: JobStatus = "queued";

    const steps = this.#steps.filter((step) => (step.kind ?? "video") === job.kind && (!step.approved || job.approved !== null));
    for (const step of steps) {
      // Read it again: the steps before this one may have changed it.
      const current = this.#store.get(job.id)!;
      if (step.done?.(current)) continue;
      // False means the job was cancelled in the meantime.
      if (!this.#store.transition(job.id, [status], step.status)) return;
      status = step.status;
      this.#events.onChange(job.id);
      try {
        await step.run(current, abort.signal, this.#outbox);
      } catch (error) {
        if (abort.signal.aborted) return;
        const message = error instanceof Error ? error.message : String(error);
        if (error instanceof NasError) {
          if (this.#store.transition(job.id, [status], "waiting_for_nas", message)) {
            this.#events.onChange(job.id);
            this.#events.onNasDown(job, error);
          }
          return;
        }
        if (error instanceof NeedsAnswer) {
          if (this.#store.transition(job.id, [status], error.waitAs, message)) {
            this.#events.onChange(job.id);
            this.#events.onWaiting(this.#store.get(job.id)!);
          }
          return;
        }
        if (this.#store.transition(job.id, [status], "failed", message)) {
          this.#events.onChange(job.id);
          this.#events.onFailed(job, status, error);
        }
        return;
      }
      if (abort.signal.aborted) return;
      if (step.waitAs) return this.#wait(job.id, status, step.waitAs);
    }

    const last = steps.at(-1)?.waitAs;
    if (last) this.#wait(job.id, status, last);
    else if (this.#store.transition(job.id, [status], this.#statusAfter)) this.#events.onChange(job.id);
  }

  #wait(jobId: number, from: JobStatus, waitAs: JobStatus): void {
    if (!this.#store.transition(jobId, [from], waitAs)) return;
    this.#events.onChange(jobId);
    this.#events.onWaiting(this.#store.get(jobId)!);
  }
}
