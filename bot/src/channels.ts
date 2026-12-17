import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO } from "./command.ts";
import type { Job } from "./jobs.ts";

/** A sports data service that answers in JSON. Off while base_url is empty or its key isn't in .env. */
export interface StatsApi {
  /** How it's named as the source, on screen and in the list of stats. */
  name: string;
  base_url: string;
  /** The name of the key in .env. Has to end in _API_KEY, which keeps it away from the AI. */
  key_env: string;
  key_header: string;
  key_prefix: string;
}

/** One file in channels/. What isn't there is the same for every channel. */
export interface Channel {
  name: string;
  title: string;
  /** Where its films are, inside the repo. Its house film is _house in there. */
  films: string;
  /** Where its videos go on the NAS, inside the share. Empty is the share itself. */
  archive: string;
  index: string;
  brief: string;
  preferences: string;
  /** The name of its own kit. Null means the 3D kit, and the owner can pick from its looks. */
  style: string | null;
  /** Every new video and redo gets a look of its own, which the owner picks from four stills. */
  pick_look?: boolean;
  /** For a channel with two kits: the one it uses until the owner says otherwise with /kit. See kits.ts. */
  kit?: "classic" | "hyper";
  host: string | null;
  end_card: { lines: string[]; seconds: number } | null;
  /** Null if its videos don't have to prove their numbers. */
  stats: { api: StatsApi } | null;
  sponsor: { disclosure: string; sponsors: Record<string, { name: string }> } | null;
}

export const DEFAULT_CHANNEL = "tech";
const FOLDER = join(REPO, "channels");

/** Reads the file every time, so a changed setting counts right away. */
export const channel = (name: string): Channel => JSON.parse(readFileSync(join(FOLDER, `${name}.json`), "utf8")) as Channel;

/** The default one first. */
export const channelNames = (): string[] =>
  readdirSync(FOLDER).filter((file) => file.endsWith(".json")).map((file) => file.slice(0, -5))
    .sort((a, b) => Number(b === DEFAULT_CHANNEL) - Number(a === DEFAULT_CHANNEL) || a.localeCompare(b));
export const channels = (): Channel[] => channelNames().map(channel);

export const channelOf = (job: Pick<Job, "channel">): Channel => channel(job.channel);
/** A video's film folder, inside the repo. */
export const filmPath = (job: Pick<Job, "channel" | "slug">): string => `${channelOf(job).films}/${job.slug}`;

const tidy = (text: string) => text.replace(/[ \t]{2,}/g, " ").replace(/^[\s,;.]+|[\s,;]+$/g, "");

/** "#sports who scored most?" or "/sports who scored most?" -> who scored most?, sports. Other hashtags stay in the text. */
export function askedChannel(text: string): { text: string; channel: string | null } {
  const names = channelNames().join("|");
  let found: string | null = null;
  const rest = text.replace(new RegExp(`(^/|(?<=^|\\s)#)(${names})(?![\\w-])`, "gi"), (_, _mark, name: string) => ((found = name.toLowerCase()), ""));
  return { text: found ? tidy(rest) : text, channel: found };
}

const SPONSOR = /[\s,;.(]*\bsponsor\s*:\s*["'“”]?([\p{L}\d_-]+)["'“”]?\)?/giu;
const NONE = new Set(["off", "none", "no"]);

/** "sponsor: example" in a caption or feedback. Undefined if it isn't mentioned, null if it's turned off. */
export function askedSponsor(text: string, from: Channel): { text: string; sponsor: string | null | undefined; unknown: string | null } {
  const name = [...text.matchAll(SPONSOR)].at(-1)?.[1]!.toLowerCase();
  if (name === undefined || !from.sponsor) return { text, sponsor: undefined, unknown: null };
  const known = Object.hasOwn(from.sponsor.sponsors, name);
  const rest = tidy(text.replace(SPONSOR, ""));
  return NONE.has(name) ? { text: rest, sponsor: null, unknown: null } : { text: rest, sponsor: known ? name : undefined, unknown: known ? null : name };
}
