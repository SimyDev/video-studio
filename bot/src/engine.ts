import { existsSync, readdirSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { channels } from "./channels.ts";
import { kitEnv, runCommand } from "./command.ts";
import { log } from "./log.ts";
import { STYLES } from "./styles.ts";

export interface EngineRun {
  prompt: string;
  model: string;
  /** How hard the AI thinks. Its CLI's own default if there's none. */
  effort?: string | null;
  /** Continue this session, or null to start one. */
  sessionId: string | null;
  /** What the run may touch. */
  access: "film" | "stats" | "script" | "post" | "none";
  /** The film's folder, inside the repo. The only place where Codex can write. */
  folder?: string;
  /** Paths inside the repo that nothing it starts can change. */
  readOnly?: string[];
  /** For a quick question: what the AI is, instead of a coding agent, and the JSON it has to answer with. Nothing is kept of it. */
  form?: { system: string; schema: object };
  signal: AbortSignal;
  /** Called as soon as the session exists, so an interrupted run can be continued. */
  onSession(sessionId: string): void;
}

/** An AI that works in the repo without anyone to ask. Claude Code here, Codex in codex.ts. */
export interface Engine {
  name: string;
  /** Returns its closing message. Throws if the run fails. */
  run(run: EngineRun): Promise<string>;
}

/** The session to continue no longer exists. */
export class SessionLostError extends Error {}

/** The AI can't log in. The message says what to run. */
export class LoginError extends Error {
  who: string;
  constructor(message: string, who = "Claude") {
    super(message);
    this.who = who;
  }
}

function loginError(): LoginError {
  return new LoginError(
    process.env.CLAUDE_CODE_OAUTH_TOKEN?.trim()
      ? "The CLAUDE_CODE_OAUTH_TOKEN in .env was rejected. It has expired, or it isn't the whole token (a real one starts with sk-ant-oat01-).\n\nTo fix it, on the server:\n1. Run: claude setup-token\n2. Put the token it prints at the end in .env, not the code from the browser\n3. Restart the bot\n\nThen tap Retry."
      : "The server's Claude login has expired, or it was logged out.\n\nTo fix it, run this on the server:\nclaude auth login\n\nThen tap Retry. The bot doesn't need a restart.",
  );
}

export const TIME_LIMIT_MS = 3 * 60 * 60 * 1000;

/** What a headless run may do without asking. Everything else is refused. */
function permissions(repo: string, access: EngineRun["access"]): { tools: string; allowed: string[] } {
  if (access === "none") return { tools: "", allowed: [] };
  if (access === "post") {
    return { tools: "Read,Edit,Write", allowed: [`Edit(/${repo}/videos/*/post.md)`, `Edit(/${repo}/videos/index.md)`, `Edit(/${repo}/videos/*/*/post.md)`, `Edit(/${repo}/videos/*/index.md)`] };
  }
  // It can read the source files, and write down what it found in them.
  if (access === "stats") return { tools: "Read,Edit,Write", allowed: [`Edit(/${repo}/videos/*/*/data/stats.json)`] };
  if (access === "script") {
    // It reads pages from the internet, so it can't run anything.
    return {
      tools: "Read,Edit,Write,Skill,WebSearch,WebFetch",
      allowed: [`Edit(/${repo}/videos/_scripts/**)`, "Skill", "WebSearch", "WebFetch"],
    };
  }
  const python = ".venv/bin/python";
  // Claude Code allows plain read-only commands by itself, but not git with -C.
  const readGit = ["status", "log", "diff", "show", "ls-files", "rev-parse", "blame"].flatMap((verb) =>
    [`git -C ${repo} ${verb}`, `git ${verb}`].flatMap((command) => [`Bash(${command})`, `Bash(${command} *)`]),
  );
  return {
    tools: "Bash,Read,Edit,Write,Skill,WebSearch",
    allowed: [
      `Edit(/${repo}/videos/**)`, `Edit(/${repo}/memory/feedback-log.md)`,
      `Bash(${python} *)`, `Bash(../../${python} *)`, `Bash(../../../${python} *)`, `Bash(${repo}/${python} *)`,
      "Bash(ffmpeg *)", "Bash(ffprobe *)", `Bash(git -C ${repo} add *)`, `Bash(git -C ${repo} commit *)`, ...readGit,
      "Skill", "WebSearch",
    ],
  };
}

export function claudeArgs(
  repo: string,
  run: Pick<EngineRun, "prompt" | "model" | "effort" | "sessionId" | "access" | "form">,
): string[] {
  const { tools, allowed } = permissions(repo, run.access);
  return [
    "-p", run.prompt,
    ...(run.sessionId ? ["--resume", run.sessionId, "--allow-account-switch"] : []),
    "--model", run.model,
    ...(run.effort ? ["--effort", run.effort] : []),
    ...(run.form ? ["--system-prompt", run.form.system, "--json-schema", JSON.stringify(run.form.schema), "--no-session-persistence"] : []),
    "--output-format", "stream-json", "--verbose",
    "--permission-mode", "dontAsk", "--permission-prompts", "none",
    // Only this repo's settings: none of the owner's own plugins, hooks or connected accounts.
    "--setting-sources", "project", "--strict-mcp-config",
    "--tools", tools,
    "--allowedTools", ...allowed,
    "--disallowedTools", `Edit(/${repo}/videos/_house*/**)`, ...(run.access === "film" ? [`Edit(/${repo}/videos/*/_house*/**)`] : []), "Bash(git * --output*)", "Bash(*.env)", "Bash(*.env *)",
  ];
}

/**
 * Wraps a command so that, for it and everything it starts, the house films and
 * saved styles (and the recorder in hyper/) are read-only and the secrets are out of reach: .env, SSH keys, the Bot API
 * server's folder (named after the bot's token), and the environment of other
 * processes, like the bot's. Permission rules alone can't stop a Python
 * script. A rule against reading .env also makes Claude Code refuse every
 * harmless read after a `cd`.
 */
export function sandboxed(repo: string, command: string, args: string[], readOnly: string[] = []): [string, string[]] {
  const houses = channels().map(({ films }) => join(repo, films)).filter(existsSync)
    .flatMap((films) => readdirSync(films).filter((name) => name.startsWith("_house")).map((name) => join(films, name)));
  houses.push(...[STYLES, "hyper", ...readOnly].map((path) => join(repo, path)).filter(existsSync));
  houses.push(...[join(homedir(), ".cache/hyperframes")].filter(existsSync));
  const secrets = join(repo, ".env");
  const hidden = existsSync(secrets) ? ["--ro-bind", "/dev/null", secrets] : [];
  for (const name of [".ssh", "video-data"]) {
    const path = join(homedir(), name);
    if (existsSync(path)) hidden.push("--tmpfs", path);
  }
  return ["bwrap", ["--dev-bind", "/", "/", "--unshare-pid", "--proc", "/proc", ...houses.flatMap((path) => ["--ro-bind", path, path]), ...hidden, "--", command, ...args]];
}

/** The bot's secrets stay with the bot. An API key would bill credits instead of the subscription. */
export function builderEnv(): NodeJS.ProcessEnv {
  const env = kitEnv();
  for (const name of Object.keys(env)) {
    if (/^(CLAUDE|ANTHROPIC|CODEX|OPENAI|BOT_TOKEN|ALLOWED_CHAT_ID|TELEGRAM_|NAS_)|_API_KEY$/.test(name)) delete env[name];
  }
  return { ...env, PYTHONDONTWRITEBYTECODE: "1" };
}

/**
 * The browser that draws the hyper kit's films, or nothing without that kit. HyperFrames makes sure that no other account
 * could have changed it, which can't be done inside a sandbox: there, all of the system's folders seem to be someone
 * else's. So it's done here, and the AI gets the path, to a folder it can't change.
 */
export async function browserEnv(repo: string, signal: AbortSignal): Promise<NodeJS.ProcessEnv> {
  const tool = join(repo, "hyper/node_modules/.bin/hyperframes");
  if (process.env.HYPER_BROWSER || !existsSync(tool)) return {};
  let path = "";
  await runCommand(tool, ["browser", "path"], {
    cwd: tmpdir(), // it reads a .env where it runs
    env: { PATH: process.env.PATH, HOME: homedir(), HYPERFRAMES_NO_TELEMETRY: "1", DO_NOT_TRACK: "1" },
    signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)]),
    onLine: (line) => { if (line.startsWith("/")) path = line.trim(); },
  }).catch((error) => {
    signal.throwIfAborted();
    log(`  The hyper kit has no browser: ${error instanceof Error ? error.message : error}`);
  });
  return path ? { HYPER_BROWSER: path } : {};
}

