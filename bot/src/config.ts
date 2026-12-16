import { homedir } from "node:os";
import { join } from "node:path";
import { type Defaults, loadDefaults } from "./builders.ts";
import { REPO } from "./command.ts";

export interface Config {
  botToken: string;
  allowedChatId: number;
  apiRoot: string;
  mediaDir: string;
  dbPath: string;
  repoDir: string;
  /** Where the NAS share is mounted. */
  nasPath: string;
  /** Filesystems that count as the NAS. A share that isn't mounted is a plain folder. */
  nasTypes?: string[];
  /** Warn below this much free space. */
  warnFreeGb: number;
  /** Don't start new jobs below this much. */
  minFreeGb: number;
  /** Which AI builds the videos, and how. Claude, if not given. */
  builders?: Defaults;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const botToken = env.BOT_TOKEN?.trim();
  if (!botToken) throw new Error("BOT_TOKEN is missing from .env");

  const chatId = env.ALLOWED_CHAT_ID?.trim() ?? "";
  if (!/^-?\d+$/.test(chatId)) {
    throw new Error(
      "ALLOWED_CHAT_ID is missing from .env or isn't a number. `npm run bot:chat-id` finds it.",
    );
  }

  return {
    botToken,
    allowedChatId: Number(chatId),
    apiRoot: env.TELEGRAM_API_ROOT?.trim() || "http://127.0.0.1:8081",
    mediaDir: env.VIDEO_MEDIA_DIR?.trim() || join(homedir(), "video-media"),
    dbPath: env.JOBS_DB_PATH?.trim() || join(homedir(), "video-data", "jobs.db"),
    repoDir: REPO,
    nasPath: env.NAS_ARCHIVE_PATH?.trim() || "/mnt/video-archive",
    warnFreeGb: Number(env.DISK_WARN_GB) || 30,
    minFreeGb: Number(env.DISK_STOP_GB) || 15,
    builders: loadDefaults(env),
  };
}
