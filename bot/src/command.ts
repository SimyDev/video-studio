import { spawn } from "node:child_process";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO = fileURLToPath(new URL("../..", import.meta.url));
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

const KEEP = 4000;

/**
 * Runs a command and resolves when it succeeds. Aborting kills the command and
 * everything it started (compiler, ffmpeg, ...), and waits until it's gone.
 */
export function runCommand(
  command: string,
  args: string[],
  options: { signal: AbortSignal; cwd?: string },
): Promise<void> {
  return new Promise((resolve, reject) => {
    options.signal.throwIfAborted();
    // detached makes it the leader of its own process group, so the group can be killed.
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: kitEnv(),
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    const keep = (chunk: Buffer) => (output = (output + chunk).slice(-KEEP));
    child.stdout.on("data", keep);
    child.stderr.on("data", keep);

    const kill = () => {
      try {
        if (child.pid) process.kill(-child.pid, "SIGKILL");
      } catch {
        // Already gone.
      }
    };
    options.signal.addEventListener("abort", kill, { once: true });

    child.on("error", (error) => {
      options.signal.removeEventListener("abort", kill);
      reject(error);
    });
    child.on("close", (code, killedBy) => {
      options.signal.removeEventListener("abort", kill);
      if (options.signal.aborted) reject(options.signal.reason);
      else if (code === 0) resolve();
      // The end of the output is where the actual error is.
      else reject(new Error(output.trim().slice(-450) || `${command} stopped (${killedBy ?? `code ${code}`})`));
    });
  });
}
