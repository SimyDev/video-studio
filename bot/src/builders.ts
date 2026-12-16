import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Job, Request } from "./jobs.ts";

/** The AIs that can build a video. */
export const BUILDERS = ["claude", "codex"] as const;
export type BuilderName = (typeof BUILDERS)[number];
export const EFFORTS = ["low", "medium", "high", "xhigh", "max"];

/** For first builds, redos, scripts and lessons. */
export const BIG_MODEL = "claude-opus-5-5";
/** For changes. */
export const SMALL_MODEL = "claude-sonnet-5-5";
const CODEX_MODEL = "gpt-6.3-astra";
const CODEX_EFFORT = "high";

/** What made something, or is about to. An effort of null is the CLI's own default. */
export interface Settings {
  builder: BuilderName;
  model: string;
  effort: string | null;
}

/** The defaults from .env. A model of null means that the bot picks one for the size of the job. */
export interface Defaults {
  builder: BuilderName;
  claude: { model: string | null; effort: string | null };
  codex: { model: string; effort: string };
}

const ALIASES: Record<string, BuilderName> = { claude: "claude", codex: "codex", astra: "codex" };

/** The models the Codex login can use, from the list that the CLI keeps. Null if there's no list. */
function codexModels(): string[] | null {
  try {
    const { models } = JSON.parse(readFileSync(join(homedir(), ".codex/models_cache.json"), "utf8")) as { models: { slug: string }[] };
    return models.length > 0 ? models.map(({ slug }) => slug) : null;
  } catch {
    return null;
  }
}

/** "opus-5-5" -> Claude's claude-opus-5-5, "gpt-6.3-astra" -> Codex's. Null if neither has it. */
export function findModel(name: string): { builder: BuilderName; model: string } | null {
  const model = name.toLowerCase();
  if (/^(claude-)?(opus|sonnet|haiku|fable)(-[\d-]*\d)?$/.test(model)) {
    // The CLI knows the plain names as aliases, but not "opus-5-5".
    return { builder: "claude", model: /\d/.test(model) && !model.startsWith("claude-") ? `claude-${model}` : /\d/.test(model) ? model : model.replace("claude-", "") };
  }
  const known = codexModels();
  return (known ? known.includes(model) : /^gpt-[\w.-]+$/.test(model)) ? { builder: "codex", model } : null;
}

export function loadDefaults(env: NodeJS.ProcessEnv): Defaults {
  const read = (name: string) => env[name]?.trim().toLowerCase() || null;
  const builder = read("BUILDER") ?? "claude";
  if (!Object.hasOwn(ALIASES, builder)) throw new Error(`BUILDER in .env is "${builder}". It has to be claude or codex.`);
  const model = (name: string, of: BuilderName) => {
    const value = read(name);
    const found = value ? findModel(value) : null;
    if (value && found?.builder !== of) throw new Error(`${name} in .env is "${value}", which isn't a model that ${of} has.`);
    return found?.model ?? null;
  };
  const effort = (name: string) => {
    const value = read(name);
    if (value && !EFFORTS.includes(value)) throw new Error(`${name} in .env is "${value}". It has to be one of ${EFFORTS.join(", ")}.`);
    return value;
  };
  return {
    builder: ALIASES[builder]!,
    claude: { model: model("CLAUDE_MODEL", "claude"), effort: effort("CLAUDE_EFFORT") },
    codex: { model: model("CODEX_MODEL", "codex") ?? CODEX_MODEL, effort: effort("CODEX_EFFORT") ?? CODEX_EFFORT },
  };
}

/** A video that came before there was a choice was made by Claude. */
export const builderOf = (job: Pick<Job, "engine">): BuilderName => (job.engine === "codex" ? "codex" : "claude");

/** What makes the job's next version. The builder is the job's own for good; tags only win from the defaults in .env. */
export function settingsFor(job: Pick<Job, "engine" | "model" | "effort" | "kind">, kind: Request["kind"] | undefined, defaults: Defaults): Settings {
  // Scripts are always Claude's: writing one needs to open web pages.
  // Nobody chose yet: what it would be if it started now.
  const builder = job.kind === "script" ? "claude" : job.engine === null ? defaults.builder : builderOf(job);
  const usual = defaults[builder];
  return { builder, model: job.model ?? usual.model ?? (kind === "change" ? SMALL_MODEL : BIG_MODEL), effort: job.effort ?? usual.effort };
}

