import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import type { BuilderName, Settings } from "./builders.ts";

/**
 * The spec's job states, plus `awaiting_transcript` (the transcript check) and `cancelled`.
 * A script goes queued → writing → script_ready.
 */
export type JobStatus =
  | "received" | "queued" | "aligning" | "awaiting_transcript" | "building" | "rendering_preview" | "awaiting_review"
  | "changes_requested" | "approved" | "rendering_final" | "archiving" | "archived"
  | "checking_script" | "awaiting_check" | "checking_stats" | "awaiting_stats" | "making_looks" | "awaiting_look" | "learning" | "writing" | "script_ready" | "waiting_for_nas" | "failed" | "cancelled" | "abandoned";

/** A worker is busy with the job. Only one job is ever in one of these. */
export const RUNNING: JobStatus[] = [
  "aligning", "checking_script", "checking_stats", "making_looks", "building", "rendering_preview", "writing", "approved", "rendering_final", "archiving", "learning",
];
/** Waiting for the owner, not for the queue. */
export const WAITING: JobStatus[] = ["awaiting_transcript", "awaiting_check", "awaiting_stats", "awaiting_look", "awaiting_review", "script_ready"];
/** A finished version can get a Changes or Redo request in these. */
const ASKABLE: JobStatus[] = ["awaiting_review", "script_ready", "cancelled"];
/** Start, Retry and /go work from these. */
export const STARTABLE: JobStatus[] = ["received", "failed", "cancelled", "waiting_for_nas"];
/** Not while archiving, which deletes files once they're safe on the NAS, or in the short step after it. */
export const CANCELLABLE: JobStatus[] = [
  "received", "queued", ...RUNNING.filter((status) => status !== "archiving" && status !== "learning"), ...WAITING, "waiting_for_nas", "failed",
];

/** Something the owner asked for after seeing a version. Kept until the new version exists. */
export interface Request {
  kind: "change" | "redo";
  text: string;
  /** The AI has begun, so a retry continues instead of starting. */
  started: boolean;
  /** An earlier request was cancelled halfway: its leftovers have to go first. */
  undo: boolean;
}

/** A general rule the AI suggested. It only counts once the owner taps Remember. */
export interface Lesson {
  id: number;
  job_id: number;
  section: string;
  rule: string;
  why: string;
  status: "suggested" | "remembered" | "skipped";
  created_at: string;
}

/** Something the bot offered to do, waiting for Do it or Never mind. */
export interface Ask {
  id: number;
  /** JSON of what to do. */
  choice: string;
  job_id: number | null;
  /** What the job was like when it was asked. If that changed, the answer no longer counts. */
  state: string;
  open: 0 | 1;
  created_at: string;
}

/** One line of the conversation. */
export interface Line {
  who: "me" | "bot";
  text: string;
}

const CHAT_KEPT = 50;

/** What's left to do for an approved video, in order. */
export const APPROVED_STAGES = ["post", "render", "send", "copy", "clean", "learn", "done"] as const;
export type ApprovedStage = (typeof APPROVED_STAGES)[number];

/** What the owner's next text message is for. */
export type Expects = "transcript" | "repeat" | "take" | "take-raw" | "check" | "stats" | "look" | "change" | "redo";

/** A "Not 100% sure" item from a script file. */
export interface CheckItem {
  id: string;
  text: string;
  state: "open" | "right" | "fixed";
  /** What the owner said it should be. */
  fix?: string;
  /** The messages that ask about it. */
  messages: number[];
}

/** What the job knows about the script file it came with. The parsed file is in data/<slug>/. */
export interface ScriptState {
  file: string;
  /** What the owner wrote with the recording themselves. Unlike the file, that's theirs to wish for things in. */
  caption: string;
  items: CheckItem[];
  /** The item that the next text message is for. */
  asking?: string;
}

/** An idea for a whole film, in words: what it's about, and the places it goes to. */
export interface Pitch {
  letter: string;
  name: string;
  idea: string;
  places: string[];
}

