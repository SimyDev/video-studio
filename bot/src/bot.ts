import { mkdir, rm, statfs } from "node:fs/promises";
import { isAbsolute, join, parse } from "node:path";
import { Bot, type CommandContext, type Context, GrammyError, InlineKeyboard, InputFile } from "grammy";
import type { Config } from "./config.ts";
import { CANCELLABLE, type Job, type JobStatus, type JobStore, RUNNING, STARTABLE } from "./jobs.ts";
import { LoginError } from "./engine.ts";
import { commitPaths } from "./git.ts";
import { addToGlossary, findNames, GLOSSARY } from "./glossary.ts";
import { describeUpdate, isNotModified, log, logReplies } from "./log.ts";
import { createJobDir, looksLikeAudio, makeSlug, moveFile, safeExtension } from "./media.ts";
import { NotAudioError, probeAudio } from "./probe.ts";
import { formatReport } from "./report.ts";
import { Runner } from "./runner.ts";
import { currentText, findJobs, label, queueText, statusText } from "./status.ts";
import { STATUS_AFTER_STEPS, type Step } from "./steps.ts";
import { correctWords, readWords, transcriptText, writeWords } from "./transcript.ts";

/** Everything the bot can be told. /help and Telegram's command menu are both made from this list. */
interface Command {
  name: string;
  /** What can follow it, for /help. */
  args?: string;
  /** One line. */
  does: string;
  run(ctx: CommandContext<Context>): unknown;
}

interface IncomingFile {
  file_id: string;
  file_name?: string;
  mime_type?: string;
}

/** Telegram's limit for one message is 4096 characters. */
const MAX_EDIT = 4000;
/** Below this share of matching words, a text can't be a correction of the transcript. */
const MIN_KEPT = 0.5;

function splitText(text: string): string[] {
  return text.match(/[^]{1,4000}(?=\s|$)/g)?.map((part) => part.trim()) ?? [text];
}

