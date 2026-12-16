import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Settings, BUILDER_TITLES } from "./builders.ts";
import { DEFAULT_CHANNEL } from "./channels.ts";
import { dayOf } from "./dates.ts";
import type { Job, Request } from "./jobs.ts";

export const FEEDBACK_LOG = "memory/feedback-log.md";
const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

/** Writes a version down for an AI that can't write outside the film's folder. Once per version, also after a retry. */
export async function logVersion(repo: string, job: Job, version: number, request: Request | null, summary: string, by: Settings): Promise<void> {
  const path = join(repo, FEEDBACK_LOG);
  const lines = (await readFile(path, "utf8")).trimEnd().split("\n");
  const heading = `## ${job.slug}${job.channel === DEFAULT_CHANNEL ? "" : ` (${job.channel})`}`;
  const at = lines.indexOf(heading);
  const next = at < 0 ? -1 : lines.findIndex((line, i) => i > at && line.startsWith("## "));
  const end = next < 0 ? lines.length : next;
  if (at >= 0 && lines.slice(at, end).some((line) => line.includes(`, v${version}. `))) return;
  const wish = oneLine(request ? request.text : job.title);
  const asked = !request ? `"${wish}"` : `${request.kind === "redo" ? "a redo" : "a change"}${wish ? `: "${wish}"` : ", no reason given"}`;
  const entry = `- ${dayOf(new Date())}, v${version}. Asked for: ${asked}. ${BUILDER_TITLES[by.builder]} says: ${oneLine(summary) || "nothing"} Waiting for feedback.`;
  if (at < 0) lines.push("", heading, entry);
  else lines.splice(lines[end - 1] === "" ? end - 1 : end, 0, entry);
  await writeFile(path, `${lines.join("\n")}\n`);
}