/** One of the looks to pick from: a still, or a storyboard of three frames. */
export interface Look {
  letter: string;
  name: string;
  idea: string;
  /** Only a storyboard has these: every place the film goes to, and the one in each frame. */
  places?: string[];
  frames?: string[];
}

/** The looks a version can be made in, and what the owner said about them. */
export interface LooksState {
  /** The version they're for. */
  version: number;
  /** Inside the film's folder, like looks/v2-1. */
  folder: string;
  /** Empty until they're drawn and checked. */
  looks: Look[];
  /** The AI's session, to make other ones in. */
  session: string | null;
  /** For storyboards: the ideas to choose from first. Empty until they're written and checked. A set of four stills has none. */
  pitches?: Pitch[];
  /** The ideas that are drawn, and what the owner said with them, word for word. */
  chosen?: { letters: string[]; text: string };
  /** The ideas that are ticked so far, before the owner taps Draw. */
  ticked?: string[];
  /** Ideas that were turned down, with what the owner said about them. */
  pitchesBefore?: { pitches: Pitch[]; text: string }[];
  /** The button that was tapped, while the owner is asked to say more: a letter, or "new". */
  choosing?: string;
  /** Sets that were turned down, with what the owner said about them. */
  before: { folder: string; looks: Look[]; text: string }[];
  /** The choice. `text` is what the owner said with it, word for word. */
  pick?: { letters: string[]; text: string };
}

export interface Job {
  id: number;
  kind: "video" | "script";
  slug: string;
  title: string;
  status: JobStatus;
  created_at: string;
  /** When the status last changed. */
  updated_at: string;
  queued_at: string | null;
  voiceover_path: string;
  /** The cleaned-up recording, if that's what the film uses. Use takeOf() to get the right one. */
  take_path: string | null;
  duration_s: number | null;
  /** The AI that builds it: claude or codex. It stays the same, also for changes and redos. Null until somebody chooses. */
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
  /** Only ever set on one job. */
  expects: Expects | null;
  /** JSON of a Request. */
  request: string | null;
  /** Set once the current version is approved: the next thing to do. */
  approved: ApprovedStage | null;
  /** The look the owner asked for, or the one its newest version has. Null means the default. */
  look: string | null;
  /** The saved style it's made in: the name of a folder in styles/. Null if it isn't made in one. */
  style: string | null;
  /** Which account it's for: the name of a file in channels/. */
  channel: string;
  /** The sponsor the owner asked for, by its name in the channel's settings. */
  sponsor: string | null;
  /** JSON of a ScriptState, if the recording came with a script file. */
  script: string | null;
  /** JSON of a LooksState, for a channel where every video gets its own look. */
  looks: string | null;
  /** Where its newest archived version is. Unlike nas_path, it stays when the video is reopened. */
  archived_path: string | null;
  archived_version: number | null;
  /** When the owner was told that its media will be deleted. Cleared by any activity. */
  warned_at: string | null;
  /** The model and effort the owner asked for. Null means the default. */
  model: string | null;
  effort: string | null;
  /** JSON of a Twin, while the other builder's video still has to be split off. */
  compare: string | null;
  /** The same recording, built by the other AI. */
  twin_id: number | null;
  /** 1: the owner asked to use the recording as it is, without clean-up and enhancement. */
  raw: 0 | 1;
}

/** What the bot found wrong with the film the last time it failed. Empty if it was something else, like a login. */
const faultKey = (id: number): string => `fault:${id}`;
/** The fault the AI has to repair now. It stays until that's done, so Retry goes on with it. */
const fixKey = (id: number): string => `fix:${id}`;

