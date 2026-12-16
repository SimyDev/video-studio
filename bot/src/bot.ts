import { existsSync } from "node:fs";
import { access, mkdir, readFile, rm, statfs } from "node:fs/promises";
import { isAbsolute, join, parse } from "node:path";
import { Bot, type CommandContext, type Context, GrammyError, InlineKeyboard, InputFile } from "grammy";
import type { Assistant } from "./assistant.ts";
import type { Config } from "./config.ts";
import {
  clean, cleanTake, describePlan, listeningCopies, markedTranscript, type Plan, quote, readPlan, replaceWords, saveWords, splitMarked, spokenWords, writePlan,
} from "./cleaned.ts";
import { CANCELLABLE, type Job, type JobStatus, type JobStore, type Request, RUNNING, STARTABLE, takeOf, WAITING } from "./jobs.ts";
import { LoginError } from "./engine.ts";
import { commitPaths } from "./git.ts";
import { addToGlossary, findNames, GLOSSARY } from "./glossary.ts";
import { askedLook, defaultLook, filmLook, LOOKS } from "./looks.ts";
import { addPreference, PREFERENCES, readRules, removeRule, type Rule } from "./lessons.ts";
import { describeUpdate, isNotModified, log, logReplies } from "./log.ts";
import { Library } from "./library.ts";
import { createJobDir, looksLikeAudio, makeSlug, moveFile, safeExtension } from "./media.ts";
import { plainName } from "./names.ts";
import { NotAudioError, probeAudio, probeVideo } from "./probe.ts";
import { scriptPath } from "./prompts.ts";
import { formatDuration, formatReport } from "./report.ts";
import { Runner } from "./runner.ts";
import { parsePost, parseScript } from "./script.ts";
import { startMessage } from "./startup.ts";
import { currentText, findJobs, label, queueText, statusText } from "./status.ts";
import { addTalk, lineOf } from "./talk.ts";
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

const DISK_CHECK_MS = 3600_000;
const RENDER_LIMIT_MS = 5 * 60_000;
/** Telegram allows 100 buttons under a message. */
const MAX_CUT_BUTTONS = 80;

/** In GB. */
async function diskSpace(dir: string): Promise<{ free: number; total: number }> {
  await mkdir(dir, { recursive: true });
  const { bavail, blocks, bsize } = await statfs(dir);
  return { free: (bavail * bsize) / 1e9, total: (blocks * bsize) / 1e9 };
}

/** Telegram's limit for one message is 4096 characters. */
const MAX_EDIT = 4000;
/** Telegram allows 1024 characters under a video. */
const MAX_SUMMARY = 850;
/** Below this share of matching words, a text can't be a correction of the transcript. */
const MIN_KEPT = 0.5;

function splitText(text: string): string[] {
  return text.match(/[^]{1,4000}(?=\s|$)/g)?.map((part) => part.trim()) ?? [text];
}

