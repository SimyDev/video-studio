import type { Engine } from "./engine.ts";
import { slugify } from "./media.ts";

const MODEL = "claude-haiku-5-5";
export const FILLER = new Set(
  "a an the how what why when where which who whose does do did is are was be can could should would will to of and or for in on at with from by about your my our their its it that this they you we i much many get gets".split(" "),
);

/** The topic's first few words that mean something. */
export const plainName = (topic: string): string =>
  slugify(topic).split("-").filter((word) => !FILLER.has(word)).slice(0, 3).join("-") || "script";

/** "how a restaurant predicts how much food to prep" -> "restaurant-food-prep" */
export async function shortName(engine: Engine, topic: string): Promise<string> {
  try {
    const answer = await engine.run({
      prompt: `Give this video topic a short name for a file: 2 to 4 words, lowercase, joined by hyphens, with the words that best identify it. For example, "how a restaurant predicts how much food to prep" is restaurant-food-prep. Reply with only the name.\n\n<topic>\n${topic}\n</topic>`,
      model: MODEL,
      sessionId: null,
      access: "none",
      signal: AbortSignal.timeout(30_000),
      onSession() {},
    });
    const name = answer.trim().replaceAll("`", "");
    if (/^[a-z0-9]+(-[a-z0-9]+){0,4}$/.test(name) && name.length <= 40) return name;
  } catch {
    // A name isn't worth failing for. If the AI can't run, writing the script will say so.
  }
  return plainName(topic);
}