/** The second video of a #compare. */
export interface Twin {
  model: string | null;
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
  /** What made it. Null for versions from before this was kept. */
  builder: BuilderName | null;
  model: string | null;
  /** Null if it was the CLI's own default. */
  effort: string | null;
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

const MIGRATION_3 = `
  ALTER TABLE jobs DROP COLUMN editing;
  ALTER TABLE jobs ADD COLUMN expects TEXT;
  ALTER TABLE jobs ADD COLUMN request TEXT;
  ALTER TABLE jobs ADD COLUMN kind TEXT NOT NULL DEFAULT 'video';
  PRAGMA user_version = 3;
`;

const MIGRATION_4 = `
  ALTER TABLE jobs ADD COLUMN approved TEXT;
  PRAGMA user_version = 4;
`;

const MIGRATION_5 = `
  CREATE TABLE lessons (
    id INTEGER PRIMARY KEY,
    job_id INTEGER NOT NULL REFERENCES jobs (id),
    section TEXT NOT NULL,
    rule TEXT NOT NULL,
    why TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'suggested' CHECK (status IN ('suggested', 'remembered', 'skipped')),
    created_at TEXT NOT NULL
  );
  PRAGMA user_version = 5;
`;

const MIGRATION_6 = `
  ALTER TABLE jobs ADD COLUMN warned_at TEXT;
  CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  PRAGMA user_version = 6;
`;

const MIGRATION_7 = `
  ALTER TABLE jobs ADD COLUMN take_path TEXT;
  PRAGMA user_version = 7;
`;

const MIGRATION_8 = `
  ALTER TABLE jobs ADD COLUMN look TEXT;
  PRAGMA user_version = 8;
`;

const MIGRATION_9 = `
  ALTER TABLE jobs ADD COLUMN archived_path TEXT;
  ALTER TABLE jobs ADD COLUMN archived_version INTEGER;
  UPDATE jobs SET archived_path = nas_path, archived_version = current_version WHERE nas_path IS NOT NULL;
  CREATE VIRTUAL TABLE library USING fts5(title, topic, headline, post, transcript, script, look, feedback, tokenize = 'porter unicode61');
  CREATE TABLE chat (id INTEGER PRIMARY KEY, who TEXT NOT NULL, text TEXT NOT NULL);
  CREATE TABLE asks (
    id INTEGER PRIMARY KEY,
    choice TEXT NOT NULL,
    job_id INTEGER REFERENCES jobs (id),
    state TEXT NOT NULL,
    open INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
  PRAGMA user_version = 9;
`;

const MIGRATION_10 = `
  ALTER TABLE jobs ADD COLUMN channel TEXT NOT NULL DEFAULT 'tech';
  ALTER TABLE jobs ADD COLUMN sponsor TEXT;
  PRAGMA user_version = 10;
`;

const MIGRATION_11 = `
  ALTER TABLE jobs ADD COLUMN script TEXT;
  PRAGMA user_version = 11;
`;

const MIGRATION_12 = `
  ALTER TABLE jobs ADD COLUMN model TEXT;
  ALTER TABLE jobs ADD COLUMN effort TEXT;
  ALTER TABLE jobs ADD COLUMN compare TEXT;
  ALTER TABLE jobs ADD COLUMN twin_id INTEGER REFERENCES jobs (id);
  ALTER TABLE versions ADD COLUMN builder TEXT;
  ALTER TABLE versions ADD COLUMN model TEXT;
  ALTER TABLE versions ADD COLUMN effort TEXT;
  PRAGMA user_version = 12;
`;

const MIGRATION_13 = `
  ALTER TABLE jobs ADD COLUMN style TEXT;
  PRAGMA user_version = 13;
`;

const MIGRATION_14 = `
  ALTER TABLE jobs ADD COLUMN looks TEXT;
  PRAGMA user_version = 14;
`;

const MIGRATION_15 = `
  ALTER TABLE jobs ADD COLUMN raw INTEGER NOT NULL DEFAULT 0;
  PRAGMA user_version = 15;
`;

const now = () => new Date().toISOString();
const marks = (values: unknown[]) => values.map(() => "?").join(", ");

/** The recording that the film is made from. */
export const takeOf = (job: Job): string => job.take_path ?? job.voiceover_path;

export const requestOf = (job: Job): Request | null => (job.request ? (JSON.parse(job.request) as Request) : null);

export const looksOf = (job: Job): LooksState | null => (job.looks ? (JSON.parse(job.looks) as LooksState) : null);

export class JobStore {
  #db: Database.Database;

