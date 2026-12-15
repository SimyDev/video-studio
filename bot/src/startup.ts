import { readFile } from "node:fs/promises";
import { createServer } from "node:net";
import { uptime } from "node:os";
import type { JobStore } from "./jobs.ts";
import { RUNNING } from "./jobs.ts";

/** Two bots would share one job list and fight over Telegram's messages. The lock goes away with the process. */
export function onlyOne(name = "video-studio-bot"): Promise<void> {
  return new Promise((resolve, reject) => {
    const lock = createServer();
    lock.once("error", (error: NodeJS.ErrnoException) =>
      reject(error.code === "EADDRINUSE" ? new Error("The bot is already running. See: systemctl status video-studio-bot") : error),
    );
    // A leading zero byte makes it a Linux socket without a file, so nothing is left behind after a crash.
    lock.listen(`\0${name}`, () => {
      lock.unref();
      resolve();
    });
  });
}

const WINDOW_MS = 10 * 60_000;
/** More starts than this in ten minutes is a crash loop. */
const MANY = 4;

/**
 * What to say after a start, or null to stay quiet. Call it before the runner
 * requeues what was interrupted.
 */
export async function startMessage(store: JobStore, bootId?: string, now = Date.now()): Promise<string | null> {
  const boot = bootId ?? (await readFile("/proc/sys/kernel/random/boot_id", "utf8")).trim();
  const before = store.setting("boot_id");
  store.set("boot_id", boot);

  const starts = [...(JSON.parse(store.setting("starts") ?? "[]") as number[]).filter((time) => now - time < WINDOW_MS), now];
  store.set("starts", JSON.stringify(starts.slice(-MANY - 1)));
  if (starts.length > MANY) return null;
  if (starts.length === MANY) {
    return "⚠️ The bot keeps restarting, so I'll stop saying so for a while. On the server, look at: journalctl -u video-studio-bot -n 50";
  }

  const at = new Date(now - uptime() * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const reason =
    before === null ? "" : before === boot ? "\nOnly the bot restarted, not the server." : `\nThe server rebooted at ${at}.`;
  const interrupted = store.withStatus(...RUNNING).map((job) => `\nCarrying on with ${job.slug}.`).join("");
  return `🟢 Back online.${reason}${interrupted}`;
}
