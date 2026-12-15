import { mkdir, rm, statfs } from "node:fs/promises";
import { isAbsolute, join, parse } from "node:path";
import { Bot, type Context } from "grammy";
import type { Config } from "./config.ts";
import { createJobDir, looksLikeAudio, makeSlug, moveFile, safeExtension } from "./media.ts";
import { NotAudioError, probeAudio } from "./probe.ts";
import { formatReport } from "./report.ts";

const HELP =
  "Send me a voiceover as a file, with the topic as the caption.\n\n/disk shows free space.";

interface IncomingFile {
  file_id: string;
  file_name?: string;
  mime_type?: string;
}

export function createBot(config: Config): Bot {
  const bot = new Bot(config.botToken, { client: { apiRoot: config.apiRoot } });

  // Everything below this line only runs for the allowed chat.
  bot.use(async (ctx, next) => {
    if (ctx.chat?.id === config.allowedChatId) await next();
  });

  bot.command(["start", "help"], (ctx) => ctx.reply(HELP));

  bot.command("disk", async (ctx) => {
    await mkdir(config.mediaDir, { recursive: true });
    const { bavail, blocks, bsize } = await statfs(config.mediaDir);
    const gb = (count: number) => ((count * bsize) / 1e9).toFixed(1);
    const percent = Math.round((bavail / blocks) * 100);
    await ctx.reply(`Free: ${gb(bavail)} GB of ${gb(blocks)} GB (${percent}%)`);
  });

  bot.on("message:voice", (ctx) =>
    ctx.reply(
      "That's a Telegram voice note, which is compressed. Please record in a recorder app and send the original file instead (📎 → File).",
    ),
  );

  bot.on("message:audio", (ctx) => receiveVoiceover(ctx, ctx.message.audio));

  bot.on("message:document", async (ctx) => {
    if (looksLikeAudio(ctx.message.document)) {
      await receiveVoiceover(ctx, ctx.message.document);
    } else {
      await ctx.reply("That doesn't look like an audio file. WAV or FLAC works best.");
    }
  });

  bot.on("message", (ctx) => ctx.reply(HELP));

  async function receiveVoiceover(ctx: Context, file: IncomingFile): Promise<void> {
    let dir: string | undefined;
    try {
      await ctx.replyWithChatAction("typing");

      // The local Bot API server downloads the file, then returns its path on disk.
      const { file_path: source } = await ctx.api.getFile(file.file_id);
      if (!source || !isAbsolute(source)) {
        throw new Error("the Bot API server isn't running in --local mode");
      }

      const topic = ctx.message?.caption?.trim() || parse(file.file_name ?? "").name;
      const job = await createJobDir(config.mediaDir, makeSlug(topic));
      dir = job.dir;

      const extension = safeExtension(file.file_name) || safeExtension(source) || "audio";
      const voiceover = join(dir, `voiceover.${extension}`);
      await moveFile(source, voiceover);

      const info = await probeAudio(voiceover);
      await ctx.reply(formatReport(job.slug, info));
    } catch (error) {
      if (error instanceof NotAudioError) {
        // Not a usable recording, so don't leave it on disk.
        if (dir) await rm(dir, { recursive: true, force: true });
        await ctx.reply("I couldn't read any audio in that file. Please check it and send it again.");
        return;
      }
      logError(config, error);
      const where = dir ? ` Anything already saved is in ${dir}.` : "";
      await ctx.reply(`Something went wrong: ${describe(config, error)}.${where}`);
    }
  }

  bot.catch(({ error }) => logError(config, error));

  return bot;
}

/** The Bot API server's file paths contain the bot token, so strip it from errors. */
export function describe(config: Config, error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replaceAll(config.botToken, "<token>");
}

function logError(config: Config, error: unknown): void {
  console.error(new Date().toISOString(), describe(config, error));
}
