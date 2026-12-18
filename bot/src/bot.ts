import { existsSync } from "node:fs";
import { access, mkdir, readFile, rm, stat, statfs, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, parse } from "node:path";
import { Bot, type CommandContext, type Context, GrammyError, InlineKeyboard, InputFile, InputMediaBuilder } from "grammy";
import type { Assistant } from "./assistant.ts";
import { askedBuilder, type AskedBuilder, BUILDER_TITLES, type BuilderName, builderOf, BUILDERS, chooseBuilder, describeSettings, loadDefaults, settingsFor, shortTitle } from "./builders.ts";
import { askedChannel, askedSponsor, channel, channelNames, channelOf, channels, DEFAULT_CHANNEL, filmPath } from "./channels.ts";
import type { Config } from "./config.ts";
import {
  addCut, addStutters, addTakes, clean, cleanTake, clock, type Cut, describePlan, findStutters, findTakes, listeningCopies, markedTranscript, numberOf, type Plan, quote, readPlan, replaceWords, saveWords, splitMarked, spokenWords, writePlan,
} from "./cleaned.ts";
import { CANCELLABLE, type CheckItem, type Job, type JobStatus, type JobStore, type LooksState, type Request, requestOf, RUNNING, STARTABLE, takeOf, WAITING } from "./jobs.ts";
import { LoginError } from "./engine.ts";
import { commitPaths } from "./git.ts";
import { addToGlossary, findNames, GLOSSARY } from "./glossary.ts";
import { askedLook, defaultLook, filmLook, LOOKS } from "./looks.ts";
import { addPreference, readRulesOf, removeRule, type Rule } from "./lessons.ts";
import { describeUpdate, isNotModified, log, logReplies } from "./log.ts";
import { Library } from "./library.ts";
import { createJobDir, looksLikeAudio, makeSlug, moveFile, safeExtension } from "./media.ts";
import { plainName } from "./names.ts";
import { NotAudioError, probeAudio, probeVideo } from "./probe.ts";
import { scriptPath } from "./prompts.ts";
import { formatDuration, formatReport } from "./report.ts";
import { parseCut, parsePhrase, parseStatsSwitch, tellsOfRepeat } from "./review.ts";
import { Runner } from "./runner.ts";
import { parsePost, parseScript } from "./script.ts";
import {
  compareScript, folderName, isScriptFile, isUsable, itemsOf, maxScriptBytes, noteAnswer, parseScriptFile, planKeys, readScript, saveScript, scriptDir, type ScriptFile, stateOf, unknownComponents,
} from "./scriptfile.ts";
import { chooseKit, chosenKit, type Kit, KITS, nextKit } from "./kits.ts";
import { addAnswer, addSource, isStatsFile, statsCheckIsOn } from "./stats.ts";
import { startMessage } from "./startup.ts";
import { currentText, findJobs, label, queueText, statusText } from "./status.ts";
import { addStyles } from "./stylebot.ts";
import { currentLooks, frameOf, type LookAnswer, nextFolder, ownLook, parseLookAnswer, picksLook, pickTitle, stillOf } from "./lookpick.ts";
import { askedStyle, listStyles, readStyle, type Style, styleInScript } from "./styles.ts";
import { addTalk, lineOf } from "./talk.ts";
import { FilmError, scriptProgress, statsDone, STATUS_AFTER_STEPS, type Step } from "./steps.ts";
import { aiTime, stepTimes, timingSummary } from "./timings.ts";
import { correctWords, readWords, transcriptText, type Word, wordsPath, writeWords } from "./transcript.ts";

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

/** The setting with the channel of the next recording. Empty means the default. */
const NEXT_CHANNEL = "next_channel";
/** At the end of a message with a button for each builder. */
const WHO = "🤖 Who should build it?";
/** The setting with the script file that waits for its recording. */
const PENDING_SCRIPT = "pending_script";
/** In a recording's caption: use it as it is, without clean-up and enhancement. */
const RAW_TAG = /#(?:raw|no-?clean(?:up)?)\b/gi;
const PAIR_LIMIT_S = 10 * 60;
/** The files of an album come as separate messages, right after each other. */
const ALBUM_WAIT_MS = 4000;
const COMPARE_LIMIT_MS = 60_000;
/** Below this share of matching words, it can't be the recording of this script. */
const MIN_SAID = 0.4;
const DISK_CHECK_MS = 3600_000;
const RENDER_LIMIT_MS = 5 * 60_000;
const LISTEN_LIMIT_MS = 15 * 60_000;
/** Telegram allows 100 buttons under a message. */
const MAX_CUT_BUTTONS = 80;

/** In GB. */
async function diskSpace(dir: string): Promise<{ free: number; total: number }> {
  await mkdir(dir, { recursive: true });
  const { bavail, blocks, bsize } = await statfs(dir);
  return { free: (bavail * bsize) / 1e9, total: (blocks * bsize) / 1e9 };
}

/** A script file, before it belongs to a video. */
interface SentScript {
  text: string;
  name: string;
  caption: string;
  /** When it was sent, in seconds. */
  date: number;
}

/** Telegram's limit for one message is 4096 characters. */
const MAX_EDIT = 4000;
/** Telegram allows this many characters under a video. */
const MAX_CAPTION = 1024;
/** Below this share of matching words, a text can't be a correction of the transcript. */
const MIN_KEPT = 0.5;

function splitText(text: string): string[] {
  return text.match(/[^]{1,4000}(?=\s|$)/g)?.map((part) => part.trim()) ?? [text];
}

