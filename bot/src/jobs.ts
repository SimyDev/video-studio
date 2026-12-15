import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";

/** The spec's job states, plus `awaiting_transcript` (the transcript check) and `cancelled`. */
export type JobStatus =
  | "received" | "queued" | "aligning" | "awaiting_transcript" | "building" | "rendering_preview" | "awaiting_review"
  | "changes_requested" | "approved" | "rendering_final" | "archiving" | "archived"
  | "failed" | "cancelled" | "abandoned";

/** A worker is busy with the job. Only one job is ever in one of these. */
export const RUNNING: JobStatus[] = ["aligning", "building", "rendering_preview"];
/** Waiting for the owner, not for the queue. */
export const WAITING: JobStatus[] = ["awaiting_transcript", "awaiting_review"];
/** Start, Retry and /go work from these. */
export const STARTABLE: JobStatus[] = ["received", "failed", "cancelled"];
export const CANCELLABLE: JobStatus[] = [
  "received", "queued", ...RUNNING, "awaiting_transcript", "awaiting_review", "failed",
];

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
  /** 1 once the owner has confirmed the transcript. */
  transcript_ok: 0 | 1;
  /** 1 while the next text message is this job's corrected transcript. */
  editing: 0 | 1;
}

export interface Version {
  job_id: number;
  version: number;
  kind: "initial" | "change" | "redo";
  feedback_text: string | null;
  git_commit: string | null;
  preview_path: string | null;
  /** What the AI said about this version. */
  summary: string | null;
  created_at: string;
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

const MIGRATION_2 = `
  ALTER TABLE jobs ADD COLUMN transcript_ok INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE jobs ADD COLUMN editing INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE versions ADD COLUMN summary TEXT;
  PRAGMA user_version = 2;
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
    [SCHEMA, MIGRATION_2].forEach((sql, i) => {
      if ((this.#db.pragma("user_version", { simple: true }) as number) > i) return;
      this.#db.transaction(() => this.#db.exec(sql))();
    });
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

  /** The owner says the transcript is right, so the job goes back in the queue to be built. */
  confirmTranscript(id: number): boolean {
    return this.#db.transaction(() => {
      if (!this.transition(id, ["awaiting_transcript"], "queued")) return false;
      this.#db.prepare("UPDATE jobs SET transcript_ok = 1, editing = 0 WHERE id = ?").run(id);
      return true;
    })();
  }

  /** Makes the next text message this job's corrected transcript, or no job's with null. */
  setEditing(id: number | null): void {
    this.#db.prepare("UPDATE jobs SET editing = (id IS ?)").run(id);
  }

  editing(): Job | undefined {
    return this.#db
      .prepare("SELECT * FROM jobs WHERE editing = 1 AND status = 'awaiting_transcript'")
      .get() as Job | undefined;
  }

  setSession(id: number, engine: string, sessionId: string): void {
    this.#db.prepare("UPDATE jobs SET engine = ?, session_id = ? WHERE id = ?").run(engine, sessionId, id);
  }

  version(jobId: number, version: number): Version | undefined {
    return this.#db.prepare("SELECT * FROM versions WHERE job_id = ? AND version = ?").get(jobId, version) as
      | Version
      | undefined;
  }

  /** Records a finished build and makes it the job's current version. */
  addVersion(jobId: number, v: Pick<Version, "version" | "kind" | "git_commit" | "summary">): void {
    this.#db.transaction(() => {
      this.#db
        .prepare(
          `INSERT INTO versions (job_id, version, kind, git_commit, summary, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .run(jobId, v.version, v.kind, v.git_commit, v.summary, now());
      this.#db.prepare("UPDATE jobs SET current_version = ? WHERE id = ?").run(v.version, jobId);
    })();
  }

  /** The preview was sent: remembers the file, and the message so that replies to it can find the job. */
  setPreview(jobId: number, version: number, path: string, messageId: number): void {
    this.#db.transaction(() => {
      this.#db.prepare("UPDATE versions SET preview_path = ? WHERE job_id = ? AND version = ?").run(path, jobId, version);
      this.#db
        .prepare("UPDATE jobs SET preview_message_ids = json_insert(preview_message_ids, '$[#]', CAST(? AS INTEGER)) WHERE id = ?")
        .run(messageId, jobId);
    })();
  }

  close(): void {
    this.#db.close();
  }
}
