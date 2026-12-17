import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEFAULT_CHANNEL, filmPath } from "./channels.ts";
import { dayOf, shortDay } from "./dates.ts";
import { type Job, type JobStatus, type JobStore, takeOf } from "./jobs.ts";
import { slugify } from "./media.ts";
import { FILLER } from "./names.ts";
import { fetchFiles } from "./nas.ts";
import { scriptPath } from "./prompts.ts";
import { parsePost, parseScript } from "./script.ts";
import { formatDuration } from "./report.ts";
import { label } from "./status.ts";
import { readWords, transcriptText, type Word } from "./transcript.ts";

/** What can be searched about a video or script. */
export interface Texts {
  title: string;
  topic: string;
  /** The title it gets posted with, or the script's. */
  headline: string;
  post: string;
  transcript: string;
  script: string;
  look: string;
  feedback: string;
}
const COLUMNS = ["title", "topic", "headline", "post", "transcript", "script", "look", "feedback"] as const;

/** How far along a video is, the way someone would say it. */
export const STATES = {
  finished: ["archived"],
  in_progress: ["queued", "aligning", "checking_script", "checking_stats", "building", "rendering_preview", "writing", "approved", "rendering_final", "archiving", "learning", "waiting_for_nas"],
  waiting_for_me: ["awaiting_transcript", "awaiting_check", "awaiting_stats", "awaiting_look", "awaiting_review", "script_ready"],
  saved: ["received"],
  failed: ["failed"],
  cancelled: ["cancelled", "abandoned"],
} satisfies Record<string, JobStatus[]>;

/** Which videos someone means. Everything that's given has to match. */
export interface Filter {
  /** The exact folder name. Nothing else counts then. */
  slug?: string | null;
  words?: string | null;
  /** Days, as 2026-12-15. A video counts if it was made, changed or finished on one of them. */
  from?: string | null;
  to?: string | null;
  state?: keyof typeof STATES | null;
  look?: string | null;
  kind?: Job["kind"] | null;
  /** Only the newest of what matches. */
  latest?: boolean;
}

export interface Found {
  jobs: Job[];
  /** False if only some of the words were found, so these are guesses. */
  sure: boolean;
}

/** Says nothing about which video is meant. */
const EMPTY_WORDS = new Set("a an the my our that this one of on in for to about with and or s video videos film clip script scripts mascot".split(" "));

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "DoorDash dispatch · Dec 15" */
export function nameOf(job: Job): string {
  const title = job.title.replace(/\s+/g, " ").trim();
  const short = title.length > 38 ? `${title.slice(0, 37).trimEnd()}…` : title;
  return `${job.kind === "script" ? "Script: " : ""}${capital(short)} · ${shortDay(dayOf(job.created_at))}`;
}

/** Names for a list of buttons, told apart where two would look the same. */
export function namesOf(jobs: Job[]): string[] {
  const names = jobs.map(nameOf);
  return names.map((name, i) => (names.filter((other) => other === name).length > 1 ? `${name} (${jobs[i]!.slug.replace(/^[\d-]+_/, "").slice(-20)})` : name));
}

export class Library {
  #store: JobStore;
  #repo: string;
  #nasTypes: string[];

  constructor(store: JobStore, repo: string, nasTypes = ["cifs", "smb3"]) {
    this.#store = store;
    this.#repo = repo;
    this.#nasTypes = nasTypes;
  }

  texts(id: number): Texts | undefined {
    return this.#store.db.prepare(`SELECT ${COLUMNS.join(", ")} FROM library WHERE rowid = ?`).get(id) as Texts | undefined;
  }

  /** Reads what there is to find about a video. What's no longer on the server stays as it was. */
  async refresh(id: number): Promise<void> {
    const job = this.#store.get(id);
    if (!job) return;
    const read = (path: string) => readFile(join(this.#repo, path), "utf8").catch(() => null);
    const isScript = job.kind === "script";
    const post = isScript ? null : await read(`${filmPath(job)}/post.md`);
    const script = isScript ? await read(scriptPath(job)) : null;
    const transcript = isScript ? "" : await readWords(takeOf(job)).then(transcriptText, () => null);
    const feedback = this.#store.versions(id).map((version) => version.feedback_text ?? "").filter(Boolean).join("\n");
    this.#save(id, {
      title: job.title,
      topic: job.slug.replace(/^[\d-]+_(script-)?/, "").replaceAll("-", " "),
      look: job.look ?? "",
      feedback,
      ...(transcript !== null && { transcript }),
      ...(post !== null && { post: parsePost(post).text, headline: parsePost(post).title }),
      ...(script !== null && { script: parseScript(script).lines.join("\n\n"), headline: parseScript(script).title }),
    });
  }