export function createBot(config: Config, store: JobStore, steps: Step[], nameScript: (topic: string) => Promise<string> = async (topic) => plainName(topic), assistant?: Assistant) {
  const bot = new Bot(config.botToken, { client: { apiRoot: config.apiRoot } });
  const chatId = config.allowedChatId;
  const builders = config.builders ?? loadDefaults({});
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
      const fixable = error instanceof FilmError;
      store.setFault(job.id, fixable ? describe(config, error) : "");
      const buttons = new InlineKeyboard().text("Retry", `start:${job.id}`);
      if (fixable) buttons.text("🔧 Fix", `fix:${job.id}`);
      const text =
        error instanceof LoginError
          ? `🔑 ${error.who} isn't logged in, so ${job.slug} is on hold.\n\n${reason}`
          : `❌ ${job.slug} failed while ${label(step).toLowerCase()}:\n\n${reason}${fixable ? "\n\nRetry runs it again as it is. Fix has the AI repair the film first." : ""}`;
      bot.api
        .sendMessage(chatId, text, { reply_markup: buttons })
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
    split: async (jobId, twinId) => {
      const [job, twin] = [store.get(jobId)!, store.get(twinId)!];
      const line = (one: Job) => `${one.slug}\n${describeSettings(settingsFor(one, undefined, builders))}`;
      await bot.api
        .sendMessage(chatId, `⚖️ This is two videos now, built one after the other:\n\n${line(job)}\n\n${line(twin)}\n\nEach gets its own preview. Reply to one to change only that one.`)
        .catch((e) => logError(config, e));
      publishStatus(twinId);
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

  const styles = addStyles(bot, config, store, assistant, { describe: (error) => describe(config, error), logError: (error) => logError(config, error) });

  /** /sports or /tech on its own is for the next recording. With a video, it moves one that isn't started yet. */
  const channelCommand = (name: string): Command => ({
    name,
    args: "[video]",
    does: `Make the next recording a ${name} video, or move a saved one there`,
    async run(ctx) {
      if (!String(ctx.match ?? "").trim()) {
        store.set(NEXT_CHANNEL, name);
        await ctx.reply(`The next recording you send is for ${name}.`);
        return;
      }
      const job = await pickJob(ctx, name, ["received"]);
      if (job) await ctx.reply(store.setChannel(job.id, name) ? `${job.slug} is for ${name} now.` : `${job.slug} is already started.`);
    },
  });

  const commands: Command[] = [
    { name: "queue", does: "Show everything that's running, waiting or saved", run: (ctx) => ctx.reply(queueText(store)) },
    { name: "status", does: "Show what's running now and for how long", run: (ctx) => ctx.reply(currentText(store)) },
    { name: "go", args: "<video>", does: "Start a saved video, or show what's waiting for you again", run: go },
    { name: "script", args: "<topic>", does: "Write a script for you to record", run: script },
    { name: "cancel", args: "[video]", does: "Cancel the running video, or the one you name", run: cancel },
    { name: "lessons", args: "<video>", does: "Look for lessons in an archived video's feedback", run: lessons },
    ...channelNames().toReversed().map(channelCommand),
    { name: "rules", does: "List your confirmed rules, and remove any of them", run: rules },
    { name: "stats", args: "[on|off]", does: "Switch the stats check for sports videos on or off", run: statsCommand },
    { name: "kit", args: "[hyper|classic]", does: "Choose how new sports videos are drawn", run: kitCommand },
    ...styles.commands,
    { name: "disk", does: "Show the server's free space and the last backup", run: disk },
    { name: "help", does: "List the commands", run: (ctx) => ctx.reply(help) },
  ];
  const help = [
    "Send me a voiceover as a file, with the topic as the caption.",
    `For another channel, add its tag: ${channelNames().filter((name) => name !== DEFAULT_CHANNEL).map((name) => `#${name}`).join(", ")}. Without one it's a ${DEFAULT_CHANNEL} video.`,
    "With a script file: send the .md and the recording together, or the .md first and the recording within 10 minutes. To correct one, send the .md again with the same Video ID.",
    "Stats for a video: send a CSV or JSON file with the source and date as its caption. To pick the video, reply to one of its messages.",
    "For another look than the usual one, name it there, like: doordash dispatch, look: blueprint",
    "As a tag it works too: #look-blueprint",
    `Looks: ${LOOKS.join(", ")}`,
    "To reuse the look of an earlier video, save it with /savestyle <name>. Then name it in a caption, like: Bears playoff odds, style: pixel-arcade, in navy and orange",
    "Then choose who builds it with a button, or put #claude or #astra in the caption. Also #model-<name> and #effort-<low|medium|high|xhigh|max>.",
    "To use a recording exactly as you send it, without clean-up and enhancement, tap Skip clean-up, or put #raw in the caption. Upload new audio, while you check a transcript, uses the new one as it is too, unless you tap Clean it up.",
    "Every new sports video, and every redo, starts with six ideas in words, each with the places the film would go to. Tick two, and I draw a storyboard of three frames for each. Pick one, and I build it. You can also write what you want, like: A with C's ending, B but darker, new ideas. With the classic kit it's four stills instead. A saved style skips all of it.",
    "With #compare, both build the same recording, one after the other, and you get two previews. Changes always go to the one that made the video.",
    "",
    "Or just write what you want, like: what was that video about restaurants? Send me yesterday's video. Do the DoorDash one over with more color.",
    "I ask before I do anything slow, costly or permanent.",
    "",
    "While you check a transcript: Find stutters listens again, slowed down, for stutters I missed. Find a repeat looks for a phrase you said twice, and cut 0:47–0:48 cuts that part. Times are in your original recording.",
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

  const allRules = () => readRulesOf(config.repoDir, channels().map(({ preferences }) => preferences));
  const ruleText = ({ section, text, file }: Rule & { file: string }) => {
    const of = channels().find(({ preferences }) => preferences === file)!.name;
    return `${of === DEFAULT_CHANNEL ? "" : `${of[0]!.toUpperCase()}${of.slice(1)}: `}${section}\n\n${text}`;
  };
  async function dropRule(id: string): Promise<Rule | undefined> {
    const rule = (await allRules()).find((r) => r.id === id);
    if (!rule || !(await removeRule(config.repoDir, id, rule.file))) return undefined;
    await commitPaths(config.repoDir, [rule.file], `Preferences: removed "${rule.text}"`);
    return rule;
  }
  const removeButton = (id: string) => new InlineKeyboard().text("Remove", `rule:${id}`);

  async function rules(ctx: Context): Promise<void> {
    const all = await allRules();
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
    else if (job.kind === "video" && job.engine === null) await ctx.reply(`${job.slug}\n\n${WHO}`, { reply_markup: startButtons(job) });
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

  bot.callbackQuery(/^start:(\d+)(?::(claude|codex))?$/, async (ctx) => {
    const id = Number(ctx.match[1]);
    if (await noRoom(ctx, store.get(id))) {
      await ctx.answerCallbackQuery();
      return;
    }
    const builder = ctx.match[2] as BuilderName | undefined;
    const started = queueJob(id, builder);
    // Buttons first: answering fails if the tap is old (the bot was off).
    const text = ctx.callbackQuery.message?.text;
    if (started && builder && text?.endsWith(WHO)) {
      // What was chosen takes the place of the question.
      await ctx.editMessageText(text.slice(0, -WHO.length) + describeSettings(settingsFor(store.get(id)!, undefined, builders))).catch((error) => logError(config, error));
    } else await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: started ? `Added to the queue${builder ? ` for ${shortTitle(builder, builders)}` : ""}` : "Already started" });
  });

  /** Under a failure that's in the film itself: the AI gets the error and repairs it. */
  bot.callbackQuery(/^fix:(\d+)$/, async (ctx) => {
    const id = Number(ctx.match[1]);
    if (await noRoom(ctx, store.get(id))) {
      await ctx.answerCallbackQuery();
      return;
    }
    const started = store.startFix(id);
    if (started) enqueued(id);
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: started ? "The AI will fix it" : "Already started" });
  });

  bot.callbackQuery(/^raw:(\d+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    if (!job || !store.setRaw(job.id, !job.raw)) {
      await setButtons(ctx, undefined);
      await ctx.answerCallbackQuery({ text: "Already started" });
      return;
    }
    await setButtons(ctx, startButtons(store.get(job.id)!));
    await ctx.answerCallbackQuery({ text: job.raw ? "I'll clean it up" : "I'll use it as it is" });
  });

  bot.callbackQuery(/^later:(\d+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    await setButtons(ctx, job && STARTABLE.includes(job.status) ? startButtons(job, false) : undefined);
    await ctx.answerCallbackQuery({ text: "Saved for later" });
  });

  /** A button for each builder, unless a tag already chose one. */
  function startButtons({ id, engine, kind, status, raw }: Pick<Job, "id" | "engine" | "kind" | "status" | "raw">, later = true): InlineKeyboard {
    const buttons = new InlineKeyboard();
    if (engine !== null) buttons.text("Start", `start:${id}`);
    else {
      for (const builder of BUILDERS) buttons.text(`Use ${shortTitle(builder, builders)}`, `start:${id}:${builder}`);
      if (later) buttons.row();
    }
    if (later) buttons.text("Later", `later:${id}`);
    // Only before it starts: that's when it's cleaned up.
    if (kind === "video" && status === "received") buttons.row().text(raw ? "🎙 Clean-up is off: tap to turn it on" : "🎙 Skip clean-up and enhancement", `raw:${id}`);
    return buttons;
  }

  /** The caption named a style that can't be used. Nothing is guessed, and it's only started after a choice. */
  async function askStyle(ctx: Context, job: Job, report: string, why: string): Promise<void> {
    const fitting = listStyles(config.repoDir).filter(({ source }) => source.channel === job.channel);
    const buttons = fitting.slice(0, 20).reduce((keyboard, { name }) => keyboard.text(name, `use-style:${job.id}:${name}`).row(), new InlineKeyboard());
    const all = fitting.length > 0 ? `\n\nThese are saved for ${job.channel}:\n\n${fitting.map(({ name, about }) => `${name}\n${about}`).join("\n\n")}` : `\n\nNo style is saved for ${job.channel} yet.`;
    await ctx.reply(`${report.slice(0, MAX_EDIT - 1500)}\n\n❓ ${why} Pick one below, or go on without.${all.slice(0, 1200)}`, { reply_markup: buttons.text("No saved style", `use-style:${job.id}:none`) });
  }

  bot.callbackQuery(/^use-style:(\d+):([a-z0-9-]+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    const style = readStyle(config.repoDir, ctx.match[2]!);
    const open = job?.status === "received" && (ctx.match[2] === "none" || style?.source.channel === job.channel);
    if (open) {
      store.setStyle(job.id, style?.name ?? null);
      const text = ctx.callbackQuery.message?.text ?? job.slug;
      await ctx.editMessageText(`${text.split("\n\n❓")[0]}\n\nStyle: ${style?.name ?? "none"}${job.engine === null ? `\n\n${WHO}` : ""}`, { reply_markup: startButtons(job) });
    } else await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: open ? (style ? `Style: ${style.name}` : "No saved style") : "Not possible any more" });
  });

  bot.callbackQuery(/^look:(\d+):([a-z]+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    const look = ctx.match[2]!;
    const open = job?.status === "received" && LOOKS.includes(look);
    if (open) {
      store.setLook(job.id, look);
      const text = ctx.callbackQuery.message?.text ?? job.slug;
      await ctx.editMessageText(`${text.split("\n\n❓")[0]}\n\nLook: ${look}${job.engine === null ? `\n\n${WHO}` : ""}`, { reply_markup: startButtons(job) });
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
    if (!plan?.stale) await ctx.answerCallbackQuery({ text: confirmed ? (picksLook(store.get(id)!, config.repoDir) ? "Making looks to pick from next" : "Building it next") : "Already confirmed" });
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
    const { job } = open;
    const { plan, cut } = await inTurn(async () => {
      const plan = (await readPlan(job))!;
      const cut = plan.cuts.find((c) => c.id === Number(ctx.match[3]));
      if (cut) cut.cut = !cut.cut;
      else if (ctx.match[1] === "pauses") plan.shorten_pauses = !plan.shorten_pauses;
      else return { plan, cut }; // it became part of another cut
      plan.stale = true;
      await writePlan(job, plan);
      return { plan, cut };
    });
    await ctx
      .editMessageText(describePlan(plan), { reply_markup: cutButtons(job, plan) })
      .catch((error) => logError(config, error));
    await ctx.answerCallbackQuery({ text: ctx.match[1] === "cut" && !cut ? "That's part of another cut now" : cut ? `${cut.cut ? "Cut" : "Kept"}: ${quote(cut)}` : plan.shorten_pauses ? "Shortened" : "Kept" });
  });

  /** Changes to a plan, one after the other: a search for a repeat can finish while a button is tapped or the take is made. */
  let planning: Promise<unknown> = Promise.resolve();
  function inTurn<T>(work: () => Promise<T>): Promise<T> {
    const result = planning.then(work);
    planning = result.catch(() => {});
    return result;
  }

  bot.callbackQuery(/^repeat:(\d+)$/, async (ctx) => {
    const open = await openPlan(ctx, Number(ctx.match[1]));
    if (!open) return;
    await ctx.answerCallbackQuery();
    if (!open.job.take_path) return void (await ctx.reply(noCuts(open.job)));
    store.expect(open.job.id, "repeat");
    await ctx.reply("What did you say more than once? Send me the words, and roughly when if you know, like:\n\nand it ends 0:47\n\nWith a time I listen 10 seconds around it, which is quick. Without one I listen to the whole recording. Times are in your original recording.");
  });

  /** Jobs that are being listened to again. */
  const listening = new Set<number>();
  bot.callbackQuery(/^stutters:(\d+)$/, async (ctx) => {
    const open = await openPlan(ctx, Number(ctx.match[1]));
    if (!open) return;
    const { job, plan } = open;
    if (listening.has(job.id)) return void (await ctx.answerCallbackQuery({ text: "I'm still listening" }));
    await ctx.answerCallbackQuery();
    if (!job.take_path) return void (await ctx.reply(noCuts(job)));
    listening.add(job.id);
    void rescan(ctx, job, plan)
      .catch(async (error) => {
        logError(config, error);
        await ctx.reply(`I couldn't listen for stutters: ${describe(config, error).slice(0, 400)}`, { reply_markup: new InlineKeyboard().text("Try again", `stutters:${job.id}`) }).catch((e) => logError(config, e));
      })
      .finally(() => listening.delete(job.id));
  });

  /** Listens once more to what's left after the cuts. The bot goes on in the meantime. */
  async function rescan(ctx: Context, job: Job, { stale, kept }: Plan): Promise<void> {
    const seconds = kept.reduce((sum, [start, end]) => sum + end - start, 0);
    await ctx.reply(`👂 Listening for stutters in ${job.slug}, slowed down. This takes about ${Math.max(1, Math.ceil(seconds / 45))} min.`);
    // It listens to the cleaned-up take, so that has to have the newest cuts.
    if (stale && !(await renderCuts(ctx, job))) return;
    const found = await findStutters(config.repoDir, AbortSignal.timeout(LISTEN_LIMIT_MS), job);
    const result = await inTurn(async () => {
      const now = store.get(job.id)!;
      const plan = now.status === "awaiting_transcript" && now.take_path ? await readPlan(now) : null;
      if (!plan) return null;
      const added = addStutters(plan, found);
      if (added.length > 0) await writePlan(now, plan);
      return { added, plan, now };
    });
    if (!result) return void (await ctx.reply(`I'm done listening to ${job.slug}, but you've gone on with it in the meantime, so I haven't changed anything.`));
    const { added, plan, now } = result;
    if (added.length === 0) {
      await ctx.reply("I don't hear any more stutters. Nothing has changed.\n\nIf there is one, cut it yourself with its times in your original recording, like: cut 0:47.1–0:47.6");
      return;
    }
    const line = (cut: Cut) => `${numberOf(plan, cut.id)}. ${quote(cut)} at ${clock(Math.round(cut.start * 10) / 10)}`;
    const [sure, unsure] = [added.filter((cut) => cut.cut), added.filter((cut) => !cut.cut)];
    await ctx.reply(
      [
        `Found ${added.length} more. Times are in your original recording.`,
        sure.length > 0 && `Cut:\n${sure.map(line).join("\n")}`,
        unsure.length > 0 && `Maybe a stutter, so not cut unless you tap it:\n${unsure.map(line).join("\n")}`,
      ].filter(Boolean).join("\n\n").slice(0, MAX_EDIT),
    );
    await sendCuts(now, plan);
  }

  const noCuts = (job: Job) => `${job.slug} uses your original recording, with nothing cut. Tap Use the cleaned-up one first, if it has that button.`;

  /** Looks for the takes of a phrase, and cuts all but the last one. The bot goes on while it listens. */
  async function findRepeat(ctx: Context, job: Job, phrase: string, about: number | null): Promise<void> {
    const plan = await readPlan(job);
    if (!plan || !job.take_path) return void (await ctx.reply(noCuts(job)));
    const again = (text: string) => ctx.reply(text, { reply_markup: new InlineKeyboard().text("Find a repeat", `repeat:${job.id}`) });
    if (job.expects === "repeat") store.expectNothing();
    if (!/[\p{L}\p{N}]/u.test(phrase)) return void (await again("I need the words that you said more than once."));
    if (about !== null && about > plan.length) return void (await again(`The recording is only ${formatDuration(plan.length)} long, so I haven't looked.`));
    const where = about === null ? "in the whole recording" : `around ${clock(about)}`;
    await ctx.reply(`👂 Listening for "${phrase}" ${where}…`);
    void (async () => {
      const takes = await findTakes(config.repoDir, AbortSignal.timeout(LISTEN_LIMIT_MS), job, phrase, about);
      const result = await inTurn(async () => {
        const now = store.get(job.id)!;
        const plan = now.status === "awaiting_transcript" && now.take_path ? await readPlan(now) : null;
        if (!plan) return null;
        const found = addTakes(plan, takes);
        if (found.added.length > 0) await writePlan(now, plan);
        return { ...found, plan, now };
      });
      if (!result) return void (await ctx.reply(`I found "${phrase}" ${takes.length} times in ${job.slug}, but you've gone on with it in the meantime, so I haven't changed anything.`));
      const { added, last, gone, plan, now } = result;
      if (added.length === 0) {
        const times = takes.map((take) => clock(Math.round(take.start * 10) / 10)).join(" and ");
        const heard = takes.length === 0 ? `I don't hear "${phrase}" ${where}.` : takes.length === 1 ? `I only hear "${phrase}" once ${where}, at ${times}.` : `I hear "${phrase}" at ${times}, ${gone > 0 ? "and all but the last are cut already" : "and that's in the list already"}.`;
        return void (await again(`${heard} Nothing has changed.\n\nTry again with other words${about === null ? "" : ", or without the time to search everything"}. Or cut it yourself, like: cut 0:47–0:48`));
      }
      const cuts = added.map((cut) => `${numberOf(plan, cut.id)}. ${quote(cut)} at ${clock(Math.round(cut.start * 10) / 10)}${cut.cut ? "" : ", which I haven't cut: the next time is much later, so it may be meant"}`);
      await ctx.reply(`Found "${phrase}" ${takes.length} times. The last one stays, at ${clock(Math.round(last!.start * 10) / 10)}. New in the list:\n${cuts.join("\n")}`);
      await sendCuts(now, plan);
    })().catch(async (error) => {
      logError(config, error);
      await again(`I couldn't listen for that: ${describe(config, error).slice(0, 400)}`).catch((e) => logError(config, e));
    });
  }

  /** "cut 0:47–0:48" */
  async function cutRange(ctx: Context, job: Job, range: ReturnType<typeof parseCut>): Promise<void> {
    const plan = await readPlan(job);
    if (!plan || !job.take_path) return void (await ctx.reply(noCuts(job)));
    if (range === null || range === "unclear") return void (await ctx.reply("I can't read those times. Write it like: cut 0:47–0:48, or more precisely: cut 0:47.1–0:47.6"));
    const { start, end } = range;
    if (start >= end) return void (await ctx.reply("The second time has to be later than the first, like: cut 0:47–0:48"));
    if (start >= plan.length) return void (await ctx.reply(`The recording is only ${formatDuration(plan.length)} long. Times are in your original recording.`));
    const added = await inTurn(async () => {
      const plan = (await readPlan(job))!;
      const cut = addCut(plan, { kind: "manual", start, end: Math.min(end, plan.length), cut: true });
      if (cut) await writePlan(job, plan);
      return cut && { cut, plan };
    });
    if (!added) return void (await ctx.reply(`${clock(start)}–${clock(end)} is cut already.`));
    if (job.expects) store.expectNothing();
    await sendCuts(job, added.plan);
  }

  /** A message about a video whose transcript is being checked. */
  async function review(ctx: Context, job: Job, text: string): Promise<unknown> {
    const range = parseCut(text);
    if (range) return cutRange(ctx, job, range);
    const { phrase, about } = parsePhrase(text);
    if (job.expects === "repeat") return findRepeat(ctx, job, phrase, about);
    const plan = await readPlan(job);
    const words = plan ? spokenWords(job, plan) : await readWords(takeOf(job));
    // The whole transcript, corrected. Asked for, a text of about that length gets an answer about it too.
    const isWhole = correctWords(words, text).kept >= MIN_KEPT || (job.expects === "transcript" && text.split(/\s+/).length >= words.length / 2);
    if (isWhole) return correctTranscript(ctx, job, text);
    if (tellsOfRepeat(text)) return findRepeat(ctx, job, phrase, about);
    if (!talk) return job.expects === "transcript" ? correctTranscript(ctx, job, text) : explainCheck(ctx, job);
    talk.hear(ctx, text, job);
  }

  async function explainCheck(ctx: Context, job: Job): Promise<void> {
    const canCut = job.take_path !== null;
    const keyboard = new InlineKeyboard().text("Edit the words", `transcript-edit:${job.id}`);
    if (canCut) keyboard.row().text("Find stutters", `stutters:${job.id}`).text("Find a repeat", `repeat:${job.id}`);
    await ctx.reply(
      [
        `${job.slug} isn't built yet. It's waiting for you to check the transcript, so this is what can change now:`,
        ...(canCut ? ["- A stutter I missed: tap Find stutters.", "- Something you said twice: tap Find a repeat.", "- Any other part: write its times, like cut 0:47–0:48."] : []),
        "- A word I misheard: tap Edit the words.",
        "",
        "Wishes for the video itself can come once you've seen the preview. If you meant another video, reply to it or name it.",
      ].join("\n"),
      { reply_markup: keyboard },
    );
  }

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

  bot.callbackQuery(/^newtake:(\d+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    if (job?.status !== "awaiting_transcript") {
      await setButtons(ctx, undefined);
      await ctx.answerCallbackQuery({ text: "Already confirmed" });
      return;
    }
    store.expect(job.id, "take-raw");
    await ctx.answerCallbackQuery();
    await ctx.reply(newTakeText(job, true), { reply_markup: newTakeButtons(job, true) });
  });

  /** A new recording is usually one fixed by hand, so by default it's used as it is. */
  const newTakeText = (job: Job, raw: boolean) =>
    `OK. Send me the new recording for ${job.slug} as a file (📎 → File). It replaces this one. The script, channel and settings stay as they are.\n\n${
      raw ? "🎙 I'll use it exactly as you send it: no clean-up, no enhancement, nothing cut. You only check the words." : "🎙 I'll clean it up and enhance it again, and show you what I cut."
    }`;

  const newTakeButtons = (job: Job, raw: boolean) =>
    new InlineKeyboard()
      .text(raw ? "Clean it up after all" : "Skip clean-up and enhancement", `newtake-raw:${job.id}:${raw ? "off" : "on"}`)
      .row().text("Never mind, keep this one", `newtake-no:${job.id}`);

  bot.callbackQuery(/^newtake-raw:(\d+):(on|off)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    if (job?.status !== "awaiting_transcript" || (job.expects !== "take" && job.expects !== "take-raw")) {
      await setButtons(ctx, undefined);
      await ctx.answerCallbackQuery({ text: "That's settled already" });
      return;
    }
    const raw = ctx.match[2] === "on";
    store.expect(job.id, raw ? "take-raw" : "take");
    await ctx.editMessageText(newTakeText(job, raw), { reply_markup: newTakeButtons(job, raw) }).catch((error) => logError(config, error));
    await ctx.answerCallbackQuery({ text: raw ? "I'll use it as it is" : "I'll clean it up" });
  });

  bot.callbackQuery(/^newtake-no:(\d+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    if (job?.expects === "take" || job?.expects === "take-raw") store.expectNothing();
    await setButtons(ctx, undefined);
    await ctx.answerCallbackQuery({ text: job?.status === "awaiting_transcript" ? "Keeping this recording" : "OK" });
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

  /** The same question again for the AI, now that there may be more to find the answer in. */
  function checkStatsAgain(id: number): boolean {
    if (!store.transition(id, ["awaiting_stats"], "queued")) return false;
    if (store.get(id)!.expects) store.expectNothing();
    enqueued(id);
    return true;
  }

  async function statsCommand(ctx: Context): Promise<void> {
    const asked = String(ctx.match ?? "").trim().toLowerCase();
    if (asked === "on" || asked === "off") return switchStatsCheck(ctx, asked);
    const on = statsCheckIsOn(store);
    await ctx.reply(
      on ? "The stats check is on. For sports videos I compare every number with its source and with what you say, and stop to ask if they differ."
        : "The stats check is off. Sports videos are built with the numbers as they are.",
      { reply_markup: new InlineKeyboard().text(on ? "Turn it off" : "Turn it on", `stats-check:${on ? "off" : "on"}`) },
    );
  }

  /** Off also lets the videos go on that were only waiting for an answer about their stats. */
  async function switchStatsCheck(ctx: Context, to: "on" | "off"): Promise<void> {
    store.set("stats_check", to);
    if (to === "on") {
      await ctx.reply("The stats check is on again, from the next version of each sports video.");
      return;
    }
    const waiting = store.withStatus("awaiting_stats").filter((job) => channelOf(job).stats);
    await ctx.reply(
      `The stats check is off. I build sports videos with the numbers as they are and don't ask about them, so a wrong one can end up on screen. Each preview's list says it wasn't checked. /stats turns it back on.${
        waiting.length > 0 ? `\n\nGoing on with ${waiting.map(({ slug }) => slug).join(", ")}.` : ""
      }`,
    );
    for (const { id } of waiting) checkStatsAgain(id);
  }

  bot.callbackQuery(/^stats-check:(on|off)$/, async (ctx) => {
    await setButtons(ctx, undefined);
    await switchStatsCheck(ctx, ctx.match[1] as "on" | "off");
    await ctx.answerCallbackQuery();
  });

  const ABOUT_KIT: Record<Kit, string> = {
    hyper: "hyper: drawn scenes with light, texture and a camera that moves through them. A draft takes a few minutes longer.",
    classic: "classic: the first kit, with flat pictures and charts. It renders the fastest.",
  };

  async function kitCommand(ctx: Context): Promise<void> {
    const asked = String(ctx.match ?? "").trim().toLowerCase();
    const to = KITS.find((kit) => kit === asked);
    if (to) return switchKit(ctx, to);
    const now = chosenKit(store, channel("sports"));
    const buttons = new InlineKeyboard();
    for (const kit of KITS) if (kit !== now) buttons.text(`Use ${kit}`, `kit:${kit}`);
    await ctx.reply(`New sports videos and redos use the ${now} kit.\n\n${KITS.map((kit) => ABOUT_KIT[kit]).join("\n\n")}`, { reply_markup: buttons });
  }

  async function switchKit(ctx: Context, to: Kit): Promise<void> {
    chooseKit(store, channel("sports"), to);
    await ctx.reply(`From now on I make new sports videos and redos with the ${to} kit. Videos that are already made keep theirs, also when you ask for changes. Looks that are waiting for your pick stay in the kit they were drawn in: "4 new ones" draws them in this one.${to === "hyper" ? " Videos that Codex builds, also with #compare, stay classic: it can't draw with this kit." : ""}`);
  }

  bot.callbackQuery(/^kit:(hyper|classic)$/, async (ctx) => {
    await setButtons(ctx, undefined);
    await switchKit(ctx, ctx.match[1] as Kit);
    await ctx.answerCallbackQuery();
  });

  async function answerStats(ctx: Context, job: Job, text: string): Promise<void> {
    if (!channelOf(job).stats) {
      await ctx.reply(`Please put that in the script file of ${job.slug}, and send me the corrected .md.`);
      return;
    }
    await addAnswer(config.repoDir, job, text);
    if (job.script) {
      await noteAnswer(config.repoDir, job, text);
      store.set(scriptProgress(job), "answered");
    }
    if (checkStatsAgain(job.id)) await ctx.reply(`Got it. I'm checking the stats of ${job.slug} again with that.`);
  }

  bot.callbackQuery(/^stats-(again|answer):(\d+)$/, async (ctx) => {
    const id = Number(ctx.match[2]);
    const open = store.get(id)?.status === "awaiting_stats";
    if (open && ctx.match[1] === "answer") {
      store.expect(id, "stats");
      await ctx.reply("Which number is it, where is it from, and from what date? For example: 42,184, nba.com, December 10. If it isn't a stat at all, say that.");
    } else {
      if (open) checkStatsAgain(id);
      await setButtons(ctx, undefined);
    }
    await ctx.answerCallbackQuery(open ? undefined : { text: "Already answered" });
  });

  const takesStats = (job: Job) => channelOf(job).stats !== null && !["archived", "abandoned", "cancelled"].includes(job.status);

  /** A CSV or JSON file: for the video it's a reply to, or the one that's asking for stats, or the newest one. */
  async function receiveStats(ctx: Context, file: IncomingFile): Promise<void> {
    const { caption = "", reply_to_message: repliedTo } = ctx.message!;
    const repliedJob = repliedTo && store.byMessage(repliedTo.message_id);
    const open = store.all().filter(takesStats);
    const job = repliedJob ?? open.findLast(({ status }) => status === "awaiting_stats") ?? open.at(-1);
    if (!job || !takesStats(job)) {
      await ctx.reply(job ? `${job.slug} doesn't use stats files right now.` : "There's no video this could be for. Send the recording first, with #sports in its caption.");
      return;
    }
    try {
      const { file_path: path } = await ctx.api.getFile(file.file_id);
      if (!path || !isAbsolute(path)) throw new Error("the Bot API server isn't running in --local mode");
      const name = await addSource(config.repoDir, job, file.file_name ?? "stats.csv", await readFile(path, "utf8"), { note: caption, by: "telegram" });
      await rm(path, { force: true });
      store.set(`stats:${job.id}`, ""); // what was checked before didn't know this file
      const waiting = job.status === "awaiting_stats";
      await ctx.reply(
        `Added ${name} to ${job.slug}.${caption ? "" : " If the file doesn't say where it's from and from what date, send it again with that as the caption."}`,
        { reply_markup: waiting ? new InlineKeyboard().text("Check the stats now", `stats-again:${job.id}`) : undefined },
      );
    } catch (error) {
      logError(config, error);
      await ctx.reply(`I couldn't use that file: ${describe(config, error).slice(0, 400)}`);
    }
  }

  /** What's missing, in the chat. Nothing is built until it's answered. */
  async function sendStatsQuestion(job: Job): Promise<void> {
    const parts = splitText(`📊 ${job.slug}: I need your help with the stats. I don't guess numbers, so I've stopped here.\n\n${job.error}\n\n${
      !channelOf(job).stats
        ? "Correct the .md and send it again."
        : `Reply to this with the number, its source and its date, or send a CSV or JSON file with the source and date as its caption.${job.script ? " Or correct the .md and send it again." : ""}`
    }`);
    for (const [i, part] of parts.entries()) {
      const last = i === parts.length - 1;
      const sent = await bot.api.sendMessage(chatId, part, {
        reply_markup: last && channelOf(job).stats ? new InlineKeyboard().text("Answer", `stats-answer:${job.id}`).text("Check again", `stats-again:${job.id}`).row().text("Turn the stats check off", "stats-check:off") : undefined,
      });
      store.addMessage(job.id, sent.message_id);
    }
  }

  const askText = (job: Job, item: CheckItem, items: CheckItem[]) => `❓ ${job.slug}, point ${items.indexOf(item) + 1} of ${items.length} that the script isn't 100% sure about:\n\n${item.text}`;

  /** One message for each open "Not 100% sure" item. Nothing is built until all of them are answered. */
  async function sendChecks(job: Job): Promise<void> {
    const { items } = stateOf(job)!;
    for (const item of items.filter(({ state }) => state === "open")) {
      const sent = await bot.api.sendMessage(chatId, askText(job, item, items).slice(0, MAX_EDIT), {
        reply_markup: new InlineKeyboard().text("It's right", `check-right:${job.id}:${item.id}`).text("Fix it", `check-fix:${job.id}:${item.id}`),
      });
      // Read again: an answer can come in while the others are being sent.
      const state = stateOf(store.get(job.id)!)!;
      state.items.find(({ id }) => id === item.id)?.messages.push(sent.message_id);
      store.setScript(job.id, state);
      store.addMessage(job.id, sent.message_id);
    }
  }

  /** Saves the answer to one item. After the last one, the job goes on. Returns the item, or null if it's too late for it. */
  function answerCheck(jobId: number, itemId: string, fix?: string): { item: CheckItem; left: number } | null {
    const job = store.get(jobId);
    const state = job && stateOf(job);
    const item = state?.items.find(({ id }) => id === itemId);
    if (job?.status !== "awaiting_check" || !state || !item) return null;
    item.state = fix === undefined ? "right" : "fixed";
    if (fix === undefined) delete item.fix;
    else item.fix = fix;
    if (state.asking === itemId) {
      delete state.asking;
      if (job.expects) store.expectNothing();
    }
    store.setScript(job.id, state);
    const left = state.items.filter(({ state: s }) => s === "open").length;
    if (left === 0 && store.transition(job.id, ["awaiting_check"], "queued")) {
      if (store.get(job.id)!.expects) store.expectNothing();
      enqueued(job.id);
    }
    return { item, left };
  }

  bot.callbackQuery(/^check-(right|fix):(\d+):([0-9a-f]{8})$/, async (ctx) => {
    const id = Number(ctx.match[2]);
    const itemId = ctx.match[3]!;
    const job = store.get(id);
    const state = job && stateOf(job);
    const item = state?.items.find((one) => one.id === itemId);
    if (!job || job.status !== "awaiting_check" || !item) {
      await setButtons(ctx, undefined);
      await ctx.answerCallbackQuery({ text: "Already settled" });
      return;
    }
    if (ctx.match[1] === "fix") {
      store.setScript(id, { ...state!, asking: itemId });
      store.expect(id, "check");
      await ctx.reply(`What should it be?\n\n${item.text.slice(0, 500)}\n\nIf its source or date is different too, add those.`);
      await ctx.answerCallbackQuery();
      return;
    }
    const { left } = answerCheck(id, itemId)!;
    await ctx
      .editMessageText(`${askText(job, item, state!.items)}\n\n✅ You say it's right.`.slice(0, MAX_EDIT))
      .catch((error) => logError(config, error));
    await ctx.answerCallbackQuery({ text: left > 0 ? `${left} to go` : "That's all of them" });
  });

  async function fixCheck(ctx: Context, job: Job, text: string): Promise<void> {
    const state = stateOf(job)!;
    const repliedTo = ctx.message?.reply_to_message?.message_id;
    const item = state.items.find(({ messages }) => repliedTo !== undefined && messages.includes(repliedTo)) ?? (repliedTo === undefined || job.expects === "check" ? state.items.find(({ id }) => id === state.asking) : undefined);
    const answered = item && answerCheck(job.id, item.id, text);
    if (!answered) {
      await ctx.reply("Which point is that about? Reply to the message with that point, or tap Fix it there.");
      return;
    }
    const { left } = answered;
    await ctx.reply(`Got it. Corrected: "${item.text.slice(0, 200)}" → ${text.slice(0, 500)}\n\n${left > 0 ? `${left} more to confirm.` : `That's all of them, so ${job.slug} goes on.`}`);
  }

  /** The ideas in words, with a button for each. Two of them get drawn. */
  async function sendPitches(job: Job): Promise<void> {
    const state = currentLooks(job)!;
    const heading = `${job.slug}${state.version > 1 ? ` v${state.version}` : ""}`;
    const ideas = state.pitches!.map(({ letter, name, idea, places }) => `${letter} · ${name}\n${idea}\n${places.join(" → ")}`);
    const text = `💡 ${heading}: which ideas should I draw?\n\n${ideas.join("\n\n")}\n\nTick two and tap Draw, or reply, like: "B and E", "A with C's ending", "new ones, funnier".`;
    const sent = await bot.api.sendMessage(chatId, text.slice(0, MAX_EDIT), { reply_markup: pitchButtons(job.id, state) });
    store.addMessage(job.id, sent.message_id);
  }

  function pitchButtons(id: number, { folder, pitches, ticked = [] }: LooksState): InlineKeyboard {
    const set = `${id}:${folder.slice(6)}`;
    const buttons = new InlineKeyboard();
    pitches!.forEach(({ letter }, i) => (i === 3 ? buttons.row() : buttons).text(`${ticked.includes(letter) ? "✅ " : ""}${letter}`, `pitch-tick:${set}:${letter}`));
    buttons.row();
    if (ticked.length > 0) buttons.text(`Draw ${ticked.join(" and ")}${ticked.length === 1 ? " in two styles" : ""}`, `pitch-draw:${set}`);
    return buttons.text("New ideas", `pitch-new:${set}`);
  }

  /** The ideas that a button belongs to, if they're still waiting for a choice. */
  function openPitches(id: number, set: string) {
    const open = openLooks(id, set);
    return open && open.state.pitches?.length && !open.state.chosen ? open : null;
  }

  bot.callbackQuery(/^pitch-tick:(\d+):(v\d+-\d+):([A-F])$/, async (ctx) => {
    const [, id, set, letter] = ctx.match as unknown as [string, string, string, string];
    const open = openPitches(Number(id), set);
    if (!open) {
      await setButtons(ctx, undefined);
      await ctx.answerCallbackQuery({ text: "You already answered these" });
      return;
    }
    const { ticked = [] } = open.state;
    const now = ticked.includes(letter) ? ticked.filter((one) => one !== letter) : [...ticked, letter];
    if (now.length > 2) {
      await ctx.answerCallbackQuery({ text: "I draw two at a time. Tap one of them again to untick it" });
      return;
    }
    const state = { ...open.state, ticked: now };
    store.setLooks(open.job.id, state);
    await setButtons(ctx, pitchButtons(open.job.id, state));
    await ctx.answerCallbackQuery();
  });

  bot.callbackQuery(/^pitch-(draw|new):(\d+):(v\d+-\d+)$/, async (ctx) => {
    const [, what, id, set] = ctx.match as unknown as [string, string, string, string];
    const open = openPitches(Number(id), set);
    const letters = what === "draw" ? (open?.state.ticked ?? []) : [];
    if (open && what === "draw" && letters.length === 0) {
      await ctx.answerCallbackQuery({ text: "Tick one or two first" });
      return;
    }
    await setButtons(ctx, undefined);
    if (open) await settlePitches(ctx, open.job, letters, "");
    await ctx.answerCallbackQuery(open ? undefined : { text: "You already answered these" });
  });

  /** Goes on with the ideas the owner chose, or with other ones if there are no letters. */
  async function settlePitches(ctx: Context, job: Job, letters: string[], said: string): Promise<void> {
    const { ticked: _, choosing: __, ...state } = currentLooks(job)!;
    const text = said.trim();
    const next: LooksState = letters.length > 0 ? { ...state, chosen: { letters, text } } : newPitches(job, state, text);
    if (!store.transition(job.id, ["awaiting_look"], "queued")) {
      await ctx.reply(`${job.slug} isn't waiting for a choice any more.`);
      return;
    }
    store.setLooks(job.id, next);
    if (store.get(job.id)!.expects) store.expectNothing();
    enqueued(job.id);
    const names = letters.map((letter) => `${letter} (${state.pitches!.find((pitch) => pitch.letter === letter)!.name})`).join(" and ");
    await ctx.reply(
      letters.length > 0
        ? `Got it: ${names}.${text ? " I'm passing on what you wrote, word for word." : ""} I'm drawing two storyboards of three frames each now. The video isn't built before you pick one.`
        : `OK, new ideas for ${job.slug}${text ? ", with what you said" : ""}. I'll send them when they're ready.`,
    );
  }

  /** Starts the ideas over, and remembers the ones that were turned down. */
  const newPitches = (job: Job, { chosen: _, ...state }: LooksState, text: string): LooksState =>
    ({ ...state, folder: nextFolder(config.repoDir, job), looks: [], pitches: [], pitchesBefore: [...(state.pitchesBefore ?? []), { pitches: state.pitches!, text }] });

  bot.callbackQuery(/^look-back:(\d+):(v\d+-\d+)$/, async (ctx) => {
    const open = openLooks(Number(ctx.match[1]), ctx.match[2]);
    await setButtons(ctx, undefined);
    if (!open?.state.pitches?.length || open.state.looks.length === 0) {
      await ctx.answerCallbackQuery({ text: "You already answered these" });
      return;
    }
    const { chosen: _, choosing: __, ...state } = open.state;
    store.setLooks(open.job.id, { ...state, folder: nextFolder(config.repoDir, open.job), looks: [], before: [...state.before, { folder: state.folder, looks: state.looks, text: "" }] });
    if (open.job.expects) store.expectNothing();
    await sendPitches(store.get(open.job.id)!);
    await ctx.answerCallbackQuery();
  });

  /** The two storyboards: three frames each, in one album, so they can be swiped through. */
  async function sendBoards(job: Job, state: LooksState): Promise<void> {
    const heading = `${job.slug}${state.version > 1 ? ` v${state.version}` : ""}`;
    try {
      const album = await bot.api.sendMediaGroup(chatId, state.looks.flatMap(({ letter, name, idea, frames }) =>
        frames!.map((place, i) => InputMediaBuilder.photo(new InputFile(frameOf(config.repoDir, job, state, letter, i + 1)), { caption: `${letter}${i + 1} · ${name}\n${i === 0 ? `${idea}\n` : ""}${place}`.slice(0, MAX_CAPTION) }))));
      for (const { message_id } of album) store.addMessage(job.id, message_id);
    } catch (error) {
      logError(config, error);
      await bot.api.sendMessage(chatId, `I couldn't send the pictures of ${heading}: ${describe(config, error).slice(0, 300)}\n\n/go ${job.slug} sends them again.`);
    }
    const set = `${job.id}:${state.folder.slice(6)}`;
    const text = `🎨 ${heading}: which storyboard?\n\n${state.looks.map(({ letter, name, idea, places }) => `${letter} · ${name}\n${idea}\n${places!.join(" → ")}`).join("\n\n")}\n\nThe frames show the art. The film goes to all of these places. Tap one, or reply with what you want, like: "A with B's colours", "B, but start in the rain". I build nothing before you pick.`;
    const buttons = state.looks.reduce((keyboard, { letter }) => keyboard.text(letter, `look-pick:${set}:${letter}`), new InlineKeyboard());
    const sent = await bot.api.sendMessage(chatId, text.slice(0, MAX_EDIT), { reply_markup: buttons.row().text("Back to the ideas", `look-back:${set}`).text("New ideas", `look-pick:${set}:new`) });
    store.addMessage(job.id, sent.message_id);
  }

  /** The four stills as one album, and under it what they are, with a button for each. */
  async function sendLooks(job: Job): Promise<void> {
    const state = currentLooks(job);
    if (state?.pitches?.length && !state.chosen) return sendPitches(job);
    if (state?.looks[0]?.frames) return sendBoards(job, state);
    if (!state || state.looks.length === 0) throw new Error(`${job.slug} has no looks to pick from`);
    const heading = `${job.slug}${state.version > 1 ? ` v${state.version}` : ""}`;
    try {
      const album = await bot.api.sendMediaGroup(chatId, state.looks.map(({ letter, name, idea }) =>
        InputMediaBuilder.photo(new InputFile(stillOf(config.repoDir, job, state, letter, true)), { caption: `${letter} · ${name}\n${idea}`.slice(0, MAX_CAPTION) })));
      for (const { message_id } of album) store.addMessage(job.id, message_id);
    } catch (error) {
      logError(config, error);
      await bot.api.sendMessage(chatId, `I couldn't send the pictures of ${heading}: ${describe(config, error).slice(0, 300)}\n\n/go ${job.slug} sends them again.`);
    }
    const text = `🎨 ${heading}: which look?\n\n${state.looks.map(({ letter, name, idea }) => `${letter} · ${name}\n${idea}`).join("\n\n")}\n\nAll four show the same moment and the same stats. Tap one, or reply with what you want, like: "A with C's lettering", "B but darker", "4 new ones, warmer". I build nothing before you pick.`;
    const buttons = state.looks.reduce((keyboard, { letter }) => keyboard.text(letter, `look-pick:${job.id}:${state.folder.slice(6)}:${letter}`), new InlineKeyboard());
    const sent = await bot.api.sendMessage(chatId, text.slice(0, MAX_EDIT), { reply_markup: buttons.row().text("4 new ones", `look-pick:${job.id}:${state.folder.slice(6)}:new`) });
    store.addMessage(job.id, sent.message_id);
  }

  /** The four that a button belongs to, if they're still waiting for a choice. */
  function openLooks(id: number, set?: string) {
    const job = store.get(id);
    const state = job?.status === "awaiting_look" ? currentLooks(job) : null;
    return job && state && (set === undefined || state.folder === `looks/${set}`) ? { job, state } : null;
  }

  bot.callbackQuery(/^look-pick:(\d+):(v\d+-\d+):([A-D]|new)$/, async (ctx) => {
    const [, id, set, choosing] = ctx.match as unknown as [string, string, string, string];
    const open = openLooks(Number(id), set);
    if (!open) {
      await setButtons(ctx, undefined);
      await ctx.answerCallbackQuery({ text: "You already answered these" });
      return;
    }
    store.setLooks(open.job.id, { ...open.state, choosing });
    store.expect(open.job.id, "look");
    const look = open.state.looks.find(({ letter }) => letter === choosing);
    const sent = await ctx.reply(
      look
        ? `${look.letter} · ${look.name}\n\nWhat do you like about it, or what should be different? For example: "the calm colours, but with C's lettering". I keep that with the video. Or build it as it is.`
        : `What should the new ones be like, or what didn't you like about these? Or I just ${open.state.pitches ? "think of other ideas" : "make four others"}.`,
      { reply_markup: new InlineKeyboard().text(look ? `Build ${look.letter} as it is` : open.state.pitches ? "Just new ideas" : "Just make 4 new ones", `look-now:${id}:${set}:${choosing}`).text("Back", "never-mind") },
    );
    store.addMessage(open.job.id, sent.message_id);
    await ctx.answerCallbackQuery();
  });

  bot.callbackQuery(/^look-now:(\d+):(v\d+-\d+):([A-D]|new)$/, async (ctx) => {
    const [, id, set, choice] = ctx.match as unknown as [string, string, string, string];
    const open = openLooks(Number(id), set);
    await setButtons(ctx, undefined);
    if (open) await settleLook(ctx, open.job, { letters: choice === "new" ? [] : [choice], fresh: choice === "new", leads: true }, "");
    await ctx.answerCallbackQuery(open ? undefined : { text: "You already answered these" });
  });

  /** Goes on with what the owner chose: to the film, or to four other stills. */
  async function settleLook(ctx: Context, job: Job, { letters, fresh }: LookAnswer, said: string): Promise<void> {
    const { choosing: _, ...state } = currentLooks(job)!;
    const text = said.trim();
    const before = [...state.before, { folder: state.folder, looks: state.looks, text }];
    const next: LooksState = fresh
      ? state.pitches ? newPitches(job, { ...state, before }, "") : { ...state, folder: nextFolder(config.repoDir, job), looks: [], before }
      : { ...state, pick: { letters, text } };
    if (!store.transition(job.id, ["awaiting_look"], "queued")) {
      await ctx.reply(`${job.slug} isn't waiting for a look any more.`);
      return;
    }
    store.setLooks(job.id, next);
    if (store.get(job.id)!.expects) store.expectNothing();
    enqueued(job.id);
    await ctx.reply(
      fresh
        ? `OK, ${state.pitches ? "new ideas" : "four other looks"} for ${job.slug}${text ? ", with what you said" : ""}. I'll send them when they're ready.`
        : `Got it: ${pickTitle(next)}.${text ? ` I'm passing on what you wrote, word for word, and keep it in the video's notes.` : ""} I'm building the full video to match it now.`,
    );
  }

  async function answerLook(ctx: Context, job: Job, text: string): Promise<void> {
    const state = currentLooks(job)!;
    const asked = askedStyle(config.repoDir, text);
    const wrong = noStyle(asked, job.channel);
    if (wrong) return void (await styles.list(ctx, `${wrong} So I haven't started anything for ${job.slug}.`));
    if (asked.style) {
      // A saved style has its look already, so there's nothing left to pick.
      if (!store.transition(job.id, ["awaiting_look"], "queued")) return;
      const request = requestOf(job);
      if (request) store.updateRequest(job.id, { text: [request.text, text].filter(Boolean).join("\n\n") });
      else store.setStyle(job.id, asked.style.name);
      if (job.expects) store.expectNothing();
      enqueued(job.id);
      await ctx.reply(`OK, ${job.slug} gets the saved style ${asked.style.name} instead.`);
      return;
    }
    if (state.pitches?.length && !state.chosen) {
      const answer = parseLookAnswer(text, state.pitches.map(({ letter }) => letter));
      if (answer) return settlePitches(ctx, job, answer.letters, text);
      await ctx.reply(`Which ideas is that about? Name their letters, like: "B and E", or say "new ones". The ideas for ${job.slug} are:\n${state.pitches.map(({ letter, name }) => `${letter} · ${name}`).join("\n")}`);
      return;
    }
    const { choosing } = job.expects === "look" ? state : {};
    const answer = parseLookAnswer(text, state.looks.map(({ letter }) => letter));
    if (answer?.fresh) return settleLook(ctx, job, answer, text);
    if (choosing === "new") return settleLook(ctx, job, { letters: [], fresh: true, leads: true }, text);
    // After a tap on A, "with C's lettering" is about A, and "no, B" isn't.
    if (choosing && !answer?.leads) return settleLook(ctx, job, { letters: [...new Set([choosing, ...(answer?.letters ?? [])])], fresh: false, leads: true }, text);
    if (answer) return settleLook(ctx, job, answer, text);
    await ctx.reply(`Which look is that about? Start with its letter, like: "A, ${text.slice(0, 80)}". Or say "${state.pitches ? "new ideas" : "4 new ones"}". The ${state.pitches ? "storyboards" : "four"} for ${job.slug} are:\n${state.looks.map(({ letter, name }) => `${letter} · ${name}`).join("\n")}`);
  }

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
        ? `I'll start ${job.slug} over with the same recording. What didn't you like, or what should it be instead?${job.style ? `\n\nIt's in the saved style ${job.style}. To keep that, add: style: ${job.style}` : ""}`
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
      await askAboutTwin(ctx, id);
      return;
    }
    await ctx.answerCallbackQuery({ show_alert: true, text: whyNotApproved(store.get(id), version) });
  });

  /** One of a #compare was chosen. The other is a video of its own, so nothing happens to it by itself. */
  async function askAboutTwin(ctx: Context, id: number): Promise<void> {
    const twin = store.get(store.get(id)?.twin_id ?? -1);
    if (!twin || twin.approved || !CANCELLABLE.includes(twin.status)) return;
    await ctx.reply(`⚖️ ${twin.slug}, the other one of this comparison, is still there (${label(twin.status)}). If you don't need it any more: /cancel ${twin.slug}`);
  }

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
    const rule = (await allRules()).find((r) => r.id === id);
    if (!rule || (action === "rule-remove" && !(await dropRule(id)))) {
      await setButtons(ctx, undefined);
      await ctx.answerCallbackQuery({ text: "That rule is already gone" });
      return;
    }
    if (action === "rule-remove") {
      await ctx.editMessageText(`🗑 Removed:\n\n${rule.text}`).catch((error) => logError(config, error));
      await ctx.answerCallbackQuery({ text: "Removed" });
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
        const { preferences } = channelOf(store.get(lesson.job_id)!);
        await addPreference(config.repoDir, lesson, preferences);
        await commitPaths(config.repoDir, [preferences], `Preferences: ${lesson.rule}`);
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
        if (store.approve(job.id, version)) {
          enqueued(job.id);
          await askAboutTwin(ctx, job.id);
        } else await ctx.reply(`${job.slug}: ${whyNotApproved(store.get(job.id), version)}`);
      },
      script: writeScript,
      async lessons(ctx, job) {
        if (store.learnAgain(job.id)) enqueued(job.id);
        else await ctx.reply(`${job.slug} is being worked on.`);
      },
      async removeRule(ctx, rule) {
        if (!(await dropRule(rule.id))) return ctx.reply("That rule is already gone.");
        return ctx.reply(`🗑 Removed:\n\n${rule.text}`);
      },
      saveStyle: styles.save,
      styles: (ctx) => styles.list(ctx),
      showStyle: styles.show,
      findRepeat: (ctx, job, phrase, about) => findRepeat(ctx, job, phrase, about === null ? null : parsePhrase(`x ${about}`).about),
      explainCheck,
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

  bot.on("message:voice", async (ctx) => {
    if (pendingScript(ctx.message.date)) await receiveVoiceover(ctx, ctx.message.voice);
    else {
      await ctx.reply(
        "That's a Telegram voice note, which is compressed. Please record in a recorder app and send the original file instead (📎 → File).",
      );
    }
  });

  /** The files of albums that are still coming in. */
  const albums = new Map<string, { files: { ctx: Context; file: IncomingFile }[]; timer?: NodeJS.Timeout }>();

  bot.on(["message:audio", "message:document"], async (ctx) => {
    const file: IncomingFile = (ctx.message.audio ?? ctx.message.document)!;
    const group = ctx.message.media_group_id;
    if (!group) return receiveFile(ctx, file);
    const album = albums.get(group) ?? { files: [] };
    albums.set(group, album);
    album.files.push({ ctx, file });
    clearTimeout(album.timer);
    album.timer = setTimeout(() => {
      albums.delete(group);
      receiveAlbum(album.files).catch((error) => logError(config, error));
    }, ALBUM_WAIT_MS);
  });

  const isRecording = (ctx: Context, file: IncomingFile) => ctx.message?.audio !== undefined || looksLikeAudio(file);

  async function receiveFile(ctx: Context, file: IncomingFile): Promise<void> {
    const waiting = store.expecting();
    if (isRecording(ctx, file) && (waiting?.expects === "take" || waiting?.expects === "take-raw")) await replaceVoiceover(ctx, waiting, file, waiting.expects === "take-raw");
    else if (isRecording(ctx, file)) await receiveVoiceover(ctx, file);
    else if (isScriptFile(file)) await receiveScript(ctx, file);
    else if (isStatsFile(file)) await receiveStats(ctx, file);
    else await ctx.reply("That doesn't look like an audio file. WAV or FLAC works best.");
  }

  /** A script file and a recording in one album belong together. */
  async function receiveAlbum(files: { ctx: Context; file: IncomingFile }[]): Promise<void> {
    const recordings = files.filter(({ ctx, file }) => isRecording(ctx, file));
    const scripts = files.filter(({ ctx, file }) => !isRecording(ctx, file) && isScriptFile(file));
    if (recordings.length > 0 && scripts.length > 0) {
      if (recordings.length + scripts.length > 2) {
        await files[0]!.ctx.reply(`That album has ${recordings.length} recordings and ${scripts.length} script files, and I don't guess which belong together. I haven't used any of them. Please send each script with its own recording.`);
      } else {
        const script = await openScript(scripts[0]!.ctx, scripts[0]!.file);
        // The recording isn't lost if its script can't be used: then it's a video without one.
        await receiveVoiceover(recordings[0]!.ctx, recordings[0]!.file, script);
      }
      files = files.filter((one) => !recordings.includes(one) && !scripts.includes(one));
    }
    for (const { ctx, file } of files) await receiveFile(ctx, file);
  }

  /** The script file that's waiting for a recording, if it was sent in the 10 minutes before this. */
  function pendingScript(date: number): SentScript | null {
    const saved = store.setting(PENDING_SCRIPT);
    const script = saved ? (JSON.parse(saved) as SentScript) : null;
    return script && date - script.date <= PAIR_LIMIT_S ? script : null;
  }

  /** Reads a script file. Says why and returns null if it can't be used. */
  async function openScript(ctx: Context, file: IncomingFile): Promise<SentScript | null> {
    const name = file.file_name ?? "script.md";
    try {
      const { file_path: path } = await ctx.api.getFile(file.file_id);
      if (!path || !isAbsolute(path)) throw new Error("the Bot API server isn't running in --local mode");
      if ((await stat(path)).size > maxScriptBytes) throw new Error("it's over 1 MB, which is more than a script can be");
      const text = await readFile(path, "utf8");
      await rm(path, { force: true });
      if (isUsable(parseScriptFile(text))) return { text, name, caption: ctx.message?.caption ?? "", date: ctx.message!.date };
      await ctx.reply(`I can't find a script in ${name}, so I'm not using it. I look for a voiceover script, a scene list table and a stats.json code block, each under its own heading.`);
    } catch (error) {
      logError(config, error);
      await ctx.reply(`I couldn't use ${name}: ${describe(config, error).slice(0, 400)}`);
    }
    return null;
  }

  async function receiveScript(ctx: Context, file: IncomingFile): Promise<void> {
    const sent = await openScript(ctx, file);
    if (!sent) return;
    const script = parseScriptFile(sent.text);
    const repliedTo = ctx.message!.reply_to_message;
    const repliedJob = repliedTo && store.byMessage(repliedTo.message_id);
    // The same Video ID is the same video: this is a corrected file.
    const job = repliedJob?.script ? repliedJob : store.all().findLast((one) => one.script && one.slug === folderName(script.videoId) && one.current_version === 0 && one.status !== "abandoned");
    if (job) return replaceScript(ctx, job, sent, script);
    const before = pendingScript(sent.date);
    store.set(PENDING_SCRIPT, JSON.stringify(sent));
    await ctx.reply(`📄 ${await aboutScript(sent, script)}\n\nSend me its recording within 10 minutes.${before ? ` ${before.name}, which you sent before, isn't waiting any more.` : ""}`.slice(0, MAX_EDIT));
  }

  /** What was found in a script file, so a part that was missed shows right away. */
  async function aboutScript({ name }: SentScript, script: ScriptFile, of = channel(scriptChannel(script) ?? DEFAULT_CHANNEL)): Promise<string> {
    const count = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : "s"}`;
    const own = await unknownComponents(config.repoDir, of, script, chosenKit(store, of));
    const allowed = of.stats && !statsCheckIsOn(store) ? script.statProblems : [];
    const problems = script.problems.filter((problem) => !allowed.includes(problem));
    return [
      name,
      `Video ID: ${script.videoId || "none, so I make up the folder name"}`,
      `Title: ${script.title || "none"}`,
      `Script: ${script.lines.length > 0 ? count(script.lines.length, "line") : "not found"}`,
      `Scenes: ${script.scenes.length > 0 ? `${script.scenes.length}, using ${count(planKeys(script).length, "data key")}` : "not found"}`,
      `Stats: ${script.stats ? script.stats.length : "no stats.json block"}`,
      `Not 100% sure: ${script.hasCheckList ? count(script.unsure.length, "item") : "no check list found"}`,
      ...(own.length > 0 ? [`Not in the kit, so the AI draws it itself: ${own.join(", ")}`] : []),
      ...(allowed.length > 0 ? ["", "Not complete, but the stats check is off, so it doesn't stop me:", ...allowed.map((problem) => `- ${problem}`)] : []),
      ...(problems.length > 0 ? ["", "To put right before I can build it:", ...problems.map((problem) => `- ${problem}`), "You can send the corrected .md with the same Video ID."] : []),
    ].join("\n");
  }

  /** A script file with a stats.json block is for the channel that proves its numbers. */
  const scriptChannel = ({ stats }: ScriptFile): string | null => (stats ? (channels().find((one) => one.stats)?.name ?? null) : null);

  async function keepScript(job: Job, sent: SentScript, script: ScriptFile, caption: string): Promise<void> {
    await writeFile(join(config.mediaDir, job.slug, "script.md"), sent.text);
    await saveScript(config.repoDir, job, script);
    store.setScript(job.id, { file: sent.name, caption, items: itemsOf(script, stateOf(job)?.items) });
    store.set(scriptProgress(job), "");
    store.set(statsDone(job)[0], "");
  }

  /** A corrected file for a video that isn't being built yet. */
  async function replaceScript(ctx: Context, job: Job, sent: SentScript, script: ScriptFile): Promise<void> {
    if (RUNNING.includes(job.status) || job.current_version > 0 || job.session_id || ["archived", "abandoned"].includes(job.status)) {
      await ctx.reply(
        RUNNING.includes(job.status) && !job.session_id && job.current_version === 0
          ? `${job.slug} is being worked on right now, so I haven't changed its script. Send the file again when it's waiting for you, or /cancel it first.`
          : `${job.slug} is already being made from its first script, so I haven't changed it. Reply to its preview to change something, or use a new Video ID for a new video.`,
      );
      return;
    }
    await keepScript(job, sent, script, stateOf(job)!.caption);
    await ctx.reply(`🔁 ${job.slug} uses this script file now. Answers you gave to the same points still count.\n\n${await aboutScript(sent, script, channelOf(job))}`.slice(0, MAX_EDIT));
    if (job.expects === "check" || job.expects === "stats") store.expectNothing();
    if (store.transition(job.id, ["awaiting_stats", "awaiting_check"], "queued")) enqueued(job.id);
    else if (job.status === "awaiting_transcript") await sendTranscript(store.get(job.id)!);
  }

  bot.on("message:text", async (ctx, next) => {
    const { text, reply_to_message: repliedTo } = ctx.message;
    if (text.startsWith("/")) return next();
    const statsCheck = parseStatsSwitch(text);
    if (statsCheck) return switchStatsCheck(ctx, statsCheck);
    const other = () => (talk ? talk.hear(ctx, text) : next());
    const expecting = store.expecting();
    const checking = store.withStatus("awaiting_transcript");
    // What a message is about: the video it replies to, the one that asked something, or the one whose transcript is being checked.
    const job = (repliedTo && store.byMessage(repliedTo.message_id)) ?? expecting ?? (checking.length === 1 ? checking[0] : undefined);
    if (!job) {
      // "A with C's lettering" can only be about the stills.
      const picking = checking.length === 0 && parseLookAnswer(text, ["A", "B", "C", "D", "E", "F"]) ? store.withStatus("awaiting_look") : [];
      if (picking.length === 1) return answerLook(ctx, picking[0]!, text);
      if (picking.length > 1) return ctx.reply(`Which video is that about? Reply to its pictures:\n${picking.map(({ slug }) => slug).join("\n")}`);
      if (checking.length > 1 && (parseCut(text) || tellsOfRepeat(text))) return ctx.reply(`Which video is that about? Reply to its transcript:\n${checking.map(({ slug }) => slug).join("\n")}`);
      return other();
    }
    // The stage it's at decides, so nothing here is taken for a change to a finished video.
    if (job.status === "awaiting_transcript") return review(ctx, job, text);
    if (job.status === "awaiting_stats") return answerStats(ctx, job, text);
    if (job.status === "awaiting_check") return fixCheck(ctx, job, text);
    if (job.status === "awaiting_look") return answerLook(ctx, job, text);
    const expects = job.id === expecting?.id ? expecting.expects : "change";
    if (expects !== "change" && expects !== "redo") return other(); // it isn't asking any more
    // A reply to a video that's finished: offers to reopen it.
    if (job.status === "archived" && talk) talk.offer(ctx, job, text);
    else await request(ctx, job, expects, text);
  });

  bot.on("message", (ctx) => ctx.reply(help));

  /** Without a builder, it's the one that was chosen before, or the default. */
  function queueJob(id: number, builder: BuilderName = builders.builder): boolean {
    const job = store.get(id);
    if (job?.kind === "video" && STARTABLE.includes(job.status)) store.setBuilder(id, builder);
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
  async function request(ctx: Context, job: Job, kind: Request["kind"], said: string): Promise<void> {
    const from = channelOf(job);
    const tags = job.kind === "video" ? askedBuilder(said) : null;
    const text = tags?.text ?? said;
    if (tags && said && !text && kind === "change") {
      await ctx.reply(`That has only tags in it. Tell me what to change in ${job.slug} too, in the same message.`);
      return;
    }
    const wish = askedSponsor(text, from);
    if (wish.unknown) {
      await ctx.reply(noSponsor(wish.unknown, job));
      return;
    }
    const asked = job.kind === "video" ? askedStyle(config.repoDir, text) : { style: null, unknown: null };
    const wrongStyle = noStyle(asked, job.channel);
    if (wrongStyle) {
      await styles.list(ctx, `${wrongStyle} So I haven't started anything for ${job.slug}. Send it again with one of these, or without "style:" if you didn't mean a saved style.`);
      return;
    }
    // Another style is another film, so it starts over from the style's files.
    if (asked.style && asked.style.name !== job.style) kind = "redo";
    if (store.requestVersion(job.id, kind, text)) {
      if (wish.sponsor !== undefined) store.setSponsor(job.id, wish.sponsor);
      const own = builderOf(job);
      if (tags) store.setModel(job.id, tags.models[own] ?? null, tags.effort);
      const making = job.kind === "video" ? `\n\n${[describeSettings(settingsFor(store.get(job.id)!, kind, builders)), ...(tags ? staysWith(tags, own) : [])].join("\n")}` : "";
      enqueued(job.id);
      const { look, unknown } = job.kind === "video" && !from.style ? askedLook(text) : { look: null, unknown: null };
      const about = look ? ` In the ${look} look.` : unknown ? ` I don't know a look called "${unknown}", so it's passed on just as you wrote it. The looks are ${LOOKS.join(", ")}.` : "";
      const inStyle = asked.style && kind === "redo" ? ` I'll start it over in the saved style ${asked.style.name}.` : "";
      const looksFirst = picksLook(store.get(job.id)!, config.repoDir) ? nextKit(store, config.repoDir, store.get(job.id)!) === "hyper" ? " First I'll send you a few ideas to pick from." : " First I'll make four looks for you to pick from." : "";
      await ctx.reply(`Got it. That's for v${job.current_version + 1} of ${job.slug}.${about}${inStyle}${looksFirst}${making}`);
      return;
    }
    if (job.expects) store.expectNothing();
    await ctx.reply(whyNot(job, kind) ?? `${job.slug} can't be changed right now.`);
  }

  /** Why a style can't be used for a channel, or null. */
  const noStyle = ({ style, unknown }: { style: Style | null; unknown: string | null }, of: string): string | null =>
    unknown ? `I don't have a saved style called "${unknown}".` : style && style.source.channel !== of ? `${style.name} is a style for ${style.source.channel} videos, and this one is for ${of}.` : null;

  /** Why some tags in feedback do nothing: a video stays with the builder that made it. */
  const staysWith = (tags: AskedBuilder, own: "claude" | "codex"): string[] => {
    const other = own === "claude" ? "codex" : "claude";
    const asksOther = tags.compare || tags.builder === other || tags.models[other] !== undefined;
    return [
      ...tags.problems,
      ...(asksOther ? [`This video stays with ${BUILDER_TITLES[own]}, which made it. For one by ${BUILDER_TITLES[other]}, send the recording again with ${other === "codex" ? "#astra" : "#claude"}.`] : []),
    ].map((line) => `❓ ${line}`);
  };

  const noSponsor = (name: string, job: Pick<Job, "channel">) => {
    const { name: of, sponsor } = channelOf(job);
    return `I don't know a sponsor called "${name}", so I haven't done anything with it. channels/${of}.json has: ${Object.keys(sponsor!.sponsors).join(", ")}. Add it there, or use one of those.`;
  };

  function whyNot(job: Job, kind: Request["kind"]): string | null {
    return store.canRequest(job, kind)
      ? null
      : job.status === "archived"
        ? `${job.slug} is already archived, so it can't be changed here.`
        : job.status === "abandoned"
        ? `${job.slug} was quiet for a week, so its recording is deleted. Send the recording again to start over.`
        : job.status === "awaiting_look"
        ? `${job.slug} is waiting for you to pick a look, so I haven't passed this on. /go ${job.slug} shows them again.`
        : job.status === "failed"
        ? `${job.slug} failed before it was finished, so I haven't passed this on. Tap Retry first, or /cancel it and send this again.`
        : `${job.slug} is being worked on, so I haven't passed this on. Send it again when that's done, or /cancel it first.`;
  }

  /** Sends what the job is waiting for an answer to. */
  async function sendResult(job: Job): Promise<void> {
    if (job.status === "awaiting_transcript") return sendTranscript(job, cleanupIsDefault() ? "after" : "both");
    if (job.status === "awaiting_check") return sendChecks(job);
    if (job.status === "awaiting_stats") return sendStatsQuestion(job);
    if (job.status === "awaiting_look") return sendLooks(job);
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
    const { title, text, notes } = parsePost(await readFile(join(config.repoDir, filmPath(job), "post.md"), "utf8").catch(() => ""));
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
    const timing = timingSummary(config.repoDir, job.slug);
    await bot.api.sendMessage(
      chatId,
      `📦 ${job.slug} v${job.current_version} is on the NAS, and every file was read back and matches:\n${job.nas_path}\n\nI deleted the recording, the renders and the previews from the server. The film's code and notes are kept.${timing ? `\n\n${timing}` : ""}`,
    );
  }

  async function sendPreview(job: Job, path: string, version = job.current_version): Promise<void> {
    const info = await probeVideo(path);
    const made = store.version(job.id, version);
    const summary = made?.summary ?? "";
    const { style, stats, name: of, pick_look } = channelOf(job);
    const own = pick_look && !job.style ? await ownLook(join(config.repoDir, filmPath(job))) : null;
    const look = style ? null : ((await filmLook(join(config.repoDir, filmPath(job)))) ?? "unknown");
    const extra = look === null ? `, ${of}${job.sponsor ? `, sponsored by ${job.sponsor}` : ""}${own && own !== style ? `, look ${own}` : ""}` : look === (await defaultLook(config.repoDir)) ? "" : `, ${look} look`;
    const twin = job.twin_id === null ? undefined : store.get(job.twin_id);
    const head = [
      `${job.slug} v${version}`,
      `${formatDuration(info.durationS)}, draft quality${extra}${job.style ? `, style ${job.style}` : ""}`,
      made?.builder && made.model ? describeSettings({ builder: made.builder, model: made.model, effort: made.effort }) : `🤖 ${BUILDER_TITLES[builderOf(job)]}`,
      stepTimes(config.repoDir, job.slug, version),
      twin ? `⚖️ Compare with ${twin.slug}` : "",
    ].filter(Boolean).join("\n");
    const room = MAX_CAPTION - head.length - 2;
    const caption = `${head}\n\n${summary.length > room ? `${summary.slice(0, room - 1)}…` : summary}`.trim();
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
    if (!stats) return;
    const list = await readFile(join(config.repoDir, filmPath(job), "out", "stats.txt"), "utf8").catch(() => "");
    for (const part of splitText(list || "I don't have the list of stats for this version any more.")) store.addMessage(job.id, (await bot.api.sendMessage(chatId, part)).message_id);
  }

  /** The words on their own, then the fact check, then what the AI says about it. */
  async function sendScript(job: Job): Promise<void> {
    const { title, lines, factCheck } = parseScript(await readFile(join(config.repoDir, scriptPath(job)), "utf8"));
    const count = lines.join(" ").split(/\s+/).length;
    const at = (wordsPerMinute: number) => formatDuration((count / wordsPerMinute) * 60);
    const took = aiTime(config.repoDir, job.slug, job.current_version);
    const about = [
      `${job.slug} v${job.current_version}`,
      `${count} words: about ${at(150)} at a normal pace, ${at(220)} if you read fast`,
      ...(took ? [`⏱️ Writing it took ${took} (min:sec)`] : []),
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
      keyboard.text(`${cut.cut ? "Keep" : "Cut"} ${i + 1}`, `cut:${job.id}:${cut.id}`);
    });
    if (plan.pauses.length > 0) keyboard.row().text(plan.shorten_pauses ? "Keep the pauses" : "Shorten the pauses", `pauses:${job.id}`);
    keyboard.row().text("Find stutters", `stutters:${job.id}`).text("Find a repeat", `repeat:${job.id}`);
    if (plan.stale) keyboard.row().text("Hear it again", `hear:${job.id}`);
    return keyboard
      .row().text(cleanupIsDefault() ? "Looks right" : "Use the cleaned-up one", `transcript-ok:${job.id}`).text("Edit the words", `transcript-edit:${job.id}`)
      .row().text("Use my original", `take:original:${job.id}`);
  }

  /** Makes the take again after its cuts were changed. Returns false if that failed, after saying so. */
  async function renderCuts(ctx: Context, job: Job): Promise<boolean> {
    try {
      await inTurn(async () => {
        await clean(config.repoDir, AbortSignal.timeout(RENDER_LIMIT_MS), "render", job.voiceover_path);
        const plan = (await readPlan(job))!;
        delete plan.stale;
        await writePlan(job, plan);
        await saveWords(job, plan);
      });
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

  /** The lines that were said differently than in the script file, the ones with other numbers first. */
  async function sendComparison(job: Job, words: Word[]): Promise<void> {
    try {
      const { lines } = await readScript(config.repoDir, job);
      if (lines.length === 0) return;
      const { same, differences } = await compareScript(config.repoDir, lines, transcriptText(words), AbortSignal.timeout(COMPARE_LIMIT_MS));
      if (same < MIN_SAID) {
        await bot.api.sendMessage(chatId, `⚠️ ${job.slug}: this doesn't sound like its script. Only ${Math.round(same * 100)}% of the script's words are in the recording. If I paired the wrong files, /cancel it and send the right ones.`);
        return;
      }
      const numbers = differences.filter((one) => one.numbers);
      const rest = differences.filter((one) => !one.numbers);
      const show = (icon: string) => ({ line, script, said }: (typeof differences)[number]) => `${icon} Line ${line}\nScript: ${script}\nYou said: ${said || "(nothing)"}`;
      const text =
        differences.length === 0
          ? `✅ ${job.slug}: you said every line as it is in the script.`
          : [
              `📝 ${job.slug}: you said ${differences.length} of ${lines.length} lines differently from the script${numbers.length > 0 ? `, ${numbers.length} of them with another number` : ""}. The video uses what you said. If I misheard something, correct the words below.`,
              ...numbers.map(show("🔢")), ...rest.map(show("•")),
            ].join("\n\n");
      for (const part of splitText(text)) await bot.api.sendMessage(chatId, part);
    } catch (error) {
      logError(config, error);
      await bot.api.sendMessage(chatId, `I couldn't compare ${job.slug} with its script, so please check the transcript yourself: ${describe(config, error).slice(0, 300)}`);
    }
  }

  async function sendTranscript(job: Job, audio?: "both" | "after"): Promise<void> {
    const plan = await readPlan(job);
    if (job.script) await sendComparison(job, plan ? spokenWords(job, plan) : await readWords(takeOf(job)));
    if (plan && job.take_path) {
      if (audio) await sendAudio(job, audio);
      return sendCuts(job, plan);
    }
    const words = plan ? spokenWords(job, plan) : await readWords(takeOf(job));
    const parts = splitText(`Transcript${plan ? " of your original, with nothing cut" : ""}: ${job.slug}\n\n${transcriptText(words)}`);
    for (const [i, part] of parts.entries()) {
      const isLast = i === parts.length - 1;
      const sent = await bot.api.sendMessage(chatId, part, {
        reply_markup: isLast
          ? confirmButtons(job, plan !== null)
          : undefined,
      });
      store.addMessage(job.id, sent.message_id);
    }
  }

  /** The transcript with every cut marked, and the list of cuts with their buttons. */
  async function sendCuts(job: Job, plan: Plan): Promise<void> {
    const heading = `Transcript: ${job.slug}\n\n`;
    const { text, entities } = markedTranscript(job, plan);
    for (const part of splitMarked(heading + text, entities.map((e) => ({ ...e, offset: e.offset + heading.length })))) {
      store.addMessage(job.id, (await bot.api.sendMessage(chatId, part.text, { entities: part.entities })).message_id);
    }
    const about = splitText(describePlan(plan));
    for (const [i, part] of about.entries()) {
      const sent = await bot.api.sendMessage(chatId, part, { reply_markup: i === about.length - 1 ? cutButtons(job, plan) : undefined });
      store.addMessage(job.id, sent.message_id);
    }
    const asked = await bot.api.sendMessage(chatId, proceedQuestion(job, plan), { reply_markup: proceedButtons(job) });
    store.addMessage(job.id, asked.message_id);
  }

  /** The short question at the end of the cuts: go on with them, use the original, or send another recording. */
  function proceedQuestion(job: Job, plan: Plan): string {
    const cuts = plan.cuts.filter((c) => c.cut).length;
    const pauses = plan.shorten_pauses ? plan.pauses.length : 0;
    const after = plan.kept.reduce((sum, [start, end]) => sum + end - start, 0);
    const what = [cuts > 0 && `${cuts} part${cuts === 1 ? "" : "s"}`, pauses > 0 && `${pauses} long pause${pauses === 1 ? "" : "s"}`].filter(Boolean).join(" and ");
    const did = what
      ? `Hey, I've cut ${what} out of ${job.slug} for you (${formatDuration(plan.length)} → ${formatDuration(after)}). They're marked above.`
      : `Hey, I've cleaned up ${job.slug} for you: the background noise is gone and the loudness is even. Nothing you said is cut.`;
    return `${did}\n\nDo you want to proceed with this or not?${plan.stale ? "\n\nYou changed the cuts, so I'll make the recording again first." : ""}`;
  }

  function proceedButtons(job: Job): InlineKeyboard {
    return new InlineKeyboard()
      .text("✅ Yes, proceed", `transcript-ok:${job.id}`).text("❌ No, use my original", `take:original:${job.id}`)
      .row().text("🎙 Upload new audio", `newtake:${job.id}`);
  }

  function confirmButtons(job: Job, canBeClean: boolean): InlineKeyboard {
    const keyboard = new InlineKeyboard().text("Looks right", `transcript-ok:${job.id}`).text("Edit", `transcript-edit:${job.id}`);
    if (canBeClean) keyboard.row().text("Use the cleaned-up one", `take:clean:${job.id}`);
    return keyboard.row().text("🎙 Upload new audio", `newtake:${job.id}`);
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
        await inTurn(async () => {
          const now = (await readPlan(job))!;
          replaceWords(job, now, correctWords(spokenWords(job, now), text).words);
          await writePlan(job, now);
          await saveWords(job, now);
        });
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
          : `Nothing to ${command === "go" ? "start" : command === "cancel" ? "cancel" : "move"} matches "${query}". /queue shows what's there.`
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
    const text = statusText(job, statsCheckIsOn(store));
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

  /** A new recording for a job whose cuts are being checked. The old one, its cuts and its words go, and it's cleaned up again. */
  async function replaceVoiceover(ctx: Context, job: Job, file: IncomingFile, raw: boolean): Promise<void> {
    if (job.status !== "awaiting_transcript") {
      store.expectNothing();
      await ctx.reply(`${job.slug} has already moved on, so I can't swap its recording any more. I haven't used this file. Send it again to start a new video with it.`);
      return;
    }
    const dir = dirname(job.voiceover_path);
    let incoming: string | undefined;
    try {
      await ctx.replyWithChatAction("typing");
      const { file_path: source } = await ctx.api.getFile(file.file_id);
      if (!source || !isAbsolute(source)) throw new Error("the Bot API server isn't running in --local mode");
      const extension = safeExtension(file.file_name) || safeExtension(source) || "audio";
      incoming = join(dir, `incoming.${extension}`);
      await moveFile(source, incoming);
      const info = await probeAudio(incoming);
      // Every button of the old take would now point at the wrong cuts.
      for (const id of JSON.parse(store.get(job.id)!.preview_message_ids) as number[]) {
        await bot.api.editMessageReplyMarkup(chatId, id, { reply_markup: undefined }).catch(() => {});
      }
      for (const old of [job.voiceover_path, wordsPath(job.voiceover_path), join(dir, "clean")]) await rm(old, { recursive: true, force: true });
      const voiceover = join(dir, `voiceover.${extension}`);
      await moveFile(incoming, voiceover);
      incoming = undefined;
      if (!store.replaceVoiceover(job.id, voiceover, info.durationS, raw)) {
        await ctx.reply(`${job.slug} moved on while the file came in, so it keeps its old recording.`);
        return;
      }
      await ctx.reply(`🎙 Got the new recording for ${job.slug}${info.durationS ? ` (${formatDuration(info.durationS)})` : ""}. ${raw ? "I'm using it as it is, with nothing cleaned up or cut. I'll send you the words to check next." : "I'm cleaning it up now, and then I'll show you what I cut."}`);
      enqueued(job.id);
    } catch (error) {
      if (incoming) await rm(incoming, { force: true });
      if (error instanceof NotAudioError) {
        await ctx.reply(`I couldn't read any audio in that file, so ${job.slug} keeps its recording. Send another file, or tap Never mind.`);
        return;
      }
      logError(config, error);
      await ctx.reply(`I couldn't use that recording for ${job.slug}: ${describe(config, error).slice(0, 400)}`);
    }
  }

  /** `paired` is the script file from the same album, or null if that one couldn't be used. */
  async function receiveVoiceover(ctx: Context, file: IncomingFile, paired?: SentScript | null): Promise<void> {
    let dir: string | undefined;
    const sentAt = ctx.message!.date;
    const sent = paired === undefined ? pendingScript(sentAt) : paired;
    const script = sent && parseScriptFile(sent.text);
    const late = paired === undefined && !sent && store.setting(PENDING_SCRIPT) ? (JSON.parse(store.setting(PENDING_SCRIPT)!) as SentScript) : null;
    try {
      await ctx.replyWithChatAction("typing");

      // The local Bot API server downloads the file, then returns its path on disk.
      const { file_path: source } = await ctx.api.getFile(file.file_id);
      if (!source || !isAbsolute(source)) {
        throw new Error("the Bot API server isn't running in --local mode");
      }

      // What's written with the recording counts over what's written with the script file.
      const caption = [sent?.caption, ctx.message?.caption].filter(Boolean).join(" ");
      const raw = RAW_TAG.test(caption);
      const tags = askedBuilder(caption.replace(RAW_TAG, " ").replace(/[ \t]{2,}/g, " ").trim());
      const { twin, problems, ...choice } = chooseBuilder(tags, builders);
      const styled = askedStyle(config.repoDir, tags.text);
      const inScript = !styled.style && !styled.unknown && sent ? styleInScript(config.repoDir, sent.text) : null;
      if (inScript) Object.assign(styled, { style: inScript.style, text: [styled.text, inScript.more].filter(Boolean).join(", ") });
      const tagged = askedChannel(styled.text);
      const from = channel(tagged.channel ?? (store.setting(NEXT_CHANNEL) || (script && scriptChannel(script)) || styled.style?.source.channel || DEFAULT_CHANNEL));
      const wrongStyle = noStyle(styled, from.name);
      const style = wrongStyle ? null : styled.style;
      const wish = askedSponsor(tagged.text, from);
      // A channel with a style of its own has no looks, so there it's only a tag that has to go.
      const asked = from.style ? { text: /#look-/i.test(wish.text) ? askedLook(wish.text).text : wish.text, look: null, unknown: null } : askedLook(wish.text);
      if (from.style && asked.text !== wish.text && !wish.text.toLowerCase().includes(`#look-${from.style}`)) problems.push(from.pick_look ? `Every ${from.name} video gets a look of its own, so I'm not using that one. You pick from four stills before it's built.` : `The ${from.name} channel only has the ${from.style} look, so I'm using that.`);
      if (style && (asked.look || asked.unknown)) problems.push(`The saved style ${style.name} has a look of its own, so I'm not using the other one.`);
      const topic = asked.text || script?.title || parse(file.file_name ?? "").name;
      const videoId = script ? folderName(script.videoId) : "";
      const taken = (s: string) => store.slugTaken(s) || (script !== null && [`${from.films}/${s}`, scriptDir({ slug: s })].some((path) => existsSync(join(config.repoDir, path))));
      const folder = await createJobDir(config.mediaDir, videoId || makeSlug(script?.title || topic), taken);
      dir = folder.dir;

      const extension = safeExtension(file.file_name) || safeExtension(source) || "audio";
      const voiceover = join(dir, `voiceover.${extension}`);
      await moveFile(source, voiceover);

      const info = await probeAudio(voiceover);
      let job = store.create({
        slug: folder.slug,
        title: topic || "untitled",
        voiceover_path: voiceover,
        duration_s: info.durationS,
        look: style ? null : asked.look,
        style: style?.name ?? null,
        channel: from.name,
        sponsor: wish.sponsor ?? null,
        ...choice,
        compare: twin && JSON.stringify(twin),
      });
      store.set(NEXT_CHANNEL, "");
      if (raw) {
        store.setRaw(job.id, true);
        job = store.get(job.id)!;
      }
      if (sent && script) {
        await keepScript(job, sent, script, asked.text);
        job = store.get(job.id)!;
      }
      if (paired === undefined) store.set(PENDING_SCRIPT, "");
      const second = twin && settingsFor({ ...job, engine: "codex", model: twin.model }, undefined, builders);
      const about = [
        ...(from.name === DEFAULT_CHANNEL ? [] : [`Channel: ${from.name}`, ...(job.sponsor ? [`Sponsor: ${job.sponsor}`] : [])]),
        ...(style ? [`Style: ${style.name}`] : []),
        ...(job.raw ? ["🎙 No clean-up: I use the recording as you sent it"] : []),
        ...(job.engine !== null ? [describeSettings(settingsFor(job, undefined, builders))] : job.effort ? [`Effort: ${job.effort}`] : []),
        ...(second ? [describeSettings(second), "⚖️ Both build it, one after the other. You check the transcript once."] : []),
      ];
      const pairing = !sent || !script ? (late ? `\n\n📄 ${late.name} came more than 10 minutes before this, so I haven't paired them. If they belong together, /cancel this one and send both again.` : "") : `\n\n📎 Paired with ${await aboutScript(sent, script, from)}${
        videoId && job.slug !== videoId ? `\n\nThere's already something called ${videoId}, so this one's folders are called ${job.slug}.` : ""
      }`;
      const report = `${formatReport(job.slug, info, job.look, about)}${pairing.slice(0, MAX_EDIT - 1000)}${wish.unknown ? `\n\n❓ ${noSponsor(wish.unknown, job)}` : ""}${problems.map((problem) => `\n\n❓ ${problem}`).join("")}`;
      const buttons = startButtons(job);
      const question = job.engine === null ? `\n\n${WHO}` : "";
      if (wrongStyle) await askStyle(ctx, job, report, wrongStyle);
      else if (!asked.unknown || style) await ctx.reply(report + question, { reply_markup: buttons });
      else {
        LOOKS.forEach((look, i) => (i % 4 === 0 ? buttons.row() : buttons).text(look, `look:${job.id}:${look}`));
        const usual = await defaultLook(config.repoDir);
        await ctx.reply(`${report}\n\n❓ I don't know a look called "${asked.unknown}". Pick one below, or ${question ? "choose a builder" : "tap Start"} to use ${usual}.${question}`, { reply_markup: buttons });
      }
    } catch (error) {
      if (error instanceof NotAudioError) {
        // Not a usable recording, so don't leave it on disk.
        if (dir) await rm(dir, { recursive: true, force: true });
        // The script keeps waiting, also if it came in the same album.
        if (sent) store.set(PENDING_SCRIPT, JSON.stringify(sent));
        await ctx.reply(`I couldn't read any audio in that file. Please check it and send it again.${sent ? ` ${sent.name} is still waiting for it.` : ""}`);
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
