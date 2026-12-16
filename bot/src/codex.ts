import { existsSync, mkdirSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { runCommand } from "./command.ts";
import { builderEnv, type Engine, type EngineRun, LoginError, SessionLostError, TIME_LIMIT_MS } from "./engine.ts";
import { log } from "./log.ts";

/** Things in the home folder that no command of Codex's may read. Its own login is one of them. */
const PRIVATE = [".ssh", "video-data", ".codex/auth.json", ".claude", ".claude.json", ".config/gh", ".docker", ".gnupg", ".netrc", ".git-credentials"];

/** What a film run has no use for. They're on by default, and some reach outside the sandbox. */
const OFF = ["apps", "hooks", "plugins", "browser_use", "in_app_browser", "computer_use", "image_generation", "multi_agent"];

const quoted = (text: string) => JSON.stringify(text); // also how TOML writes a string

/**
 * Codex's own workspace-write sandbox, as a permission profile. Plain
 * `--sandbox workspace-write` can't hide a file from its commands, and those
 * could then read the bot's .env. Only the film's folder can be written to,
 * without the paths in it that are read-only, and commands have no network.
 */
function profile(repo: string, folder: string, readOnly: string[]): string {
  const rules: [string, string][] = [
    [":root", "read"], [":slash_tmp", "read"],
    ...[join(repo, ".env"), ...PRIVATE.map((name) => join(homedir(), name))].filter(existsSync).map((path): [string, string] => [realpathSync(path), "deny"]),
    [folder, "write"],
    ...readOnly.map((path) => join(repo, path)).filter((path) => path.startsWith(`${folder}/`) && existsSync(path)).map((path): [string, string] => [path, "read"]),
  ];
  return `permissions.film={extends=":workspace",filesystem={${rules.map(([path, access]) => `${quoted(path)}=${quoted(access)}`).join(",")}},network={enabled=false}}`;
}

/** `exec resume` has no flags for the sandbox or the folder, so both go in as config, every time. */
export function codexArgs(repo: string, run: Pick<EngineRun, "prompt" | "model" | "effort" | "sessionId" | "folder" | "readOnly">): string[] {
  const config = [
    'approval_policy="never"',
    'default_permissions="film"',
    profile(repo, join(repo, run.folder!), run.readOnly ?? []),
    'web_search="live"',
    ...(run.effort ? [`model_reasoning_effort=${quoted(run.effort)}`] : []),
  ];
  return [
    "exec", ...(run.sessionId ? ["resume"] : []),
    // None of the owner's own settings: a typo in a key stops the run, instead of loosening the sandbox.
    "--json", "--strict-config", "--ignore-user-config", "--ignore-rules",
    "--model", run.model,
    ...config.flatMap((value) => ["-c", value]),
    ...OFF.flatMap((feature) => ["--disable", feature]),
    ...(run.sessionId ? [run.sessionId] : []),
    run.prompt,
  ];
}

export class CodexEngine implements Engine {
  name = "codex";
  #repo: string;
  #command: string;

  constructor(repo: string, command = "codex") {
    this.#repo = repo;
    this.#command = command;
  }

  async run(run: EngineRun): Promise<string> {
    // It has no equivalent for the other kinds of runs, and without a folder it could write anywhere in the repo.
    if (run.access !== "film" || !run.folder) throw new Error("Codex can only work on a film");
    const folder = join(this.#repo, run.folder);
    const temp = join(folder, "out", "tmp"); // the compiler needs one, and /tmp is read-only
    mkdirSync(temp, { recursive: true });

    let answer: string | undefined;
    let problem: string | undefined;
    let finished = false;
    const limit = AbortSignal.timeout(TIME_LIMIT_MS);
    const began = Date.now();
    const onLine = (line: string) => {
      if (!line.startsWith("{")) return;
      let event;
      try {
        event = JSON.parse(line);
      } catch {
        return;
      }
      if (event.type === "thread.started") run.onSession(event.thread_id);
      if (event.type === "item.completed" && event.item?.type === "agent_message") answer = event.item.text;
      if (event.type === "error") problem = event.message;
      if (event.type === "turn.failed") problem = event.error?.message ?? problem ?? "the AI stopped early";
      if (event.type === "turn.completed") finished = true;
    };
    let failure: unknown;
    try {
      await runCommand(this.#command, codexArgs(this.#repo, run), {
        cwd: folder,
        env: { ...builderEnv(), TMPDIR: temp },
        signal: AbortSignal.any([run.signal, limit]),
        // Its sandbox ends the commands in it when Codex itself is gone.
        graceMs: 10_000,
        onLine,
      });
    } catch (error) {
      if (limit.aborted && !run.signal.aborted) throw new Error("the AI was stopped after 3 hours");
      failure = error;
    }
    if (run.signal.aborted) throw run.signal.reason;
    if (finished && !failure) {
      log(`  AI finished: ${Math.round((Date.now() - began) / 60_000)} min`);
      return answer?.trim() ?? "";
    }
    if ((failure as NodeJS.ErrnoException | undefined)?.code === "ENOENT") throw new Error("Codex isn't installed on the server, or the bot can't find it.");
    const why = `${problem ?? ""} ${failure instanceof Error ? failure.message : ""}`;
    if (/no rollout found/i.test(why)) throw new SessionLostError();
    if (/not logged in|401 unauthorized|refresh token|sign in again|log ?in again/i.test(why)) {
      throw new LoginError("The server's Codex login has expired, or it was logged out.\n\nTo fix it, run this on the server:\ncodex login --device-auth\n\nThen tap Retry. The bot doesn't need a restart.", "Codex");
    }
    throw new Error(problem ?? (failure instanceof Error ? failure.message : "the AI stopped early"));
  }
}
