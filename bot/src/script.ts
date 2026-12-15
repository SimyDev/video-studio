export interface Script {
  title: string;
  /** The words to read aloud, one paragraph per shot. */
  lines: string[];
  factCheck: string;
}

const titleOf = (markdown: string) => /^# (.+)$/m.exec(markdown)?.[1]?.trim() ?? "";
const sectionOf = (markdown: string, name: string) =>
  markdown.split(/^## /m).find((part) => part.startsWith(`${name}\n`))?.slice(name.length).trim() ?? "";

export interface Post {
  title: string;
  /** Caption and hashtags, as they get posted. */
  text: string;
  /** "On: …" or "Off: …", or empty if it isn't decided. */
  aiLabel: string;
  /** What to check before posting. */
  notes: string;
}

/** Reads a video's post.md. The format is described in prompts.ts. */
export function parsePost(markdown: string): Post {
  return {
    title: titleOf(markdown),
    text: [sectionOf(markdown, "Caption"), sectionOf(markdown, "Hashtags")].filter(Boolean).join("\n\n"),
    aiLabel: /^(On|Off): .+/.exec(sectionOf(markdown, "AI label"))?.[0] ?? "",
    notes: sectionOf(markdown, "Before posting"),
  };
}

/** Reads the parts of a script file that go into Telegram. The format is described in prompts.ts. */
export function parseScript(markdown: string): Script {
  const section = (name: string) => sectionOf(markdown, name);
  return {
    title: titleOf(markdown),
    lines: [...section("Script").matchAll(/^\*\*[^*]+\*\*:?[ \t]+(.+)$/gm)].map((match) => match[1]!.trim()),
    factCheck: section("Fact check").replaceAll("**", ""),
  };
}