export function createBot(config: Config, store: JobStore, steps: Step[], nameScript: (topic: string) => Promise<string> = async (topic) => plainName(topic), assistant?: Assistant) {
  const bot = new Bot(config.botToken, { client: { apiRoot: config.apiRoot } });
  const chatId = config.allowedChatId;
  bot.api.config.use(logReplies);
  const library = new Library(store, config.repoDir, config.nasTypes);
  // What the bot says is part of the conversation, so "do that again" has something to refer to.
  bot.api.config.use(async (prev, method, payload, signal) => {
    const result = await prev(method, payload, signal);
    const { text, caption } = payload as { text?: string; caption?: string };
    const said = { sendMessage: text, sendVideo: `[video] ${caption}`, sendDocument: `[file] ${caption}` }[method as string];
    if (result.ok && said) store.addLine({ who: "bot", text: lineOf(said) });
    return result;
  });

  /** Every try in a row would say the same. */
  const toldAboutNas = new Set<number>();
  const runner = new Runner(store, steps, STATUS_AFTER_STEPS, {
    onChange: publishStatus,
    onWaiting: (job) => void sendResult(job).catch((error) => logError(config, error)),
    onNasDown: (job, error) => {
      logError(config, error);
      if (toldAboutNas.has(job.id)) return;
      toldAboutNas.add(job.id);
      bot.api
        .sendMessage(
          chatId,
          `🔌 ${job.slug} is rendered, but I can't save it to the NAS:\n\n${describe(config, error).slice(0, 500)}\n\nNothing has been deleted. I'll try again every 30 minutes.`,
          { reply_markup: new InlineKeyboard().text("Try now", `start:${job.id}`) },
        )
        .catch((e) => logError(config, e));
    },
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
    notCleaned: async (jobId, error) => {
      logError(config, error);
      await bot.api
        .sendMessage(chatId, `⚠️ I couldn't clean up ${store.get(jobId)!.slug}, so it stays as you sent it.\n\n${describe(config, error).slice(0, 500)}`)
        .catch((e) => logError(config, e));
    },
    preview: (jobId, path) => sendPreview(store.get(jobId)!, path),
    final: (jobId, video, sheet) => sendFinal(store.get(jobId)!, video, sheet),
    archived: (jobId) => sendArchived(store.get(jobId)!).catch((error) => logError(config, error)),
    lessons: (jobId, error) => sendLessons(store.get(jobId)!, error).catch((e) => logError(config, e)),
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
    { name: "go", args: "<video>", does: "Start a saved video, or show what's waiting for you again", run: go },
    { name: "script", args: "<topic>", does: "Write a script for you to record", run: script },
    { name: "cancel", args: "[video]", does: "Cancel the running video, or the one you name", run: cancel },
    { name: "lessons", args: "<video>", does: "Look for lessons in an archived video's feedback", run: lessons },
    { name: "rules", does: "List your confirmed rules, and remove any of them", run: rules },
    { name: "disk", does: "Show the server's free space and the last backup", run: disk },
    { name: "help", does: "List the commands", run: (ctx) => ctx.reply(help) },
  ];
  const help = [
    "Send me a voiceover as a file, with the topic as the caption.",
    "For another look than the usual one, name it there, like: doordash dispatch, look: blueprint",
    `Looks: ${LOOKS.join(", ")}`,
    "",
    "Or just write what you want, like: what was that video about restaurants? Send me yesterday's video. Do the DoorDash one over with more color.",
    "I ask before I do anything slow, costly or permanent.",
    "",
    "To change a video or script, reply to it and say what you want.",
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
    const { free, total } = await diskSpace(config.mediaDir);
    const backup = store.setting("last_backup");
    const when = backup ? new Date(backup).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "none yet";
    await ctx.reply(`Free: ${free.toFixed(1)} GB of ${total.toFixed(1)} GB (${Math.round((free / total) * 100)}%)\nLast full backup: ${when}`);
  }

  /** New work needs room. Approved videos may go on, because archiving them frees some. */
  async function noRoom(ctx: Context, job?: Job): Promise<boolean> {
    if (job?.approved) return false;
    const { free } = await diskSpace(config.mediaDir);
    if (free >= config.minFreeGb) return false;
    await ctx.reply(`The server has only ${free.toFixed(1)} GB free, so I'm not starting anything new below ${config.minFreeGb} GB. Approve or cancel something, or free up space, and try again.`);
    return true;
  }

  let warnedAboutDisk = false;
  async function checkDisk(): Promise<void> {
    const { free } = await diskSpace(config.mediaDir);
    if (free >= config.warnFreeGb) warnedAboutDisk = false;
    else if (!warnedAboutDisk) {
      await bot.api.sendMessage(chatId, `⚠️ The server has only ${free.toFixed(1)} GB free. Below ${config.minFreeGb} GB I won't start new videos.`);
      warnedAboutDisk = true;
    }
  }

  /** Call once at startup, before the runner starts. Says the bot is back, and then keeps an eye on the disk. */
  async function announce(): Promise<void> {
    const text = await startMessage(store);
    if (text) await bot.api.sendMessage(chatId, text).catch((error) => logError(config, error));
    const check = () => checkDisk().catch((error) => logError(config, error));
    void check();
    setInterval(check, DISK_CHECK_MS).unref();
    void library.refreshAll().catch((error) => logError(config, error)); // the NAS may be off; the next start tries again
  }

  const ruleText = ({ section, text }: Rule) => `${section}\n\n${text}`;
  const removeButton = (id: string) => new InlineKeyboard().text("Remove", `rule:${id}`);

  async function rules(ctx: Context): Promise<void> {
    const all = await readRules(config.repoDir);
    await ctx.reply(all.length === 0 ? "You have no confirmed rules yet." : `Every video follows these ${all.length} rules:`);
    for (const rule of all) await ctx.reply(ruleText(rule), { reply_markup: removeButton(rule.id) });
  }

  async function go(ctx: Context): Promise<void> {
    const job = await pickJob(ctx, "go", [...STARTABLE, ...WAITING]);
    if (job) await start(ctx, job);
  }

  async function start(ctx: Context, job: Job): Promise<void> {
    if (WAITING.includes(job.status)) await sendResult(job);
    else if (await noRoom(ctx, job)) return;
    else if (!queueJob(job.id)) await ctx.reply(`${job.slug} is already started.`);
  }

  async function lessons(ctx: Context): Promise<void> {
    const job = await pickJob(ctx, "lessons", ["archived"]);
    if (job && store.learnAgain(job.id)) enqueued(job.id);
  }

  async function script(ctx: CommandContext<Context>): Promise<void> {
    await writeScript(ctx, ctx.match.trim());
  }

  async function writeScript(ctx: Context, topic: string): Promise<void> {
    if (!topic) {
      await ctx.reply("What should it be about? For example: /script how DoorDash picks a driver");
      return;
    }
    if (await noRoom(ctx)) return;
    await ctx.replyWithChatAction("typing");
    const base = await nameScript(topic);
    // Also looks at the files: scripts can be written without the bot.
    const taken = (name: string) => store.slugTaken(name) || existsSync(join(config.repoDir, "videos/_scripts", `${name}.md`));
    let slug = base;
    for (let n = 2; taken(slug); n++) slug = `${base}-${n}`;
    queueJob(store.create({ kind: "script", slug, title: topic, voiceover_path: "", duration_s: null }).id);
  }

  async function cancel(ctx: CommandContext<Context>): Promise<void> {
    // Only one job ever runs, so a plain /cancel can only mean that one.
    const running = ctx.match.trim() ? undefined : store.withStatus(...RUNNING)[0];
    const job = running ?? (await pickJob(ctx, "cancel", CANCELLABLE));
    if (job) await cancelJob(ctx, job);
  }

  async function cancelJob(ctx: Context, job: Job): Promise<void> {
    if (!store.transition(job.id, CANCELLABLE, "cancelled")) {
      await ctx.reply(`${job.slug} can't be cancelled any more.`);
      return;
    }
    if (job.expects) store.expectNothing();
    runner.abort(job.id);
    if (job.status_message_id !== null) publishStatus(job.id);
    await ctx.reply(`Cancelled ${job.slug}. ${job.kind === "script" ? "" : "The recording is kept, so "}/go can start it again.`);
  }

  bot.callbackQuery(/^start:(\d+)$/, async (ctx) => {
    const id = Number(ctx.match[1]);
    if (await noRoom(ctx, store.get(id))) {
      await ctx.answerCallbackQuery();
      return;
    }
    const started = queueJob(id);
    // Buttons first: answering fails if the tap is old (the bot was off).
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: started ? "Added to the queue" : "Already started" });
  });

  bot.callbackQuery(/^later:(\d+)$/, async (ctx) => {
    await setButtons(ctx, new InlineKeyboard().text("Start", `start:${ctx.match[1]}`));
    await ctx.answerCallbackQuery({ text: "Saved for later" });
  });

  const startButtons = (id: number) => new InlineKeyboard().text("Start", `start:${id}`).text("Later", `later:${id}`);

  bot.callbackQuery(/^look:(\d+):([a-z]+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    const look = ctx.match[2]!;
    const open = job?.status === "received" && LOOKS.includes(look);
    if (open) {
      store.setLook(job.id, look);
      const text = ctx.callbackQuery.message?.text ?? job.slug;
      await ctx.editMessageText(`${text.split("\n\n❓")[0]}\n\nLook: ${look}`, { reply_markup: startButtons(job.id) });
    } else await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: open ? `Look: ${look}` : "Already started" });
  });

  bot.callbackQuery(/^transcript-ok:(\d+)$/, async (ctx) => {
    const id = Number(ctx.match[1]);
    const job = store.get(id);
    const plan = job?.status === "awaiting_transcript" ? await readPlan(job) : null;
    if (job?.take_path && plan?.stale) {
      await ctx.answerCallbackQuery({ text: "Making your changes to the cuts first" });
      if (!(await renderCuts(ctx, job))) return;
    }
    const confirmed = store.confirmTranscript(id);
    if (confirmed) enqueued(id);
    await setButtons(ctx, undefined);
    if (!plan?.stale) await ctx.answerCallbackQuery({ text: confirmed ? "Building it next" : "Already confirmed" });
    if (confirmed && job?.take_path && !cleanupIsDefault()) {
      await ctx.reply("Should every recording be cleaned up like this from now on? You'd still see every cut, and could still use your original each time.", {
        reply_markup: new InlineKeyboard().text("Yes, always", "cleanup:on").text("Keep comparing", "cleanup:ask"),
      });
    }
  });

  bot.callbackQuery(/^cleanup:(on|ask)$/, async (ctx) => {
    const on = ctx.match[1] === "on";
    store.set("cleanup", on ? "on" : "ask");
    await ctx
      .editMessageText(on ? "✅ Every recording is cleaned up from now on." : "OK. I'll send a before and after of the next recording too.")
      .catch((error) => logError(config, error));
    await ctx.answerCallbackQuery();
  });

  /** The job and its plan while its cuts can still be changed. Otherwise it says why not. */
  async function openPlan(ctx: Context, id: number): Promise<{ job: Job; plan: Plan } | null> {
    const job = store.get(id);
    const plan = job?.status === "awaiting_transcript" ? await readPlan(job) : null;
    if (job && plan) return { job, plan };
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: "Already confirmed" });
    return null;
  }

  bot.callbackQuery(/^(cut|pauses):(\d+)(?::(\d+))?$/, async (ctx) => {
    const open = await openPlan(ctx, Number(ctx.match[2]));
    if (!open) return;
    const { job, plan } = open;
    const cut = plan.cuts.find((c) => c.id === Number(ctx.match[3]));
    if (cut) cut.cut = !cut.cut;
    else plan.shorten_pauses = !plan.shorten_pauses;
    plan.stale = true;
    await writePlan(job, plan);
    await ctx
      .editMessageText(describePlan(plan), { reply_markup: cutButtons(job, plan) })
      .catch((error) => logError(config, error));
    await ctx.answerCallbackQuery({ text: cut ? `${cut.cut ? "Cut" : "Kept"}: ${quote(cut)}` : plan.shorten_pauses ? "Shortened" : "Kept" });
  });

  bot.callbackQuery(/^hear:(\d+)$/, async (ctx) => {
    const open = await openPlan(ctx, Number(ctx.match[1]));
    if (!open) return;
    await ctx.answerCallbackQuery({ text: "One moment" });
    if (!(await renderCuts(ctx, open.job))) return;
    await setButtons(ctx, undefined);
    await sendTranscript(open.job, "after");
  });

  bot.callbackQuery(/^take:(original|clean):(\d+)$/, async (ctx) => {
    const open = await openPlan(ctx, Number(ctx.match[2]));
    if (!open) return;
    store.setTake(open.job.id, ctx.match[1] === "clean" ? cleanTake(open.job) : null);
    store.expectNothing();
    const job = store.get(open.job.id)!;
    await saveWords(job, open.plan);
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: job.take_path ? "Using the cleaned-up one" : "Using your original" });
    await sendTranscript(job);
  });

  bot.callbackQuery(/^transcript-edit:(\d+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    await setButtons(ctx, undefined);
    if (job?.status !== "awaiting_transcript") {
      await ctx.answerCallbackQuery({ text: "Already confirmed" });
      return;
    }
    await ctx.answerCallbackQuery();
    const plan = await readPlan(job);
    const text = transcriptText(plan ? spokenWords(job, plan) : await readWords(takeOf(job)));
    if (text.length > MAX_EDIT) {
      await ctx.reply("This transcript is too long to correct in one Telegram message. Tell me on the server instead.");
      return;
    }
    store.expect(job.id, "transcript");
    await ctx.reply("Tap the text to copy it, fix it, and send me the whole thing:");
    // Tapping text marked as code copies it.
    await ctx.reply(text, {
      entities: [{ type: "code", offset: 0, length: text.length }],
      reply_markup: new InlineKeyboard().text("It's right after all", `transcript-ok:${job.id}`),
    });
  });

  bot.callbackQuery(/^(change|redo):(\d+)$/, async (ctx) => {
    const kind = ctx.match[1] as Request["kind"];
    const job = store.get(Number(ctx.match[2]));
    if (!job || RUNNING.includes(job.status) || job.nas_path) {
      await ctx.answerCallbackQuery({ text: job?.nas_path ? "It's already archived" : "It's being worked on right now" });
      return;
    }
    await askWhat(ctx, job, kind);
    await ctx.answerCallbackQuery();
  });

  async function askWhat(ctx: Context, job: Job, kind: Request["kind"]): Promise<void> {
    store.expect(job.id, kind);
    const buttons = new InlineKeyboard();
    if (kind === "redo") buttons.text("Just redo it", `redo-now:${job.id}`);
    await ctx.reply(
      kind === "redo"
        ? `I'll start ${job.slug} over with the same recording. What didn't you like, or what should it be instead?`
        : job.kind === "script"
          ? `What should I change in ${job.slug}?`
          : `What should I change in ${job.slug}? Times like 0:14 work.`,
      { reply_markup: buttons.text("Never mind", "never-mind") },
    );
  }

  bot.callbackQuery(/^approve:(\d+):(\d+)$/, async (ctx) => {
    const [id, version] = [Number(ctx.match[1]), Number(ctx.match[2])];
    if (store.approve(id, version)) {
      enqueued(id);
      await setButtons(ctx, undefined);
      await ctx.answerCallbackQuery({ text: "Approved. Final render next" });
      return;
    }
    await ctx.answerCallbackQuery({ show_alert: true, text: whyNotApproved(store.get(id), version) });
  });

  const whyNotApproved = (job: Job | undefined, version: number): string =>
    !job
      ? "That video is gone"
      : job.approved
        ? "It's already approved"
        : version < job.current_version
          ? `There's a newer version: v${job.current_version}. Only the newest one can be approved.`
          : "It can't be approved right now";

  bot.callbackQuery(/^keep:(\d+)$/, async (ctx) => {
    const kept = store.keep(Number(ctx.match[1]));
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: kept ? "Kept for another week" : "It's already deleted" });
  });

  bot.callbackQuery(/^(rule|rule-keep|rule-remove):([0-9a-f]+)$/, async (ctx) => {
    const [, action, id] = ctx.match as unknown as [string, string, string];
    const rule =
      action === "rule-remove"
        ? await removeRule(config.repoDir, id)
        : (await readRules(config.repoDir)).find((r) => r.id === id);
    if (!rule) {
      await setButtons(ctx, undefined);
      await ctx.answerCallbackQuery({ text: "That rule is already gone" });
      return;
    }
    if (action === "rule-remove") {
      await ctx.editMessageText(`🗑 Removed:\n\n${rule.text}`).catch((error) => logError(config, error));
      await ctx.answerCallbackQuery({ text: "Removed" });
      await commitPaths(config.repoDir, [PREFERENCES], `Preferences: removed "${rule.text}"`);
      return;
    }
    const asking = action === "rule";
    await ctx
      .editMessageText(asking ? `Remove this rule? Future videos won't follow it any more.\n\n${rule.text}` : ruleText(rule), {
        reply_markup: asking
          ? new InlineKeyboard().text("Yes, remove it", `rule-remove:${id}`).text("Keep it", `rule-keep:${id}`)
          : removeButton(id),
      })
      .catch((error) => logError(config, error));
    await ctx.answerCallbackQuery();
  });

  bot.callbackQuery(/^lessons:(\d+)$/, async (ctx) => {
    const id = Number(ctx.match[1]);
    const again = store.learnAgain(id);
    if (again) enqueued(id);
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: again ? "Looking again" : "Already on it" });
  });

  bot.callbackQuery(/^(remember|skip):(\d+)$/, async (ctx) => {
    const id = Number(ctx.match[2]);
    const to = ctx.match[1] === "remember" ? "remembered" : "skipped";
    const lesson = store.lesson(id);
    if (!lesson || !store.answerLesson(id, "suggested", to)) {
      await ctx.answerCallbackQuery({ text: "Already answered" });
      return;
    }
    if (to === "remembered") {
      try {
        await addPreference(config.repoDir, lesson);
        await commitPaths(config.repoDir, [PREFERENCES], `Preferences: ${lesson.rule}`);
      } catch (error) {
        logError(config, error);
        store.answerLesson(id, to, "suggested");
        await ctx.answerCallbackQuery({ show_alert: true, text: `I couldn't save it: ${describe(config, error)}`.slice(0, 200) });
        return;
      }
    }
    await ctx
      .editMessageText(to === "remembered" ? `✅ Remembered, under ${lesson.section}:\n\n${lesson.rule}` : `Skipped:\n\n${lesson.rule}`)
      .catch((error) => logError(config, error));
    await ctx.answerCallbackQuery({ text: to === "remembered" ? "Future videos will follow it" : "Skipped" });
  });

  bot.callbackQuery(/^redo-now:(\d+)$/, async (ctx) => {
    await setButtons(ctx, undefined);
    // A second tap, or the reason was already sent.
    const job = store.get(Number(ctx.match[1]));
    if (job?.expects === "redo") await request(ctx, job, "redo", "");
    await ctx.answerCallbackQuery();
  });

  bot.callbackQuery("never-mind", async (ctx) => {
    store.expectNothing();
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: "OK, nothing changes" });
  });

  const talk =
    assistant &&
    addTalk(bot, config, store, library, assistant, {
      status: (ctx) => ctx.reply(currentText(store)),
      queue: (ctx) => ctx.reply(queueText(store)),
      rules,
      disk,
      help: (ctx) => ctx.reply(help),
      start,
      cancel: cancelJob,
      request,
      whyNot,
      askWhat,
      async approve(ctx, job, version) {
        if (store.approve(job.id, version)) enqueued(job.id);
        else await ctx.reply(`${job.slug}: ${whyNotApproved(store.get(job.id), version)}`);
      },
      script: writeScript,
      async lessons(ctx, job) {
        if (store.learnAgain(job.id)) enqueued(job.id);
        else await ctx.reply(`${job.slug} is being worked on.`);
      },
      async removeRule(ctx, rule) {
        if (!(await removeRule(config.repoDir, rule.id))) return ctx.reply("That rule is already gone.");
        await commitPaths(config.repoDir, [PREFERENCES], `Preferences: removed "${rule.text}"`);
        return ctx.reply(`🗑 Removed:\n\n${rule.text}`);
      },
      noRoom,
      sendResult,
      sendPreview,
      sendFinal: sendFinalFile,
      async sendText(text, code) {
        const all = code ? `${text}\n\n${code}` : text;
        if (all.length > MAX_EDIT) for (const part of splitText(all)) await bot.api.sendMessage(chatId, part);
        // Tapping text marked as code copies it.
        else await bot.api.sendMessage(chatId, all, code ? { entities: [{ type: "code", offset: text.length + 2, length: code.length }] } : undefined);
      },
      describe: (error) => describe(config, error),
      logError: (error) => logError(config, error),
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
    const { text, reply_to_message: repliedTo } = ctx.message;
    if (text.startsWith("/")) return next();
    const other = () => (talk ? talk.hear(ctx, text) : next());
    const expecting = store.expecting();
    const job = (repliedTo && store.byMessage(repliedTo.message_id)) ?? expecting;
    if (!job) return other();
    const expects = job.id === expecting?.id ? expecting.expects : "change";
    // A reply to a video that's finished: offers to reopen it.
    if (expects !== "transcript" && job.status === "archived" && talk) talk.offer(ctx, job, text);
    else if (expects !== "transcript") await request(ctx, job, expects!, text);
    else if (job.status === "awaiting_transcript") await correctTranscript(ctx, job, text);
    else return other();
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

  /** Queues the next version with what was asked for. */
  async function request(ctx: Context, job: Job, kind: Request["kind"], text: string): Promise<void> {
    if (store.requestVersion(job.id, kind, text)) {
      enqueued(job.id);
      const { look, unknown } = job.kind === "video" ? askedLook(text) : { look: null, unknown: null };
      const about = look ? ` In the ${look} look.` : unknown ? ` I don't know a look called "${unknown}", so it's passed on just as you wrote it. The looks are ${LOOKS.join(", ")}.` : "";
      await ctx.reply(`Got it. That's for v${job.current_version + 1} of ${job.slug}.${about}`);
      return;
    }
    if (job.expects) store.expectNothing();
    await ctx.reply(whyNot(job, kind) ?? `${job.slug} can't be changed right now.`);
  }

  function whyNot(job: Job, kind: Request["kind"]): string | null {
    return store.canRequest(job, kind)
      ? null
      : job.status === "archived"
        ? `${job.slug} is already archived, so it can't be changed here.`
        : job.status === "abandoned"
        ? `${job.slug} was quiet for a week, so its recording is deleted. Send the recording again to start over.`
        : job.status === "failed"
        ? `${job.slug} failed before it was finished, so I haven't passed this on. Tap Retry first, or /cancel it and send this again.`
        : `${job.slug} is being worked on, so I haven't passed this on. Send it again when that's done, or /cancel it first.`;
  }

  /** Sends what the job is waiting for an answer to. */
  async function sendResult(job: Job): Promise<void> {
    if (job.status === "awaiting_transcript") return sendTranscript(job, cleanupIsDefault() ? "after" : "both");
    if (job.status === "script_ready") return sendScript(job);
    if (job.status === "archived") return; // it has already said so
    const path = store.version(job.id, job.current_version)?.preview_path;
    if (path && (await access(path).then(() => true, () => false))) return sendPreview(job, path);
    await bot.api.sendMessage(chatId, `The preview of ${job.slug} isn't on the server any more.`);
  }

  /** One message for each suggestion. Nothing is a rule until Remember is tapped. */
  async function sendLessons(job: Job, error?: unknown): Promise<void> {
    if (error) {
      logError(config, error);
      await bot.api.sendMessage(chatId, `I couldn't look for lessons in ${job.slug}. The video itself is finished.\n\n${describe(config, error).slice(0, 500)}`, {
        reply_markup: new InlineKeyboard().text("Try again", `lessons:${job.id}`),
      });
      return;
    }
    const open = store.lessons().filter((lesson) => lesson.job_id === job.id && lesson.status === "suggested");
    if (open.length === 0) {
      await bot.api.sendMessage(chatId, `No new lessons from ${job.slug}: nothing you asked for looks like a rule for every video.`);
    }
    for (const { id, section, rule, why } of open) {
      await bot.api.sendMessage(chatId, `💡 Should this be a rule for every video?\n\n${rule}\n\nWhy: ${why}\nGoes under: ${section}`, {
        reply_markup: new InlineKeyboard().text("Remember", `remember:${id}`).text("Skip", `skip:${id}`),
      });
    }
  }

  /** The final as a file, so Telegram doesn't compress it, with the text to post right under it. */
  async function sendFinal(job: Job, video: string, sheet: string): Promise<void> {
    const name = `${job.slug} v${job.current_version}`;
    try {
      await bot.api.sendPhoto(chatId, new InputFile(sheet), {
        caption: `${name}: the final render passed its checks. These frames are from the finished file.`,
      });
    } catch (error) {
      logError(config, error); // only a picture, so carry on with the video
    }
    try {
      const { notes } = await sendFinalFile(job, video, job.current_version);
      if (notes) for (const part of splitText(`Before posting\n\n${notes}`)) await bot.api.sendMessage(chatId, part);
    } catch (error) {
      logError(config, error);
      await bot.api
        .sendMessage(chatId, `I couldn't send everything for ${name}: ${describe(config, error)}. The video and its post text will be on the NAS.`)
        .catch((e) => logError(config, e));
    }
  }

  async function sendFinalFile(job: Job, video: string, version: number): Promise<{ notes: string }> {
    await bot.api.sendDocument(chatId, new InputFile(video, `${job.slug}.mp4`), {
      caption: `${job.slug} v${version}, full quality`,
      disable_content_type_detection: true,
    });
    const { title, text, notes } = parsePost(await readFile(join(config.repoDir, "videos", job.slug, "post.md"), "utf8").catch(() => ""));
    if (!text) return { notes };
    // Tapping text marked as code copies it: the title on its own, and the caption with its hashtags.
    await bot.api.sendMessage(chatId, `${title}\n\n${text}`, {
      entities: [
        { type: "code", offset: 0, length: title.length },
        { type: "code", offset: title.length + 2, length: text.length },
      ],
    });
    return { notes };
  }

  async function sendArchived(job: Job): Promise<void> {
    toldAboutNas.delete(job.id);
    await bot.api.sendMessage(
      chatId,
      `📦 ${job.slug} v${job.current_version} is on the NAS, and every file was read back and matches:\n${job.nas_path}\n\nI deleted the recording, the renders and the previews from the server. The film's code and notes are kept.`,
    );
  }

  async function sendPreview(job: Job, path: string, version = job.current_version): Promise<void> {
    const info = await probeVideo(path);
    const summary = store.version(job.id, version)?.summary ?? "";
    const look = (await filmLook(join(config.repoDir, "videos", job.slug))) ?? "unknown";
    const caption = [
      `${job.slug} v${version}`,
      `${formatDuration(info.durationS)}, draft quality${look === (await defaultLook(config.repoDir)) ? "" : `, ${look} look`}`,
      "",
      summary.length > MAX_SUMMARY ? `${summary.slice(0, MAX_SUMMARY - 1)}…` : summary,
    ].join("\n").trim();
    const sent = await bot.api.sendVideo(chatId, new InputFile(path), {
      caption,
      width: info.width,
      height: info.height,
      duration: Math.round(info.durationS),
      supports_streaming: true,
      reply_markup: new InlineKeyboard()
        .text("Approve", `approve:${job.id}:${version}`)
        .text("Changes", `change:${job.id}`)
        .text("Redo", `redo:${job.id}`),
    });
    store.addMessage(job.id, sent.message_id);
  }

  /** The words on their own, then the fact check, then what the AI says about it. */
  async function sendScript(job: Job): Promise<void> {
    const { title, lines, factCheck } = parseScript(await readFile(join(config.repoDir, scriptPath(job)), "utf8"));
    const count = lines.join(" ").split(/\s+/).length;
    const at = (wordsPerMinute: number) => formatDuration((count / wordsPerMinute) * 60);
    const about = [
      `${job.slug} v${job.current_version}`,
      `${count} words: about ${at(150)} at a normal pace, ${at(220)} if you read fast`,
      "",
      store.version(job.id, job.current_version)?.summary ?? "",
      "",
      "To use it, record it and send me the file.",
    ].join("\n");
    const parts = [`${title}\n\n${lines.join("\n\n")}`, factCheck && `Fact check\n\n${factCheck}`, about].filter(Boolean).flatMap(splitText);
    for (const [i, part] of parts.entries()) {
      const sent = await bot.api.sendMessage(chatId, part, {
        link_preview_options: { is_disabled: true },
        reply_markup: i === parts.length - 1 ? new InlineKeyboard().text("Changes", `change:${job.id}`) : undefined,
      });
      store.addMessage(job.id, sent.message_id);
    }
  }

  const cleanupIsDefault = () => store.setting("cleanup") === "on";

  function cutButtons(job: Job, plan: Plan): InlineKeyboard {
    const keyboard = new InlineKeyboard();
    plan.cuts.slice(0, MAX_CUT_BUTTONS).forEach((cut, i) => {
      if (i > 0 && i % 4 === 0) keyboard.row();
      keyboard.text(`${cut.cut ? "Keep" : "Cut"} ${cut.id}`, `cut:${job.id}:${cut.id}`);
    });
    if (plan.pauses.length > 0) keyboard.row().text(plan.shorten_pauses ? "Keep the pauses" : "Shorten the pauses", `pauses:${job.id}`);
    if (plan.stale) keyboard.row().text("Hear it again", `hear:${job.id}`);
    return keyboard
      .row().text(cleanupIsDefault() ? "Looks right" : "Use the cleaned-up one", `transcript-ok:${job.id}`).text("Edit the words", `transcript-edit:${job.id}`)
      .row().text("Use my original", `take:original:${job.id}`);
  }

  /** Makes the take again after its cuts were changed. Returns false if that failed, after saying so. */
  async function renderCuts(ctx: Context, job: Job): Promise<boolean> {
    try {
      await clean(config.repoDir, AbortSignal.timeout(RENDER_LIMIT_MS), "render", job.voiceover_path);
      const plan = (await readPlan(job))!;
      delete plan.stale;
      await writePlan(job, plan);
      await saveWords(job, plan);
      return true;
    } catch (error) {
      logError(config, error);
      await ctx.reply(`I couldn't change the cuts: ${describe(config, error).slice(0, 500)}`);
      return false;
    }
  }

  async function sendAudio(job: Job, which: "both" | "after"): Promise<void> {
    try {
      const copies = await listeningCopies(job, AbortSignal.timeout(RENDER_LIMIT_MS));
      for (const name of which === "both" ? (["before", "after"] as const) : (["after"] as const)) {
        await bot.api.sendAudio(chatId, new InputFile(copies[name], `${job.slug}-${name}.m4a`), {
          title: name === "before" ? "Before" : "After",
          performer: job.slug,
          caption: name === "before" ? "Before: your recording as you sent it." : "After: what the video would use.",
        });
      }
    } catch (error) {
      logError(config, error); // the transcript below still shows every cut
      await bot.api.sendMessage(chatId, `I couldn't send the audio of ${job.slug}: ${describe(config, error).slice(0, 300)}`);
    }
  }

  async function sendTranscript(job: Job, audio?: "both" | "after"): Promise<void> {
    const plan = await readPlan(job);
    if (plan && job.take_path) {
      if (audio) await sendAudio(job, audio);
      const heading = `Transcript: ${job.slug}\n\n`;
      const { text, entities } = markedTranscript(job, plan);
      for (const part of splitMarked(heading + text, entities.map((e) => ({ ...e, offset: e.offset + heading.length })))) {
        await bot.api.sendMessage(chatId, part.text, { entities: part.entities });
      }
      const about = splitText(describePlan(plan));
      for (const [i, part] of about.entries()) {
        await bot.api.sendMessage(chatId, part, { reply_markup: i === about.length - 1 ? cutButtons(job, plan) : undefined });
      }
      return;
    }
    const words = plan ? spokenWords(job, plan) : await readWords(takeOf(job));
    const parts = splitText(`Transcript${plan ? " of your original, with nothing cut" : ""}: ${job.slug}\n\n${transcriptText(words)}`);
    for (const [i, part] of parts.entries()) {
      const isLast = i === parts.length - 1;
      await bot.api.sendMessage(chatId, part, {
        reply_markup: isLast
          ? confirmButtons(job, plan !== null)
          : undefined,
      });
    }
  }

  function confirmButtons(job: Job, canBeClean: boolean): InlineKeyboard {
    const keyboard = new InlineKeyboard().text("Looks right", `transcript-ok:${job.id}`).text("Edit", `transcript-edit:${job.id}`);
    return canBeClean ? keyboard.row().text("Use the cleaned-up one", `take:clean:${job.id}`) : keyboard;
  }

  /** Puts the corrected text on the recording's word times, and learns any names that were fixed. */
  async function correctTranscript(ctx: Context, job: Job, text: string): Promise<void> {
    try {
      const plan = await readPlan(job);
      const { words, changed, kept } = correctWords(plan ? spokenWords(job, plan) : await readWords(takeOf(job)), text);
      if (kept < MIN_KEPT) {
        await ctx.reply(
          `That doesn't look like this recording: only ${Math.round(kept * 100)}% of the words match, so I changed nothing. Send the whole corrected transcript of ${job.slug}.`,
        );
        return;
      }
      if (plan) {
        replaceWords(job, plan, words);
        await writePlan(job, plan);
        await saveWords(job, plan);
      } else {
        await writeWords(takeOf(job), words);
      }
      store.expectNothing();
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
      const list = command === "lessons" ? store.withStatus(...statuses).map((job) => job.slug).join("\n") : queueText(store);
      await ctx.reply(`Which one? For example: /${command} doordash\n\n${list}`.trim());
      return null;
    }
    const matches = findJobs(store.withStatus(...statuses), query);
    if (matches.length === 1) return matches[0]!;
    await ctx.reply(
      matches.length === 0
        ? command === "lessons"
          ? `No archived video matches "${query}".`
          : `Nothing to ${command === "go" ? "start" : "cancel"} matches "${query}". /queue shows what's there.`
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
      .then(() => library.refresh(jobId))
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

      const asked = askedLook(ctx.message?.caption ?? "");
      const topic = asked.text || parse(file.file_name ?? "").name;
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
        look: asked.look,
      });
      const report = formatReport(job.slug, info, asked.look);
      const buttons = startButtons(job.id);
      if (!asked.unknown) await ctx.reply(report, { reply_markup: buttons });
      else {
        LOOKS.forEach((look, i) => (i % 4 === 0 ? buttons.row() : buttons).text(look, `look:${job.id}:${look}`));
        const usual = await defaultLook(config.repoDir);
        await ctx.reply(`${report}\n\n❓ I don't know a look called "${asked.unknown}". Pick one below, or tap Start to use ${usual}.`, { reply_markup: buttons });
      }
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

  return { bot, runner, publishCommands, announce, checkDisk };
}

/** The Bot API server's file paths contain the bot token, so strip it from errors. */
export function describe(config: Config, error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replaceAll(config.botToken, "<token>");
}

function logError(config: Config, error: unknown): void {
  console.error(new Date().toLocaleTimeString("en-GB"), "ERROR", describe(config, error));
}
