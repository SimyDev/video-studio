import { spawn } from "node:child_process";
import { delimiter, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

export const REPO = fileURLToPath(new URL("../..", import.meta.url)).replace(/\/$/, "");
const VENV = join(REPO, ".venv");
export const PYTHON = join(VENV, "bin/python");

/**
 * The environment for everything the bot starts. The venv comes first on PATH,
 * so a plain `python3` (in the kit's docs, or typed by a headless AI run) is
 * the venv's too. Only the venv has the kit's packages and faster-whisper.
 */
export function kitEnv(): NodeJS.ProcessEnv {
  const path = [join(VENV, "bin"), process.env.PATH].filter(Boolean).join(delimiter);
  return { ...process.env, VIRTUAL_ENV: VENV, PATH: path };
}

/** The command ran and reported a failure. */
export class CommandError extends Error {
  code: number | null;
  constructor(message: string, code: number | null) {
    super(message);
    this.code = code;
  }
}

const KEEP = 4000;

export interface CommandOptions {
  signal: AbortSignal;
  cwd?: string;
  /** Defaults to kitEnv(). */
  env?: NodeJS.ProcessEnv;
  /** Gets each line of stdout, which then isn't part of error messages. */
  onLine?(line: string): void;
  /** On abort, ask the command to stop and give it this long before killing it. */
  graceMs?: number;
}

/**
 * Runs a command and resolves when it succeeds. Aborting kills the command and
 * everything it started (compiler, ffmpeg, ...), and waits until it's gone.
 */
export function runCommand(
  command: string,
  args: string[],
  options: CommandOptions,
): Promise<void> {
  return new Promise((resolve, reject) => {
    options.signal.throwIfAborted();
    // detached makes it the leader of its own process group, so the group can be killed.
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env ?? kitEnv(),
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    const keep = (chunk: Buffer) => (output = (output + chunk).slice(-KEEP));
    const { onLine } = options;
    if (onLine) createInterface({ input: child.stdout }).on("line", onLine);
    else child.stdout.on("data", keep);
    child.stderr.on("data", keep);

    let timer: NodeJS.Timeout | undefined;
    const signalAll = (name: NodeJS.Signals) => {
      try {
        if (child.pid) process.kill(-child.pid, name);
      } catch {
        // Already gone.
      }
    };
    const kill = () => {
      if (!options.graceMs) return signalAll("SIGKILL");
      signalAll("SIGTERM");
      timer = setTimeout(() => signalAll("SIGKILL"), options.graceMs);
    };
    options.signal.addEventListener("abort", kill, { once: true });

    child.on("error", (error) => {
      options.signal.removeEventListener("abort", kill);
      reject(error);
    });
    child.on("close", (code, killedBy) => {
      clearTimeout(timer);
      options.signal.removeEventListener("abort", kill);
      if (options.signal.aborted) reject(options.signal.reason);
      else if (code === 0) resolve();
      // The end of the output is where the actual error is.
      else reject(new CommandError(output.trim().slice(-450) || `${command} stopped (${killedBy ?? `code ${code}`})`, code));
    });
  });
}
