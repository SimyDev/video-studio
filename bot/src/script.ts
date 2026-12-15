export interface Script {
  title: string;
  /** The words to read aloud, one paragraph per shot. */
  lines: string[];
  factCheck: string;
}

/** Reads the parts of a script file that go into Telegram. The format is described in prompts.ts. */
export function parseScript(markdown: string): Script {
  const section = (name: string) =>
    markdown.split(/^## /m).find((part) => part.startsWith(`${name}\n`))?.slice(name.length).trim() ?? "";
  return {
    title: /^# (.+)$/m.exec(markdown)?.[1]?.trim() ?? "",
    lines: [...section("Script").matchAll(/^\*\*[^*]+\*\*:?[ \t]+(.+)$/gm)].map((match) => match[1]!.trim()),
    factCheck: section("Fact check").replaceAll("**", ""),
  };
}
