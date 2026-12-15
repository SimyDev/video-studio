import { type Job, type JobStatus, type JobStore, RUNNING } from "./jobs.ts";
import { slugify } from "./media.ts";
import { formatDuration } from "./report.ts";

const LABELS: Partial<Record<JobStatus, string>> = {
  aligning: "Aligning",
  building: "Building",
  rendering_preview: "Rendering preview",
};

export const label = (status: JobStatus): string => LABELS[status] ?? status.replaceAll("_", " ");

/** The job's one status message, which gets edited as the job moves along. */
export function statusText(job: Job): string {
  const position = RUNNING.indexOf(job.status);
  if (position >= 0) {
    const lines = RUNNING.map((status, i) => {
      const icon = i < position ? "✅" : i === position ? "⏳" : "▫️";
      return `${icon} ${label(status)}`;
    });
    return [job.slug, "", ...lines].join("\n");
  }
  switch (job.status) {
    case "queued":
      return `${job.slug}\n\n🕒 Waiting in the queue`;
    case "failed":
      return `${job.slug}\n\n❌ Failed`;
    case "cancelled":
      return `${job.slug}\n\n🚫 Cancelled`;
    case "received":
      // Only reached after the placeholder steps. Goes away in phase 5.
      return `${job.slug}\n\n✅ Test run finished. No video about your topic was made: that comes in phase 5. The recording is saved for later.`;
    default:
      return `${job.slug}\n\n${label(job.status)}`;
  }
}

const elapsed = (since: string) => formatDuration((Date.now() - Date.parse(since)) / 1000);

export function queueText(store: JobStore): string {
  const sections: string[] = [];
  const add = (heading: string, lines: string[]) => {
    if (lines.length > 0) sections.push([heading, ...lines].join("\n"));
  };
  add("Running", store.withStatus(...RUNNING).map((j) => `${j.slug} (${label(j.status)})`));
  add("Waiting", store.withStatus("queued").map((j, i) => `${i + 1}. ${j.slug}`));
  add("Saved for later", store.withStatus("received").map((j) => j.slug));
  add("Failed", store.withStatus("failed").map((j) => j.slug));
  return sections.join("\n\n") || "The queue is empty.";
}

export function currentText(store: JobStore): string {
  const [job] = store.withStatus(...RUNNING);
  const waiting = store.withStatus("queued").length;
  const now = job
    ? `${job.slug}\n${label(job.status)}, ${elapsed(job.updated_at)} so far`
    : "Nothing is running.";
  return `${now}\n\nWaiting: ${waiting}`;
}

/** Finds jobs by full slug, exact topic, or any part of the slug, in that order. */
export function findJobs(jobs: Job[], query: string): Job[] {
  const exact = jobs.filter((j) => j.slug === query.trim());
  if (exact.length > 0) return exact;
  const topic = slugify(query);
  if (!topic) return [];
  const sameTopic = jobs.filter((j) => j.slug.slice(j.slug.indexOf("_") + 1) === topic);
  return sameTopic.length > 0 ? sameTopic : jobs.filter((j) => j.slug.includes(topic));
}
