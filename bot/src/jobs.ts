import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";

/** The spec's job states, plus `cancelled` for /cancel. */
export type JobStatus =
  | "received" | "queued" | "aligning" | "building" | "rendering_preview" | "awaiting_review"
  | "changes_requested" | "approved" | "rendering_final" | "archiving" | "archived"
  | "failed" | "cancelled" | "abandoned";

/** A worker is busy with the job. Only one job is ever in one of these. */
export const RUNNING: JobStatus[] = ["aligning", "building", "rendering_preview"];
/** Start, Retry and /go work from these. */
export const STARTABLE: JobStatus[] = ["received", "failed", "cancelled"];
export const CANCELLABLE: JobStatus[] = ["received", "queued", ...RUNNING, "awaiting_review", "failed"];

export interface Job {
  id: number;
  slug: string;
  title: string;
  status: JobStatus;
  created_at: string;
  /** When the status last changed. */
  updated_at: string;
  queued_at: string | null;
  voiceover_path: string;
  duration_s: number | null;
  engine: string | null;
  session_id: string | null;
  current_version: number;
  /** JSON array of Telegram message IDs. */
  preview_message_ids: string;
  status_message_id: number | null;
  nas_path: string | null;
  error: string | null;
}

const SCHEMA = `
  CREATE TABLE jobs (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    queued_at TEXT,
    voiceover_path TEXT NOT NULL,
    duration_s REAL,
    engine TEXT,
    session_id TEXT,
    current_version INTEGER NOT NULL DEFAULT 0,
    preview_message_ids TEXT NOT NULL DEFAULT '[]',
    status_message_id INTEGER,
    nas_path TEXT,
    error TEXT
  );
  CREATE INDEX jobs_status ON jobs (status, queued_at);
  CREATE TABLE versions (
    job_id INTEGER NOT NULL REFERENCES jobs (id),
    version INTEGER NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('initial', 'change', 'redo')),
    feedback_text TEXT,
    git_commit TEXT,
    preview_path TEXT,
    created_at TEXT NOT NULL,
    PRIMARY KEY (job_id, version)
  );
  PRAGMA user_version = 1;
`;

const now = () => new Date().toISOString();
const marks = (values: unknown[]) => values.map(() => "?").join(", ");

export class JobStore {
  #db: Database.Database;

  constructor(path: string) {
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    this.#db = new Database(path);
    this.#db.pragma("journal_mode = WAL");
    this.#db.pragma("foreign_keys = ON");
    if (this.#db.pragma("user_version", { simple: true }) === 0) {
      this.#db.transaction(() => this.#db.exec(SCHEMA))();
    }
  }

  create(job: Pick<Job, "slug" | "title" | "voiceover_path" | "duration_s">): Job {
    const time = now();
    const { lastInsertRowid } = this.#db
      .prepare(
        `INSERT INTO jobs (slug, title, status, created_at, updated_at, voiceover_path, duration_s)
         VALUES (?, ?, 'received', ?, ?, ?, ?)`,
      )
      .run(job.slug, job.title, time, time, job.voiceover_path, job.duration_s);
    return this.get(Number(lastInsertRowid))!;
  }

  get(id: number): Job | undefined {
    return this.#db.prepare("SELECT * FROM jobs WHERE id = ?").get(id) as Job | undefined;
  }

  slugTaken(slug: string): boolean {
    return this.#db.prepare("SELECT 1 FROM jobs WHERE slug = ?").get(slug) !== undefined;
  }

  /** Jobs in any of these states: queue order for queued jobs, oldest first otherwise. */
  withStatus(...statuses: JobStatus[]): Job[] {
    return this.#db
      .prepare(`SELECT * FROM jobs WHERE status IN (${marks(statuses)}) ORDER BY queued_at, id`)
      .all(...statuses) as Job[];
  }

  /**
   * Moves a job to a new state, but only from one of the expected states.
   * Returns false if something else (a second tap, /cancel) got there first.
   */
  transition(id: number, from: JobStatus[], to: JobStatus, error: string | null = null): boolean {
    const time = now();
    const { changes } = this.#db
      .prepare(
        `UPDATE jobs SET status = ?, updated_at = ?, error = ?,
           queued_at = CASE WHEN ? = 'queued' THEN ? ELSE queued_at END
         WHERE id = ? AND status IN (${marks(from)})`,
      )
      .run(to, time, error, to, time, id, ...from);
    return changes === 1;
  }

  /** After a restart, puts the interrupted job back at its old place: the front. */
  requeueInterrupted(): Job[] {
    const jobs = this.withStatus(...RUNNING);
    for (const { id } of jobs) {
      this.#db.prepare("UPDATE jobs SET status = 'queued', updated_at = ? WHERE id = ?").run(now(), id);
    }
    return jobs;
  }

  setStatusMessage(id: number, messageId: number | null): void {
    this.#db.prepare("UPDATE jobs SET status_message_id = ? WHERE id = ?").run(messageId, id);
  }

  close(): void {
    this.#db.close();
  }
}