  constructor(path: string) {
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    this.#db = new Database(path);
    this.#db.pragma("journal_mode = WAL");
    this.#db.pragma("foreign_keys = ON");
    [SCHEMA, MIGRATION_2, MIGRATION_3, MIGRATION_4, MIGRATION_5, MIGRATION_6, MIGRATION_7, MIGRATION_8, MIGRATION_9, MIGRATION_10, MIGRATION_11, MIGRATION_12, MIGRATION_13, MIGRATION_14, MIGRATION_15].forEach((sql, i) => {
      if ((this.#db.pragma("user_version", { simple: true }) as number) > i) return;
      this.#db.transaction(() => this.#db.exec(sql))();
    });
  }

  /** A script has no recording, so its path is empty. */
  create(job: Pick<Job, "slug" | "title" | "voiceover_path" | "duration_s"> & Partial<Pick<Job, "kind" | "look" | "style" | "channel" | "sponsor" | "engine" | "model" | "effort" | "compare">>): Job {
    const time = now();
    const { lastInsertRowid } = this.#db
      .prepare(
        `INSERT INTO jobs (slug, title, status, created_at, updated_at, voiceover_path, duration_s, kind, look, style, channel, sponsor, engine, model, effort, compare)
         VALUES (?, ?, 'received', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(job.slug, job.title, time, time, job.voiceover_path, job.duration_s, job.kind ?? "video", job.look ?? null, job.style ?? null, job.channel ?? "tech", job.sponsor ?? null,
        job.engine ?? null, job.model ?? null, job.effort ?? null, job.compare ?? null);
    return this.get(Number(lastInsertRowid))!;
  }

  /**
   * Splits off the video that the other builder makes from the same recording.
   * Everything the owner already confirmed counts for both. It comes right
   * after this one in the queue.
   */
  addTwin(id: number, twin: Pick<Job, "slug" | "voiceover_path" | "take_path" | "engine">, settings: (id: number) => string[]): Job {
    return this.#db.transaction(() => {
      const job = this.get(id)!;
      const time = now();
      const { lastInsertRowid } = this.#db
        .prepare(
          `INSERT INTO jobs (slug, title, status, created_at, updated_at, queued_at, voiceover_path, take_path, duration_s, kind, look, style, channel, sponsor, script, looks,
             transcript_ok, engine, model, effort, twin_id)
           SELECT ?, title, 'queued', created_at, ?, queued_at, ?, ?, duration_s, kind, look, style, channel, sponsor, script, looks, transcript_ok, ?, ?, effort, id FROM jobs WHERE id = ?`,
        )
        .run(twin.slug, time, twin.voiceover_path, twin.take_path, twin.engine, (JSON.parse(job.compare!) as Twin).model, id);
      const twinId = Number(lastInsertRowid);
      this.#db.prepare("UPDATE jobs SET compare = NULL, twin_id = ? WHERE id = ?").run(twinId, id);
      const to = settings(twinId);
      settings(id).forEach((key, i) => {
        const value = this.setting(key);
        if (value !== null) this.set(to[i]!, value);
      });
      return this.get(twinId)!;
    })();
  }

  /** Who builds it. Only before anything was started with another one. */
  setBuilder(id: number, builder: BuilderName): void {
    this.#db.prepare("UPDATE jobs SET engine = ? WHERE id = ? AND engine IS NULL").run(builder, id);
  }

  /** For the next versions. Null leaves one as it is. */
  setModel(id: number, model: string | null, effort: string | null): void {
    this.#db.prepare("UPDATE jobs SET model = COALESCE(?, model), effort = COALESCE(?, effort) WHERE id = ?").run(model, effort, id);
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
        `UPDATE jobs SET status = ?, updated_at = ?, error = ?, warned_at = NULL,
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

  /** Which recording the film is made from. Null is the one that was sent. */
  setTake(id: number, path: string | null): void {
    this.#db.prepare("UPDATE jobs SET take_path = ? WHERE id = ?").run(path, id);
  }

  setLook(id: number, look: string): void {
    this.#db.prepare("UPDATE jobs SET look = ? WHERE id = ?").run(look, id);
  }

  setStyle(id: number, style: string | null): void {
    this.#db.prepare("UPDATE jobs SET style = ? WHERE id = ?").run(style, id);
  }

  setSponsor(id: number, sponsor: string | null): void {
    this.#db.prepare("UPDATE jobs SET sponsor = ? WHERE id = ?").run(sponsor, id);
  }

  setScript(id: number, state: ScriptState): void {
    this.#db.prepare("UPDATE jobs SET script = ? WHERE id = ?").run(JSON.stringify(state), id);
  }

  setLooks(id: number, state: LooksState | null): void {
    this.#db.prepare("UPDATE jobs SET looks = ? WHERE id = ?").run(state && JSON.stringify(state), id);
  }

  /** Only before it's started. A look or style belongs to the channel it was picked for. */
  setChannel(id: number, channel: string): boolean {
    return this.#db.prepare("UPDATE jobs SET channel = ?, look = NULL, style = NULL, sponsor = NULL WHERE id = ? AND status = 'received'").run(channel, id).changes === 1;
  }

  setStatusMessage(id: number, messageId: number | null): void {
    this.#db.prepare("UPDATE jobs SET status_message_id = ? WHERE id = ?").run(messageId, id);
  }

  /** The owner says the transcript is right, so the job goes back in the queue to be built. */
  confirmTranscript(id: number): boolean {
    return this.#db.transaction(() => {
      if (!this.transition(id, ["awaiting_transcript"], "queued")) return false;
      this.#db.prepare("UPDATE jobs SET transcript_ok = 1, expects = NULL WHERE id = ?").run(id);
      return true;
    })();
  }

  /** A new recording while the cuts are being checked: the job goes back in the queue to be cleaned up and transcribed again.
   *  Returns false if the transcript was confirmed (or the job cancelled) first. */
  replaceVoiceover(id: number, path: string, durationS: number | null, raw: boolean): boolean {
    return this.#db.transaction(() => {
      if (!this.transition(id, ["awaiting_transcript"], "queued")) return false;
      this.#db.prepare("UPDATE jobs SET voiceover_path = ?, duration_s = ?, take_path = NULL, expects = NULL, raw = ? WHERE id = ?").run(path, durationS, raw ? 1 : 0, id);
      return true;
    })();
  }