export const BUILDER_TITLES: Record<BuilderName, string> = { claude: "Claude", codex: "Astra (Codex)" };
export const describeSettings = ({ builder, model, effort }: Settings): string =>
  `🤖 ${BUILDER_TITLES[builder]} · ${model} · ${effort ? `${effort} effort` : "default effort"}`;

/** For a button: "Claude", "Astra 6.3". */
export function shortTitle(builder: BuilderName, defaults: Defaults): string {
  if (builder === "claude") return "Claude";
  const [, number, name] = /^gpt-([\d.]+)-([a-z]+)$/.exec(defaults.codex.model) ?? [];
  return name ? `${name[0]!.toUpperCase()}${name.slice(1)} ${number}` : defaults.codex.model;
}

export interface AskedBuilder {
  /** The text without the tags. */
  text: string;
  builder: BuilderName | null;
  /** Models by the builder that has them. */
  models: Partial<Record<BuilderName, string>>;
  effort: string | null;
  compare: boolean;
  /** Tags that can't be followed, as sentences for the owner. */
  problems: string[];
}

const TAG = /(?<![^\s,;.(])#(?:(claude|codex|astra|compare)(?![\w-])|(model|effort)-([\w.-]*\w))/gi;

/** "doordash #astra #effort-high" -> doordash, codex, high. Other hashtags stay in the text. */
export function askedBuilder(text: string): AskedBuilder {
  const asked: AskedBuilder = { text, builder: null, models: {}, effort: null, compare: false, problems: [] };
  let found = false;
  const rest = text.replace(TAG, (_, plain: string | undefined, kind: string | undefined, value: string | undefined) => {
    found = true;
    const name = (plain ?? value!).toLowerCase();
    if (plain) {
      if (name === "compare") asked.compare = true;
      else asked.builder = ALIASES[name]!;
    } else if (kind!.toLowerCase() === "effort") {
      if (EFFORTS.includes(name)) asked.effort = name;
      else asked.problems.push(`I don't know the effort "${name}". It can be ${EFFORTS.join(", ")}.`);
    } else {
      const model = findModel(name);
      if (model) asked.models[model.builder] = model.model;
      else asked.problems.push(`I don't know a model called "${name}". Claude has opus, sonnet, haiku and fable, and Codex has ${(codexModels() ?? [CODEX_MODEL]).filter((m) => m.startsWith("gpt-")).join(", ")}.`);
    }
    return "";
  });
  if (found) asked.text = rest.replace(/[ \t]{2,}/g, " ").replace(/[ \t]+([,;.])/g, "$1").replace(/^[\s,;.]+|[\s,;]+$/g, "");
  return asked;
}

/** Settles a new video's tags: who builds it, with what. A model without a builder tag picks the builder that has it. An engine of null: the owner still has to choose. */
export function chooseBuilder(asked: AskedBuilder, defaults: Defaults): Pick<Job, "engine" | "model" | "effort"> & { twin: { model: string | null } | null; problems: string[] } {
  const problems = [...asked.problems];
  const { models, effort } = asked;
  // Claude's is the first of the two, and keeps the plain name.
  if (asked.compare) return { engine: "claude", model: models.claude ?? null, effort, twin: { model: models.codex ?? null }, problems };
  const [only, ...more] = Object.keys(models) as BuilderName[];
  const builder = asked.builder ?? (more.length > 0 ? defaults.builder : only);
  if (!builder) return { engine: null, model: null, effort, twin: null, problems };
  for (const other of BUILDERS) {
    if (other !== builder && models[other]) problems.push(`${models[other]} isn't one of ${BUILDER_TITLES[builder]}'s models, so I'm leaving it out.`);
  }
  return { engine: builder, model: models[builder] ?? null, effort, twin: null, problems };
}