  #save(id: number, changes: Partial<Texts>): void {
    const db = this.#store.db;
    db.transaction(() => {
      const row = { ...this.texts(id), ...changes };
      db.prepare("DELETE FROM library WHERE rowid = ?").run(id);
      db.prepare(`INSERT INTO library (rowid, ${COLUMNS.join(", ")}) VALUES (?, ${COLUMNS.map(() => "?").join(", ")})`).run(id, ...COLUMNS.map((name) => row[name] ?? ""));
    })();
  }

  /** For the start: brings everything up to date, and gets transcripts that are only on the NAS. */
  async refreshAll(): Promise<void> {
    for (const { id } of this.#store.all()) await this.refresh(id);
    for (const job of this.#store.all()) {
      if (!job.archived_path || this.texts(job.id)?.transcript) continue;
      const folder = await mkdtemp(join(tmpdir(), "words-"));
      const copy = join(folder, "words.json");
      try {
        await fetchFiles(this.#repo, this.#nasTypes, job.archived_path, { "words.json": copy });
        this.#save(job.id, { transcript: transcriptText(JSON.parse(await readFile(copy, "utf8")) as Word[]) });
      } finally {
        await rm(folder, { recursive: true, force: true });
      }
    }
  }

  /** Every day something happened to it: made, a new version, finished. */
  #days(job: Job): string[] {
    const moments = [job.created_at, ...this.#store.versions(job.id).map((version) => version.created_at)];
    if (job.status === "archived") moments.push(job.updated_at);
    return moments.map(dayOf);
  }

  #ranked(query: string): number[] {
    const weights = COLUMNS.map((name) => (name === "title" || name === "topic" || name === "headline" ? 10 : 1)).join(", ");
    return (this.#store.db.prepare(`SELECT rowid AS id FROM library WHERE library MATCH ? ORDER BY bm25(library, ${weights})`).all(query) as { id: number }[]).map((row) => row.id);
  }

  /**
   * Finds videos. `can` leaves out what the action is impossible for. With `wide`, videos that only
   * mention the words come after the ones that are about them. Without it, they only count if there's nothing better.
   */
  search(filter: Filter, can: (job: Job) => boolean = () => true, wide = false): Found {
    const pool = this.#store.all().filter(can);
    if (filter.slug) {
      const exact = pool.filter((job) => job.slug === filter.slug);
      if (exact.length > 0) return { jobs: exact, sure: true };
    }
    const [from, to] = [filter.from ?? filter.to, filter.to ?? filter.from];
    const states: JobStatus[] | null = filter.state ? STATES[filter.state] : null;
    const activity = (job: Job) => Math.max(...[job.created_at, ...this.#store.versions(job.id).map((v) => v.created_at)].map((time) => Date.parse(time)));
    const fits = pool
      .filter(
        (job) =>
          (!from || this.#days(job).some((day) => day >= from && day <= to!)) &&
          (!states || states.includes(job.status)) &&
          (!filter.look || job.look === filter.look) &&
          (!filter.kind || job.kind === filter.kind),
      )
      .sort((a, b) => activity(b) - activity(a) || b.id - a.id);
    const finish = (jobs: Job[], sure: boolean): Found => ({
      jobs: filter.latest ? [...jobs].sort((a, b) => activity(b) - activity(a)).slice(0, 1) : jobs,
      sure,
    });

    const words = (slugify(filter.slug ?? filter.words ?? "").replace(/^\d{4}-\d\d-\d\d-/, "").match(/[a-z0-9]+/g) ?? []).filter((word) => !EMPTY_WORDS.has(word));
    if (words.length === 0) return finish(fits, true);
    const byId = new Map(fits.map((job) => [job.id, job]));
    const pick = (query: string) => this.#ranked(query).flatMap((id) => byId.get(id) ?? []);
    const each = words.map((word) => `"${word}"*`);
    // "door dash" is also "doordash".
    const all = words.length > 1 ? `((${each.join(" AND ")}) OR "${words.join("")}"*)` : each[0]!;
    const about = pick(`{title topic headline} : ${all}`);
    if (about.length > 0 && !wide) return finish(about, true);
    const mentioned = pick(all);
    const both = [...about, ...mentioned.filter((job) => !about.includes(job))];
    if (both.length > 0) return finish(both, true);
    return finish(words.length > 1 ? pick(each.join(" OR ")) : [], false);
  }

  /**
   * A word in a message that names this video, but other videos just as well. Null if there's none, so it's
   * clear which one is meant. The AI sometimes picks one of several by itself, and this doesn't let it.
   */
  shared(slug: string, message: string): string | null {
    if (message.includes(slug)) return null;
    const names = (message.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((word) => word.length > 3 && !FILLER.has(word) && !EMPTY_WORDS.has(word));
    for (const word of names) {
      const about = this.search({ words: word }).jobs.filter((job) => slugify(job.title).includes(word));
      if (about.length > 1 && about.some((job) => job.slug === slug)) return word;
    }
    return null;
  }

  /** Everything about a video that a question can be about. */
  describe(job: Job): string {
    const texts = this.texts(job.id);
    const versions = this.#store.versions(job.id);
    const part = (name: string, text: string | null | undefined) => (text ? `${name}: ${text.slice(0, 3500)}` : "");
    return [
      `${nameOf(job)} (${job.slug})`,
      `kind: ${job.kind}`,
      job.channel === DEFAULT_CHANNEL ? "" : `channel: ${job.channel}`,
      `topic as I sent it: ${job.title}`,
      `status: ${label(job.status)}`,
      `sent on: ${dayOf(job.created_at)}`,
      `last activity: ${dayOf(job.updated_at)}`,
      part("look", texts?.look),
      job.kind === "script" && texts?.script ? `length: ${texts.script.split(/\s+/).length} words, about ${formatDuration((texts.script.split(/\s+/).length / 150) * 60)} at a normal pace` : "",
      job.duration_s ? `recording: ${Math.round(job.duration_s)} seconds` : "",
      job.archived_path ? `finished as v${job.archived_version}, on the NAS at ${job.archived_path}` : "",
      ...versions.map((v) => `v${v.version} on ${dayOf(v.created_at)}${v.feedback_text ? `, because I asked: ${v.feedback_text.slice(0, 500)}` : ""}`),
      part("what the newest version shows", versions.at(-1)?.summary),
      part("title to post it with", texts?.headline),
      part("text to post with it", texts?.post),
      part("what I say in it", texts?.transcript),
      part("script", texts?.script),
    ].filter(Boolean).join("\n");
  }
}