  /** Whether the recording is used as it is, without clean-up. Only before the job has started. */
  setRaw(id: number, raw: boolean): boolean {
    return this.#db.prepare("UPDATE jobs SET raw = ? WHERE id = ? AND status = 'received'").run(raw ? 1 : 0, id).changes > 0;
  }

  /** Says what the next text message is for. Only one job can be expecting one. */
  expect(id: number, what: Expects): void {
    this.#db.prepare("UPDATE jobs SET expects = CASE WHEN id = ? THEN ? END").run(id, what);
  }

  expectNothing(): void {
    this.#db.prepare("UPDATE jobs SET expects = NULL").run();
  }

  expecting(): Job | undefined {
    return this.#db.prepare("SELECT * FROM jobs WHERE expects IS NOT NULL").get() as Job | undefined;
  }

  /** The job a preview or script message belongs to. */
  byMessage(messageId: number): Job | undefined {
    return this.#db
      .prepare("SELECT * FROM jobs WHERE EXISTS (SELECT 1 FROM json_each(preview_message_ids) WHERE value = ?)")
      .get(messageId) as Job | undefined;
  }

  /** Whether a request would be added to one that's still waiting or has failed. */
  #adds(job: Job, kind: Request["kind"]): boolean {
    const old = requestOf(job);
    return old !== null && kind === old.kind && ((job.status === "queued" && !old.started) || job.status === "failed");
  }

  setFault(id: number, fault: string): void {
    this.set(faultKey(id), fault);
  }

  /** What the AI was asked to repair, or null. */
  fixing(id: number): string | null {
    return this.setting(fixKey(id)) || null;
  }

