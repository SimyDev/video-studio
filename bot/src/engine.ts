import { kitEnv, runCommand } from "./command.ts";
import { log } from "./log.ts";

export interface EngineRun {
  prompt: string;
  model: string;
  /** Continue this session, or null to start one. */
  sessionId: string | null;
  signal: AbortSignal;
  /** Called as soon as the session exists, so an interrupted run can be continued. */
  onSession(sessionId: string): void;
}

/** An AI that works in the repo without anyone to ask. Claude Code today, Codex later. */
export interface Engine {
  name: string;
  /** Returns its closing message. Throws if the run fails. */
  run(run: EngineRun): Promise<string>;
}

/** The session to continue no longer exists. */
export class SessionLostError extends Error {}

const TIME_LIMIT_MS = 3 * 60 * 60 * 1000;

/** What a headless run may do without asking. Everything else is refused. */
export function claudeArgs(repo: string, run: Pick<EngineRun, "prompt" | "model" | "sessionId">): string[] {
  const python = ".venv/bin/python";
  return [
    "-p", run.prompt,
    ...(run.sessionId ? ["--resume", run.sessionId] : []),
    "--model", run.model,
    "--output-format", "stream-json", "--verbose",
    "--permission-mode", "dontAsk", "--permission-prompts", "none",
    // Only this repo's settings: none of the owner's own plugins, hooks or connected accounts.
    "--setting-sources", "project", "--strict-mcp-config",
    "--tools", "Bash,Read,Edit,Write,Skill,WebSearch",
    "--allowedTools",
    `Edit(/${repo}/videos/**)`, `Edit(/${repo}/memory/feedback-log.md)`,
    `Bash(${python} *)`, `Bash(../../${python} *)`, `Bash(${repo}/${python} *)`,
    "Bash(ffmpeg *)", "Bash(ffprobe *)", `Bash(git -C ${repo} add *)`, `Bash(git -C ${repo} commit *)`,
    "Skill", "WebSearch",
    "--disallowedTools", `Read(/${repo}/.env)`,
  ];
}

/** The bot's secrets stay with the bot. An API key would bill credits instead of the subscription. */
export function claudeEnv(): NodeJS.ProcessEnv {
  const env = kitEnv();
  for (const name of Object.keys(env)) {
    const isClaudes = /^(CLAUDE|ANTHROPIC)/.test(name) && name !== "CLAUDE_CODE_OAUTH_TOKEN";
    if (isClaudes || /^(BOT_TOKEN|ALLOWED_CHAT_ID|TELEGRAM_|NAS_)/.test(name)) delete env[name];
  }
  // An empty line in .env would hide the machine's own login.
  if (!env.CLAUDE_CODE_OAUTH_TOKEN?.trim()) delete env.CLAUDE_CODE_OAUTH_TOKEN;
  return {
    ...env,
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1", // memory/ in the repo is the only memory, and changes to it are confirmed
    CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: "1",
    BASH_DEFAULT_TIMEOUT_MS: "600000",
    PYTHONDONTWRITEBYTECODE: "1",
  };
}

interface ResultMessage {
  is_error: boolean;
  result?: string;
  subtype: string;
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
      if (message.type === "result") result = message;
    };
    let failure: unknown;
    try {
      await runCommand(this.#command, claudeArgs(this.#repo, run), {
        cwd: this.#repo,
        env: claudeEnv(),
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
      log(`  AI finished: ${result.num_turns} turns, ${Math.round(result.duration_ms / 60_000)} min`);
      return result.result?.trim() ?? "";
    }
    // The result says what happened (usage limit, not logged in, ...) better than the exit code does.
    throw new Error(result?.result || (failure instanceof Error ? failure.message : `the AI stopped early (${result?.subtype ?? "no result"})`));
  }
}