export function createBot(config: Config, store: JobStore, steps: Step[]) {
  const bot = new Bot(config.botToken, { client: { apiRoot: config.apiRoot } });
  const chatId = config.allowedChatId;
  bot.api.config.use(logReplies);

  const runner = new Runner(store, steps, STATUS_AFTER_STEPS, {
    onChange: publishStatus,
    onWaiting: (job) => void sendTranscript(job).catch((error) => logError(config, error)),
    onFailed: (job, step, error) => {
      logError(config, error);
      const reason = describe(config, error).slice(0, 500);
      const text =
        error instanceof LoginError
          ? `🔑 Claude isn't logged in, so ${job.slug} is on hold.\n\n${reason}`
          : `❌ ${job.slug} failed while ${label(step).toLowerCase()}:\n\n${reason}`;
      bot.api
        .sendMessage(chatId, text, {
          reply_markup: new InlineKeyboard().text("Retry", `start:${job.id}`),
        })
        .catch((e) => logError(config, e));
    },
    onCrash: (error) => logError(config, error),
  }, {
    video: async (path, info, caption) => {
      const sent = await bot.api.sendVideo(chatId, new InputFile(path), {
        caption,
        width: info.width,
        height: info.height,
        duration: Math.round(info.durationS),
        supports_streaming: true,
      });
      return sent.message_id;
    },
  });

  // Everything below this only runs for the allowed chat.
  bot.use(async (ctx, next) => {
    if (ctx.chat?.id !== chatId) {
      log("← ignored: message from another chat");
      return;
    }
    log(`← ${describeUpdate(ctx.update)}`);
    await next();
  });

  const commands: Command[] = [
    { name: "queue", does: "Show everything that's running, waiting or saved", run: (ctx) => ctx.reply(queueText(store)) },
    { name: "status", does: "Show what's running now and for how long", run: (ctx) => ctx.reply(currentText(store)) },
    { name: "go", args: "<video>", does: "Start a saved video, or show its transcript again", run: go },
    { name: "cancel", args: "[video]", does: "Cancel the running video, or the one you name", run: cancel },
    { name: "disk", does: "Show the server's free space", run: disk },
    { name: "help", does: "List the commands", run: (ctx) => ctx.reply(help) },
  ];
  const help = [
    "Send me a voiceover as a file, with the topic as the caption.",
    "",
    ...commands.map(({ name, args, does }) => `/${name}${args ? ` ${args}` : ""}: ${does}`),
    "",
    "For <video>, part of the name is enough, like /go doordash.",
  ].join("\n");
  for (const { name, run } of commands) bot.command(name, async (ctx) => void (await run(ctx)));
  bot.command("start", (ctx) => ctx.reply(help)); // Telegram sends this when a chat is opened

  /** Fills Telegram's command menu, only in the owner's chat. */
  async function publishCommands(): Promise<void> {
    try {
      await bot.api.setMyCommands(
        commands.map(({ name, does }) => ({ command: name, description: does })),
        { scope: { type: "chat", chat_id: chatId } },
      );
    } catch (error) {
      logError(config, error);
    }
  }

  async function disk(ctx: Context): Promise<void> {
    await mkdir(config.mediaDir, { recursive: true });
    const { bavail, blocks, bsize } = await statfs(config.mediaDir);
    const gb = (count: number) => ((count * bsize) / 1e9).toFixed(1);
    const percent = Math.round((bavail / blocks) * 100);
    await ctx.reply(`Free: ${gb(bavail)} GB of ${gb(blocks)} GB (${percent}%)`);
  }

  async function go(ctx: Context): Promise<void> {
    const job = await pickJob(ctx, "go", [...STARTABLE, "awaiting_transcript"]);
    if (!job) return;
    if (job.status === "awaiting_transcript") await sendTranscript(job);
    else if (!queueJob(job.id)) await ctx.reply(`${job.slug} is already started.`);
  }

  async function cancel(ctx: CommandContext<Context>): Promise<void> {
    // Only one job ever runs, so a plain /cancel can only mean that one.
    const running = ctx.match.trim() ? undefined : store.withStatus(...RUNNING)[0];
    const job = running ?? (await pickJob(ctx, "cancel", CANCELLABLE));
    if (!job) return;
    if (!store.transition(job.id, CANCELLABLE, "cancelled")) {
      await ctx.reply(`${job.slug} can't be cancelled any more.`);
      return;
    }
    if (job.editing) store.setEditing(null);
    runner.abort(job.id);
    if (job.status_message_id !== null) publishStatus(job.id);
    await ctx.reply(`Cancelled ${job.slug}. The recording is kept, so /go can start it again.`);
  }

  bot.callbackQuery(/^start:(\d+)$/, async (ctx) => {
    const started = queueJob(Number(ctx.match[1]));
    // Buttons first: answering fails if the tap is old (the bot was off).
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: started ? "Added to the queue" : "Already started" });
  });

  bot.callbackQuery(/^later:(\d+)$/, async (ctx) => {
    await setButtons(ctx, new InlineKeyboard().text("Start", `start:${ctx.match[1]}`));
    await ctx.answerCallbackQuery({ text: "Saved for later" });
  });

  bot.callbackQuery(/^transcript-ok:(\d+)$/, async (ctx) => {
    const id = Number(ctx.match[1]);
    const confirmed = store.confirmTranscript(id);
    if (confirmed) enqueued(id);
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: confirmed ? "Building it next" : "Already confirmed" });
  });

  bot.callbackQuery(/^transcript-edit:(\d+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    await setButtons(ctx, undefined);
    if (job?.status !== "awaiting_transcript") {
      await ctx.answerCallbackQuery({ text: "Already confirmed" });
      return;
    }
    await ctx.answerCallbackQuery();
    const text = transcriptText(await readWords(job.voiceover_path));
    if (text.length > MAX_EDIT) {
      await ctx.reply("This transcript is too long to correct in one Telegram message. Tell me on the server instead.");
      return;
    }
    store.setEditing(job.id);
    await ctx.reply("Tap the text to copy it, fix it, and send me the whole thing:");
    // Tapping text marked as code copies it.
    await ctx.reply(text, {
      entities: [{ type: "code", offset: 0, length: text.length }],
      reply_markup: new InlineKeyboard().text("It's right after all", `transcript-ok:${job.id}`),
    });
  });

  bot.on("callback_query", (ctx) => ctx.answerCallbackQuery({ text: "That button is out of date" }));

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

  bot.on("message:text", async (ctx, next) => {
    const job = store.editing();
    if (!job || ctx.message.text.startsWith("/")) return next();
    await correctTranscript(ctx, job, ctx.message.text);
  });

  bot.on("message", (ctx) => ctx.reply(help));

  function queueJob(id: number): boolean {
    if (!store.transition(id, STARTABLE, "queued")) return false;
    enqueued(id);
    return true;
  }

  function enqueued(id: number): void {
    // Each start gets a fresh message at the bottom of the chat.
    store.setStatusMessage(id, null);
    publishStatus(id);
    runner.kick();
  }

  async function sendTranscript(job: Job): Promise<void> {
    const parts = splitText(`Transcript: ${job.slug}\n\n${transcriptText(await readWords(job.voiceover_path))}`);
    for (const [i, part] of parts.entries()) {
      const isLast = i === parts.length - 1;
      await bot.api.sendMessage(chatId, part, {
        reply_markup: isLast
          ? new InlineKeyboard().text("Looks right", `transcript-ok:${job.id}`).text("Edit", `transcript-edit:${job.id}`)
          : undefined,
      });
    }
  }

  /** Puts the corrected text on the recording's word times, and learns any names that were fixed. */
  async function correctTranscript(ctx: Context, job: Job, text: string): Promise<void> {
    try {
      const { words, changed, kept } = correctWords(await readWords(job.voiceover_path), text);
      if (kept < MIN_KEPT) {
        await ctx.reply(
          `That doesn't look like this recording: only ${Math.round(kept * 100)}% of the words match, so I changed nothing. Send the whole corrected transcript of ${job.slug}.`,
        );
        return;
      }
      await writeWords(job.voiceover_path, words);
      store.setEditing(null);
      const saved = await addToGlossary(config.repoDir, findNames(words, changed));
      if (saved.length > 0) {
        const names = saved.join(", ");
        await ctx.reply(`Saved to the glossary: ${names}`);
        await commitPaths(config.repoDir, [GLOSSARY], `Glossary: ${names}`);
      }
    } catch (error) {
      logError(config, error);
      await ctx.reply(`Something went wrong: ${describe(config, error)}`);
    }
    await sendTranscript(job);
  }

  /** Finds the one job a command means, or replies with what went wrong. */
  async function pickJob(ctx: Context, command: string, statuses: JobStatus[]): Promise<Job | null> {
    const query = String(ctx.match ?? "").trim();
    if (!query) {
      await ctx.reply(`Which one? For example: /${command} doordash\n\n${queueText(store)}`);
      return null;
    }
    const matches = findJobs(store.withStatus(...statuses), query);
    if (matches.length === 1) return matches[0]!;
    await ctx.reply(
      matches.length === 0
        ? `Nothing to ${command === "go" ? "start" : "cancel"} matches "${query}". /queue shows what's there.`
        : `More than one matches:\n${matches.map((j) => j.slug).join("\n")}\n\nSend the full slug.`,
    );
    return null;
  }

  // Updates go out one at a time and read the job when they're sent, so an
  // older state can never overwrite a newer one. A failed update never stops a job.
  let publishing: Promise<void> = Promise.resolve();
  function publishStatus(jobId: number): void {
    publishing = publishing
      .then(() => sendStatus(jobId))
      .catch((error) => logError(config, error));
  }

  // Quick changes can queue two updates that both read the same state, so
  // remember what each message says and skip edits that change nothing.
  const shownText = new Map<number, string>();
  async function sendStatus(jobId: number): Promise<void> {
    const job = store.get(jobId);
    if (!job) return;
    const text = statusText(job);
    const messageId = job.status_message_id;
    if (messageId !== null) {
      if (shownText.get(messageId) === text) return;
      try {
        await bot.api.editMessageText(chatId, messageId, text);
        shownText.set(messageId, text);
        return;
      } catch (error) {
        if (!(error instanceof GrammyError)) throw error;
        if (isNotModified(error.description)) {
          shownText.set(messageId, text);
          return;
        }
        // The message was probably deleted, so send a new one.
      }
    }
    const sent = await bot.api.sendMessage(chatId, text);
    store.setStatusMessage(jobId, sent.message_id);
    shownText.set(sent.message_id, text);
  }

  async function setButtons(ctx: Context, keyboard: InlineKeyboard | undefined): Promise<void> {
    try {
      await ctx.editMessageReplyMarkup({ reply_markup: keyboard });
    } catch (error) {
      // A double tap: the buttons have already changed.
      if (!(error instanceof GrammyError)) throw error;
    }
  }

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
      const folder = await createJobDir(config.mediaDir, makeSlug(topic), (s) => store.slugTaken(s));
      dir = folder.dir;

      const extension = safeExtension(file.file_name) || safeExtension(source) || "audio";
      const voiceover = join(dir, `voiceover.${extension}`);
      await moveFile(source, voiceover);

      const info = await probeAudio(voiceover);
      const job = store.create({
        slug: folder.slug,
        title: topic || "untitled",
        voiceover_path: voiceover,
        duration_s: info.durationS,
      });
      await ctx.reply(formatReport(job.slug, info), {
        reply_markup: new InlineKeyboard()
          .text("Start", `start:${job.id}`)
          .text("Later", `later:${job.id}`),
      });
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

  return { bot, runner, publishCommands };
}

/** The Bot API server's file paths contain the bot token, so strip it from errors. */
export function describe(config: Config, error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replaceAll(config.botToken, "<token>");
}

function logError(config: Config, error: unknown): void {
  console.error(new Date().toLocaleTimeString("en-GB"), "ERROR", describe(config, error));
}