  /**
   * Queues a failed video so the AI repairs what the bot found wrong with the film. A version that's
   * already made keeps its number, but gets a new preview, and has to be approved again if it was.
   * Returns false if there's nothing to repair.
   */
  startFix(id: number): boolean {
    return this.#db.transaction(() => {
      const job = this.get(id);
      const fault = this.setting(faultKey(id));
      if (!job || !fault || !this.transition(id, ["failed"], "queued")) return false;
      this.set(fixKey(id), fault);
      this.setFault(id, "");
      if (!job.request && job.current_version > 0) {
        this.#db.prepare("UPDATE versions SET preview_path = NULL WHERE job_id = ? AND version = ?").run(id, job.current_version);
        this.#db.prepare("UPDATE jobs SET approved = NULL WHERE id = ?").run(id);
      }
      return true;
    })();
  }

  /** The version that failed is repaired. What the AI said about the film still holds, so that stays too. */
  setFixed(id: number, version: number, commit: string | null, summary: string): void {
    this.#db.transaction(() => {
      this.#db
        .prepare("UPDATE versions SET git_commit = ?, summary = ? || COALESCE(char(10) || char(10) || summary, '') WHERE job_id = ? AND version = ?")
        .run(commit, `🔧 ${summary}`, id, version);
      this.set(fixKey(id), "");
    })();
  }

  canRequest(job: Job, kind: Request["kind"]): boolean {
    if (job.current_version === 0 || job.nas_path) return false;
    // The final render can fail in a way that only a change to the film fixes.
    const finalFailed = job.status === "failed" && job.approved !== null;
    return this.#adds(job, kind) || finalFailed || ASKABLE.includes(job.status);
  }

  /**
   * Queues a new version with what the owner asked for. Adds to a request that's
   * still waiting or has failed. Returns false if the job can't take one now.
   */
  requestVersion(id: number, kind: Request["kind"], text: string): boolean {
    return this.#db.transaction(() => {
      const job = this.get(id);
      if (!job || !this.canRequest(job, kind)) return false;
      const old = requestOf(job);
      const adds = this.#adds(job, kind);
      const request: Request = old && adds
        ? { ...old, text: [old.text, text].filter(Boolean).join("\n\n") }
        : { kind, text, started: false, undo: Boolean(old && (old.started || old.undo)) };
      if (job.status !== "queued") this.transition(id, [job.status], "queued");
      // A redo starts with a clean slate.
      const session = kind === "redo" && !adds ? null : job.session_id;
      this.#db
        .prepare("UPDATE jobs SET request = ?, session_id = ?, expects = NULL, approved = NULL WHERE id = ?")
        .run(JSON.stringify(request), session, id);
      // A repair that was cancelled was for the film as it was then.
      if (!adds) this.set(fixKey(id), "");
      // Looks that were made for a redo that was cancelled aren't for this one.
      if (kind === "redo" && !adds) this.setLooks(id, null);
      return true;
    })();
  }

  /**
   * Queues the final render and the archiving. Only for the newest version, and
   * drops a change that was cancelled after it.
   */
  approve(id: number, version: number): boolean {
    return this.#db.transaction(() => {
      const job = this.get(id);
      if (!job || job.kind !== "video" || job.approved || version !== job.current_version) return false;
      if (!this.version(id, version)?.preview_path) return false;
      if (!this.transition(id, ["awaiting_review", "cancelled"], "queued")) return false;
      this.#db.prepare("UPDATE jobs SET approved = 'post', request = NULL, expects = NULL WHERE id = ?").run(id);
      return true;
    })();
  }

  setStage(id: number, stage: ApprovedStage): void {
    this.#db.prepare("UPDATE jobs SET approved = ? WHERE id = ?").run(stage, id);
  }

  /** The files are safe on the NAS. From here on, only the local ones are left to delete. */
  setArchived(id: number, path: string): void {
    this.#db.prepare("UPDATE jobs SET nas_path = ?, archived_path = ?, archived_version = current_version, approved = 'clean' WHERE id = ?").run(path, path, id);
  }

  /** Its files are back from the NAS, so it can get a new version. What was archived stays there. */
  reopen(id: number): boolean {
    return this.#db.transaction(() => {
      if (!this.transition(id, ["archived"], "awaiting_review")) return false;
      this.#db.prepare("UPDATE jobs SET nas_path = NULL, approved = NULL, request = NULL WHERE id = ?").run(id);
      return true;
    })();
  }

  /** A reopened video that nobody finished goes back to being archived, with what was approved before. */
  closeAgain(id: number, from: JobStatus): boolean {
    return this.#db.transaction(() => {
      if (!this.transition(id, [from], "archived")) return false;
      this.#db.prepare("UPDATE jobs SET nas_path = archived_path, approved = 'done', request = NULL, expects = NULL WHERE id = ?").run(id);
      return true;
    })();
  }

  versions(jobId: number): Version[] {
    return this.#db.prepare("SELECT * FROM versions WHERE job_id = ? ORDER BY version").all(jobId) as Version[];
  }

  all(): Job[] {
    return this.#db.prepare("SELECT * FROM jobs ORDER BY id").all() as Job[];
  }

  /** Remembers what was said, for "do that again". */
  addLine({ who, text }: Line): void {
    const { lastInsertRowid } = this.#db.prepare("INSERT INTO chat (who, text) VALUES (?, ?)").run(who, text);
    this.#db.prepare("DELETE FROM chat WHERE id <= ?").run(Number(lastInsertRowid) - CHAT_KEPT);
  }

  /** Oldest first. */
  lines(count: number): Line[] {
    return (this.#db.prepare("SELECT who, text FROM chat ORDER BY id DESC LIMIT ?").all(count) as Line[]).reverse();
  }

  addAsk(choice: string, jobId: number | null, state: string): number {
    return Number(this.#db.prepare("INSERT INTO asks (choice, job_id, state, created_at) VALUES (?, ?, ?, ?)").run(choice, jobId, state, now()).lastInsertRowid);
  }

  ask(id: number): Ask | undefined {
    return this.#db.prepare("SELECT * FROM asks WHERE id = ?").get(id) as Ask | undefined;
  }

  lastAsk(): Ask | undefined {
    return this.#db.prepare("SELECT * FROM asks ORDER BY id DESC LIMIT 1").get() as Ask | undefined;
  }

  /** Returns false if it was already answered. */
  closeAsk(id: number): boolean {
    return this.#db.prepare("UPDATE asks SET open = 0 WHERE id = ? AND open = 1").run(id).changes === 1;
  }

  /** For the library, which keeps its texts in the same database. */
  get db(): Database.Database {
    return this.#db;
  }

  /** Queues another look for lessons in an archived video's feedback. */
  learnAgain(id: number): boolean {
    return this.#db.transaction(() => {
      if (!this.transition(id, ["archived"], "queued")) return false;
      this.setStage(id, "learn");
      return true;
    })();
  }

  /** What the owner asked for after seeing a version, newest first. */
  feedback(): (Pick<Version, "job_id" | "version" | "kind" | "feedback_text"> & Pick<Job, "slug">)[] {
    return this.#db
      .prepare(
        `SELECT job_id, version, versions.kind, feedback_text, slug FROM versions JOIN jobs ON jobs.id = job_id
         WHERE versions.kind != 'initial' ORDER BY versions.created_at DESC`,
      )
      .all() as ReturnType<JobStore["feedback"]>;
  }

  addLesson(jobId: number, { section, rule, why }: Pick<Lesson, "section" | "rule" | "why">): void {
    this.#db
      .prepare("INSERT INTO lessons (job_id, section, rule, why, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(jobId, section, rule, why, now());
  }

  lesson(id: number): Lesson | undefined {
    return this.#db.prepare("SELECT * FROM lessons WHERE id = ?").get(id) as Lesson | undefined;
  }

  lessons(): Lesson[] {
    return this.#db.prepare("SELECT * FROM lessons ORDER BY id").all() as Lesson[];
  }

  /** Returns false if it was already answered. */
  answerLesson(id: number, from: Lesson["status"], to: Lesson["status"]): boolean {
    return this.#db.prepare("UPDATE lessons SET status = ? WHERE id = ? AND status = ?").run(to, id, from).changes === 1;
  }

  updateRequest(id: number, changes: Partial<Request>): void {
    const request = requestOf(this.get(id)!);
    if (!request) return;
    this.#db.prepare("UPDATE jobs SET request = ? WHERE id = ?").run(JSON.stringify({ ...request, ...changes }), id);
  }

  /**
   * Videos with local media that nobody has touched since then. Not scripts,
   * which have none, and not approved videos, which still have to be archived.
   */
  quiet(since: Date): Job[] {
    const idle: JobStatus[] = ["received", "awaiting_transcript", "awaiting_check", "awaiting_stats", "awaiting_look", "awaiting_review", "failed", "cancelled"];
    return this.#db
      .prepare(
        `SELECT * FROM jobs WHERE kind = 'video' AND approved IS NULL AND updated_at < ? AND status IN (${marks(idle)}) ORDER BY id`,
      )
      .all(since.toISOString(), ...idle) as Job[];
  }

  warn(id: number, time: Date): void {
    this.#db.prepare("UPDATE jobs SET warned_at = ? WHERE id = ?").run(time.toISOString(), id);
  }

  /** Counts as activity. Returns false if its media is already gone. */
  keep(id: number): boolean {
    return this.#db.prepare("UPDATE jobs SET updated_at = ?, warned_at = NULL WHERE id = ? AND status != 'abandoned'").run(now(), id).changes === 1;
  }

  setting(key: string): string | null {
    const row = this.#db.prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
    return row?.value ?? null;
  }

  set(key: string, value: string): void {
    this.#db.prepare("INSERT INTO settings VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value").run(key, value);
  }

  /** A consistent copy, even while the bot is writing. */
  async backup(path: string): Promise<void> {
    await this.#db.backup(path);
    const copy = new Database(path);
    try {
      if (copy.pragma("integrity_check", { simple: true }) !== "ok") throw new Error("the copy of the jobs database is damaged");
      copy.pragma("journal_mode = DELETE"); // so the one file is all of it
    } finally {
      copy.close();
    }
  }

  setSession(id: number, engine: string, sessionId: string): void {
    this.#db.prepare("UPDATE jobs SET engine = ?, session_id = ? WHERE id = ?").run(engine, sessionId, id);
  }

  version(jobId: number, version: number): Version | undefined {
    return this.#db.prepare("SELECT * FROM versions WHERE job_id = ? AND version = ?").get(jobId, version) as
      | Version
      | undefined;
  }

  /** Records a finished version, which settles the request it was made for. */
  addVersion(
    jobId: number,
    v: Pick<Version, "version" | "kind" | "feedback_text" | "git_commit" | "summary">,
    by?: Settings,
  ): void {
    this.#db.transaction(() => {
      this.#db
        .prepare(
          `INSERT INTO versions (job_id, version, kind, feedback_text, git_commit, summary, created_at, builder, model, effort)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(jobId, v.version, v.kind, v.feedback_text, v.git_commit, v.summary, now(), by?.builder ?? null, by?.model ?? null, by?.effort ?? null);
      this.#db.prepare("UPDATE jobs SET current_version = ?, request = NULL WHERE id = ?").run(v.version, jobId);
      this.set(fixKey(jobId), "");
    })();
  }

  setPreview(jobId: number, version: number, path: string): void {
    this.#db.prepare("UPDATE versions SET preview_path = ? WHERE job_id = ? AND version = ?").run(path, jobId, version);
  }

  /** Remembers a message that shows the job's work, so that replies to it can find the job. */
  addMessage(jobId: number, messageId: number): void {
    this.#db
      .prepare("UPDATE jobs SET preview_message_ids = json_insert(preview_message_ids, '$[#]', CAST(? AS INTEGER)) WHERE id = ?")
      .run(messageId, jobId);
  }

  close(): void {
    this.#db.close();
  }
}
