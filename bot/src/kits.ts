import { existsSync } from "node:fs";
import { join } from "node:path";
import { type Channel, channelOf, filmPath } from "./channels.ts";
import { type Job, type JobStore, requestOf } from "./jobs.ts";
import { currentLooks, picksLook } from "./lookpick.ts";
import { askedStyle, STYLES } from "./styles.ts";

/**
 * The sports channel can draw its films in two ways. Classic is the first kit: flat shapes and charts, drawn by Python.
 * Hyper draws in a browser, with light, texture and a camera, the way HyperFrames does. The owner's setting decides for new videos and
 * redos. A film stays in the kit it was made with, so switching back never breaks one.
 */
export type Kit = "classic" | "hyper";
export const KITS: Kit[] = ["hyper", "classic"];

const key = ({ name }: Channel) => `kit:${name}`;

/** Null for a channel that has only one kit. */
export function chosenKit(store: JobStore, of: Channel): Kit | null {
  if (!of.kit) return null;
  const set = store.setting(key(of));
  return KITS.find((kit) => kit === set) ?? of.kit;
}
export const chooseKit = (store: JobStore, of: Channel, kit: Kit): void => store.set(key(of), kit);

/** A hyper film is drawn by its world.js. Classic ones have none. */
export const kitIn = (folder: string): Kit => (existsSync(join(folder, "world.js")) ? "hyper" : "classic");

export const houseIn = ({ films }: Channel, kit: Kit | null): string => `${films}/_house${kit === "hyper" ? "-hyper" : ""}`;

/** The kit that a job's next version is made with, or is being made with. */
export function nextKit(store: JobStore, repo: string, job: Job): Kit | null {
  const of = channelOf(job);
  const chosen = chosenKit(store, of);
  if (!chosen) return null;
  // Codex's sandbox doesn't let a browser start, so its films are classic, and so are both films of a #compare.
  const usual = job.engine === "codex" || job.compare ? "classic" : chosen;
  const film = join(repo, filmPath(job));
  const request = requestOf(job);
  if (request?.kind === "change" || (!request && existsSync(join(film, "film.py")))) return kitIn(film);
  // A pick is code for one of the two, also if the setting was changed while it waited.
  const looks = picksLook(job, repo) ? currentLooks(job) : null;
  if (looks?.pitches && looks.pitches.length > 0) return "hyper"; // only hyper films get a storyboard
  if (looks && looks.looks.length > 0) return kitIn(join(film, looks.folder, "a"));
  const style = request ? askedStyle(repo, request.text).style?.name : job.style;
  return style ? kitIn(join(repo, STYLES, style, "files")) : usual;
}