export function claudeEnv(): NodeJS.ProcessEnv {
  const env = builderEnv();
  // An empty line in .env would hide the machine's own login.
  const token = process.env.CLAUDE_CODE_OAUTH_TOKEN;
  if (token?.trim()) env.CLAUDE_CODE_OAUTH_TOKEN = token;
  return {
    ...env,
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1", // memory/ in the repo is the only memory, and changes to it are confirmed
    CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: "1",
    BASH_DEFAULT_TIMEOUT_MS: "600000",
  };
}

interface ResultMessage {
  is_error: boolean;
  result?: string;
  subtype: string;
  structured_output?: unknown;
  num_turns: number;
  duration_ms: number;
  permission_denials?: { tool_name: string; tool_input: { command?: string; file_path?: string } }[];
}

export class ClaudeEngine implements Engine {
  name = "claude";
  #repo: string;
  #command: string;

  constructor(repo: string, command = "claude") {
    this.#repo = repo;
    this.#command = command;
  }

  async run(run: EngineRun): Promise<string> {
    let result: ResultMessage | undefined;
    let loggedOut = false;
    const limit = AbortSignal.timeout(TIME_LIMIT_MS);
    const onLine = (line: string) => {
      if (!line.startsWith("{")) return;
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        return;
      }
      if (message.type === "system" && message.subtype === "init") run.onSession(message.session_id);
      if (message.type === "assistant" && message.error === "authentication_failed") loggedOut = true;
      if (message.type === "result") result = message;
    };
    let failure: unknown;
    try {
      const browser = run.access === "film" ? await browserEnv(this.#repo, run.signal) : {};
      const [command, args] = sandboxed(this.#repo, this.#command, claudeArgs(this.#repo, run), run.readOnly);
      await runCommand(command, args, {
        // In the repo it would read CLAUDE.md first, which is about building videos.
        cwd: run.form ? "/" : this.#repo,
        env: { ...claudeEnv(), ...browser },
        signal: AbortSignal.any([run.signal, limit]),
        // Claude Code stops its own commands when it's asked to end.
        graceMs: 10_000,
        onLine,
      });
    } catch (error) {
      if (limit.aborted && !run.signal.aborted) throw new Error("the AI was stopped after 3 hours");
      failure = error;
    }
    if (run.signal.aborted) throw run.signal.reason;
    for (const { tool_name, tool_input } of result?.permission_denials ?? []) {
      log(`  AI was refused: ${tool_name} ${tool_input.command ?? tool_input.file_path ?? ""}`);
    }
    if (failure && /No conversation found/i.test(`${failure} ${result?.result ?? ""}`)) throw new SessionLostError();
    if (result && !result.is_error && !failure) {
      if (run.form) {
        if (!result.structured_output) throw new Error("the AI's answer wasn't the JSON it was asked for");
        return JSON.stringify(result.structured_output);
      }
      log(`  AI finished: ${result.num_turns} turns, ${Math.round(result.duration_ms / 60_000)} min`);
      return result.result?.trim() ?? "";
    }
    if (loggedOut) throw loginError();
    // The result says what happened (a usage limit, for example) better than the exit code does.
    throw new Error(result?.result || (failure instanceof Error ? failure.message : `the AI stopped early (${result?.subtype ?? "no result"})`));
  }
}
