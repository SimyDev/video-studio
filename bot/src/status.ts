import { BUILDER_TITLES, builderOf } from "./builders.ts";
import { channelOf } from "./channels.ts";
import { type Job, type JobStatus, type JobStore, RUNNING, WAITING } from "./jobs.ts";
import { currentLooks, picksLook } from "./lookpick.ts";
import { slugify } from "./media.ts";
import { formatDuration } from "./report.ts";

const LABELS: Partial<Record<JobStatus, string>> = {
  aligning: "Cleaning up and transcribing",
  checking_script: "Checking the script file",
  checking_stats: "Checking the stats",
  making_looks: "Making ideas and looks to pick from",
  building: "Building",
  rendering_preview: "Rendering preview",
  writing: "Writing the script",
  approved: "Writing the post",
  rendering_final: "Rendering the final",
  archiving: "Saving to the NAS",
  learning: "Looking for lessons",
  awaiting_transcript: "check the transcript",
  awaiting_check: "confirm what the script wasn't sure about",
  awaiting_stats: "answer a question about the stats",
  awaiting_look: "pick an idea or a look",
  awaiting_review: "watch the preview",
  script_ready: "read the script",
};

export const label = (status: JobStatus): string => LABELS[status] ?? status.replaceAll("_", " ");

const STEPS = {
  script: ["writing"],
  video: ["aligning", "building", "rendering_preview"],
  with_stats: ["aligning", "checking_stats", "building", "rendering_preview"],
  approved: ["approved", "rendering_final", "archiving", "learning"],
} satisfies Record<string, JobStatus[]>;

/** The job's one status message, which gets edited as the job moves along. */
export function statusText(job: Job, statsCheck = true): string {
  let steps: JobStatus[] = STEPS[job.kind === "script" ? "script" : job.approved ? "approved" : channelOf(job).stats ? "with_stats" : "video"];
  // Only its first version is checked against the file.
  if (job.script && !job.approved && !job.request && job.current_version <= 1) steps = steps.toSpliced(1, 0, "checking_script");
  if (!job.approved && picksLook(job)) steps = steps.toSpliced(steps.indexOf("building"), 0, "making_looks");
  const position = steps.indexOf(job.status);
  const making = job.request ? job.current_version + 1 : job.current_version;
  const heading = making > 1 ? `${job.slug} v${making}` : job.slug;
  if (position >= 0) {
    const lines = steps.map((status, i) => {
      const icon = i < position ? "✅" : i === position ? "⏳" : "▫️";
      return status === "checking_stats" && !statsCheck ? "⏭️ Stats check is off" : `${icon} ${label(status)}${status === "building" && builderOf(job) !== "claude" ? ` with ${BUILDER_TITLES[builderOf(job)]}` : ""}`;
    });
    return [heading, "", ...lines].join("\n");
  }
  switch (job.status) {
    case "queued":
      return `${heading}\n\n🕒 Waiting in the queue`;
    case "failed":
      return `${job.slug}\n\n❌ Failed`;
    case "cancelled":
      return `${job.slug}\n\n🚫 Cancelled`;
    case "awaiting_transcript":
      return `${job.slug}\n\n📝 Waiting for you to check the transcript`;
    case "awaiting_check":
      return `${job.slug}\n\n❓ Waiting for you to confirm what the script wasn't sure about`;
    case "awaiting_stats":
      return `${job.slug}\n\n📊 Waiting for you to answer a question about the stats`;
    case "awaiting_look":
      return `${heading}\n\n🎨 Waiting for you to pick ${currentLooks(job)?.pitches?.length && !currentLooks(job)!.chosen ? "the ideas to draw" : "a look"}`;
    case "awaiting_review":
      return `${job.slug}\n\n👀 Preview v${job.current_version} is ready`;
    case "waiting_for_nas":
      return `${job.slug}\n\n🔌 Waiting for the NAS`;
    case "archived":
      return `${job.slug}\n\n📦 v${job.current_version} is on the NAS`;
    case "script_ready":
      return `${job.slug}\n\n📄 Script v${job.current_version} is ready`;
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
  add("Waiting for you", store.withStatus(...WAITING).map((j) => `${j.slug} (${label(j.status)})`));
  add("Waiting for the NAS", store.withStatus("waiting_for_nas").map((j) => j.slug));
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
