// Started by the video-studio-nightly timer. Says something in Telegram only when there's a reason to.
import { Api, InlineKeyboard } from "grammy";
import { pathToFileURL } from "node:url";
import { backUpToNas, pushToGitHub } from "./backup.ts";
import { describe } from "./bot.ts";
import { abandonQuietJobs, deleteCaches } from "./cleanup.ts";
import { type Config, loadConfig } from "./config.ts";
import { JobStore } from "./jobs.ts";

export async function nightly(config: Config, store: JobStore, nasTypes?: string[]): Promise<void> {
  const api = new Api(config.botToken, { apiRoot: config.apiRoot });
  const problems: string[] = [];
  const attempt = async (name: string, work: () => Promise<unknown>) => {
    try {
      await work();
      console.log(`${name}: ok`);
    } catch (error) {
      const reason = describe(config, error).slice(0, 400);
      console.error(`${name}: ${reason}`);
      problems.push(`${name}: ${reason}`);
    }
  };

  // Backups first, so tonight's cleanup can't remove something that was never backed up.
  await attempt("GitHub backup", () => pushToGitHub(config.repoDir));
  await attempt("NAS backup", () => backUpToNas(store, config.repoDir, config.nasPath, nasTypes));
  if (problems.length === 0) store.set("last_backup", new Date().toISOString());

  await attempt("Cleanup", async () => {
    const { warned, deleted } = await abandonQuietJobs(store, config.repoDir);
    for (const job of warned) {
      await api.sendMessage(
        config.allowedChatId,
        `🧹 ${job.slug} has been quiet for 6 days. Tomorrow night I'll delete its recording and renders from the server. ${job.archived_path ? `v${job.archived_version} stays on the NAS.` : "They are not on the NAS."}`,
        { reply_markup: new InlineKeyboard().text("Keep it", `keep:${job.id}`) },
      );
    }
    if (deleted.length > 0) {
      await api.sendMessage(config.allowedChatId, `🧹 Deleted the recordings and renders of:\n${deleted.map((job) => job.slug).join("\n")}\n\nCode and notes are kept.`);
    }
    await deleteCaches(store, config.repoDir);
  });

  if (problems.length > 0) await api.sendMessage(config.allowedChatId, `⚠️ Tonight's housekeeping had a problem.\n\n${problems.join("\n\n")}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]!).href) {
  const config = loadConfig();
  const store = new JobStore(config.dbPath);
  await nightly(config, store);
  store.close();
}
