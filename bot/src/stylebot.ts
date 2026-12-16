import { existsSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { type Bot, type Context, InlineKeyboard, InputFile } from "grammy";
import type { Assistant } from "./assistant.ts";
import { BUILDER_TITLES } from "./builders.ts";
import type { Config } from "./config.ts";
import type { Job, JobStore, Version } from "./jobs.ts";
import { fetchFiles } from "./nas.ts";
import { probeVideo } from "./probe.ts";
import { findJobs } from "./status.ts";
import { deleteStyle, listStyles, nameProblem, readStyle, saveStyle, setOpenColors, type Style } from "./styles.ts";

const SAVE_LIMIT_MS = 10 * 60_000;
const MAX_CAPTION = 1024;
const MAX_TEXT = 4000;
const MAX_BUTTONS = 20;
const FINISHED = ["archived", "abandoned"];

export type StyleBot = ReturnType<typeof addStyles>;

/** /savestyle, /styles, /style and /deletestyle, with their buttons. */
export function addStyles(bot: Bot, config: Config, store: JobStore, assistant: Assistant | undefined, { describe, logError }: { describe(error: unknown): string; logError(error: unknown): void }) {
  const repo = config.repoDir;
  const nasTypes = config.nasTypes ?? ["cifs", "smb3"];

  /** Only the owner. In a private chat the chat's ID is also the user's, so ALLOWED_CHAT_ID is both. */
  const mine = (ctx: Context) => ctx.from?.id === config.allowedChatId;
  const owned = <C extends Context>(run: (ctx: C) => unknown) => async (ctx: C): Promise<void> => {
    if (mine(ctx)) return void (await run(ctx));
    if (ctx.callbackQuery) await ctx.answerCallbackQuery({ text: "Only the owner can do that" });
    else await ctx.reply("Only the owner can use saved styles.");
  };

  const isMade = (job: Job) => job.kind === "video" && job.current_version > 0;
  const bare = (ctx: Context) => ctx.editMessageReplyMarkup().catch(() => {}); // a double tap: they're already gone
  const argument = (ctx: Context) => String(ctx.match ?? "").trim();

  function listText(styles: Style[]): string {
    if (styles.length === 0) return "No styles are saved yet. When a video has a look you like: /savestyle <name>";
    return styles.map(({ name, about, source }) => `${name} (${source.channel})\n${about}`).join("\n\n").slice(0, MAX_TEXT - 200);
  }

  async function list(ctx: Context, before = ""): Promise<void> {
    const styles = listStyles(repo);
    const buttons = styles.slice(0, MAX_BUTTONS).reduce((keyboard, { name }) => keyboard.text(name, `style-show:${name}`).row(), new InlineKeyboard());
    const use = styles.length > 0 ? `\n\nTap one to see it. To use one, write it in a recording's caption, like: style: ${styles[0]!.name}` : "";
    await ctx.reply(`${before ? `${before}\n\n` : ""}${listText(styles)}${use}`, { reply_markup: buttons });
  }

  /** The one that's named, or the only one that has this in its name. */
  function pick(query: string): Style | null {
    const name = query.toLowerCase();
    const exact = !nameProblem(name) && readStyle(repo, name);
    if (exact) return exact;
    const similar = name ? listStyles(repo).filter((style) => style.name.includes(name)) : [];
    return similar.length === 1 ? similar[0]! : null;
  }

  function summary({ name, about, bestUse, openColors, source }: Style): string {
    const by = source.builder === "claude" || source.builder === "codex" ? `, made by ${BUILDER_TITLES[source.builder]}` : "";
    return [
      name, about, "",
      `Best for: ${bestUse || "not described"}`,
      `Channel: ${source.channel}`,
      `Colors: ${openColors ? "open, so every video gets its own" : "they stay as they are"}`,
      `From: ${source.video} v${source.version}${by}`, "",
      `To use it: style: ${name}${openColors ? ", in navy and orange" : ""}`,
    ].join("\n");
  }

  async function show(ctx: Context, style: Style, before = ""): Promise<void> {
    const text = `${before ? `${before}\n\n` : ""}${summary(style)}`;
    const reply_markup = new InlineKeyboard().text(style.openColors ? "Keep these colors" : "New colors every time", `style-colors:${style.name}:${style.openColors ? "fixed" : "open"}`);
    if (style.preview) await ctx.replyWithPhoto(new InputFile(style.preview), { caption: text.slice(0, MAX_CAPTION), reply_markup });
    else await ctx.reply(`${text}\n\nThere's no picture, because the video wasn't on the server or the NAS any more.`, { reply_markup });
  }

  async function showNamed(ctx: Context, query: string): Promise<void> {
    const style = pick(query);
    if (style) await show(ctx, style);
    else await list(ctx, query ? `I don't have a style called "${query.slice(0, 60)}".` : "Which one? For example: /style pixel-arcade");
  }

  // ---- Saving.

  /** The video that got its newest finished version last. */
  const newest = (): Job | undefined =>
    store.all().filter(isMade).map((job) => ({ job, at: store.version(job.id, job.current_version)?.created_at ?? "" })).sort((a, b) => b.at.localeCompare(a.at))[0]?.job;

  const saving = new Set<string>();

  /** Checks everything that can be wrong, and asks before it replaces a style. */
  async function save(ctx: Context, name: string, job: Job | undefined, number: number | null, replace = false): Promise<void> {
    const problem = nameProblem(name);
    if (problem) return void (await ctx.reply(problem));
    if (!job || !isMade(job)) return void (await ctx.reply(job ? `${job.slug} has no finished version yet, so there's no look to save.` : "There's no finished video yet, so there's no look to save."));
    const version = store.version(job.id, number ?? job.current_version);
    if (!version?.git_commit) {
      const there = store.versions(job.id).filter((one) => one.git_commit).map((one) => `v${one.version}`);
      return void (await ctx.reply(`${job.slug} has no v${number ?? job.current_version} that I can save.${there.length > 0 ? ` It has ${there.join(", ")}.` : ""}`));
    }
    if (saving.has(name)) return void (await ctx.reply(`I'm still saving ${name}.`));
    const old = readStyle(repo, name);
    if (old && !replace) {
      store.set(`style_save:${name}`, JSON.stringify({ job: job.id, version: version.version }));
      await ctx.reply(`There's already a style called ${name}, from ${old.source.video} v${old.source.version}:\n${old.about}\n\nReplace it with the look of ${job.slug} v${version.version}?`, {
        reply_markup: new InlineKeyboard().text("Replace it", `style-save:${name}`).text("Keep the old one", "style-keep"),
      });
      return;
    }
    saving.add(name);
    await ctx.reply(`💾 Saving the look of ${job.slug} v${version.version} as ${name}. This takes a minute or two.`).catch(logError);
    // The bot goes on in the meantime.
    void make(ctx, name, job, version)
      .catch(async (error) => {
        logError(error);
        await ctx.reply(`I couldn't save ${name}: ${describe(error).slice(0, 400)}\n\n${old ? "The old one is still there." : "Nothing was saved."}`).catch(logError);
      })
      .finally(() => saving.delete(name));
  }

  async function make(ctx: Context, name: string, job: Job, version: Version): Promise<void> {
    const signal = AbortSignal.timeout(SAVE_LIMIT_MS);
    let video: string | null = version.preview_path && existsSync(version.preview_path) ? version.preview_path : null;
    const copy = join(config.mediaDir, ".styles", `${name}.mp4`);
    let undescribed = false;
    try {
      if (!video && job.archived_path && job.archived_version === version.version) {
        await mkdir(dirname(copy), { recursive: true });
        video = await fetchFiles(repo, nasTypes, job.archived_path, { "final.mp4": copy }).then(() => copy, (error) => (logError(error), null));
      }
      const style = await saveStyle(repo, {
        name, job, version,
        video: video ? { path: video, seconds: (await probeVideo(video)).durationS } : null,
        describe: (material) => (assistant ? assistant.describeStyle(material) : Promise.reject(new Error("there's no AI to describe the style"))),
        warn: logError,
      }, signal);
      undescribed = style.guide.includes("not described");
      saving.delete(name); // it's there now, so it can be used and replaced
      const files = listFiles(style);
      await show(ctx, style, `✅ Saved, with ${files}.${undescribed ? " The AI couldn't write the description, so save it again later for that." : ""}`);
    } finally {
      await rm(copy, { force: true });
    }
  }

  const listFiles = ({ guide }: Style) => {
    const own = [...(guide.split("## Reuse these files")[1]?.split("\n## ")[0] ?? "").matchAll(/^- `([^`]+)`/gm)].map(([, file]) => file!);
    return own.length > 0 ? `the code that makes the look: ${own.slice(0, 6).join(", ")}${own.length > 6 ? ` and ${own.length - 6} more` : ""}` : "its code";
  };

  async function saveCommand(ctx: Context): Promise<void> {
    const [name, ...rest] = argument(ctx).split(/\s+/).filter(Boolean);
    if (!name) return void (await ctx.reply("What should I call it? For example: /savestyle pixel-arcade\n\nThat saves the look of your newest video. For another one, add its name, and a version if you want an older one: /savestyle pixel-arcade packers v4"));
    const number = /^v\d+$/i.test(rest.at(-1) ?? "") ? Number(rest.pop()!.slice(1)) : null;
    if (rest.length === 0) return save(ctx, name, newest(), number);
    const query = rest.join(" ");
    const jobs = store.all().filter(isMade);
    const found = /^\d+$/.test(query) ? jobs.filter((job) => job.id === Number(query)) : findJobs(jobs, query);
    if (found.length === 1) return save(ctx, name, found[0], number);
    await ctx.reply(found.length === 0 ? `No finished video matches "${query}".` : `More than one matches:\n${found.map((job) => job.slug).join("\n")}\n\nSend the full name, like: /savestyle ${name} ${found[0]!.slug}`);
  }

  bot.callbackQuery(/^style-save:([a-z0-9-]+)$/, owned(async (ctx) => {
    const name = ctx.match[1]!;
    const asked = store.setting(`style_save:${name}`);
    store.set(`style_save:${name}`, "");
    await bare(ctx);
    await ctx.answerCallbackQuery({ text: asked ? "On it" : "Already answered" });
    if (!asked) return;
    const { job, version } = JSON.parse(asked) as { job: number; version: number };
    await save(ctx, name, store.get(job), version, true);
  }));

  bot.callbackQuery("style-keep", owned(async (ctx) => {
    await bare(ctx);
    await ctx.answerCallbackQuery({ text: "OK, nothing changes" });
  }));

  bot.callbackQuery(/^style-show:([a-z0-9-]+)$/, owned(async (ctx) => {
    const style = readStyle(repo, ctx.match[1]!);
    await ctx.answerCallbackQuery(style ? undefined : { text: "That style is gone" });
    if (style) await show(ctx, style);
  }));

  bot.callbackQuery(/^style-colors:([a-z0-9-]+):(open|fixed)$/, owned(async (ctx) => {
    const style = await setOpenColors(repo, ctx.match[1]!, ctx.match[2] === "open");
    await bare(ctx);
    await ctx.answerCallbackQuery({ text: style ? "Saved" : "That style is gone" });
    if (style) await ctx.reply(style.openColors ? `${style.name}: every video gets its own colors now. Name them in the caption, or the builder picks ones that fit the topic.` : `${style.name}: the colors stay as they are in the style.`);
  }));

  // ---- Deleting.

  async function remove(ctx: Context, query: string): Promise<void> {
    const style = pick(query);
    if (!style) return list(ctx, query ? `I don't have a style called "${query.slice(0, 60)}", so nothing is deleted.` : "Which one? For example: /deletestyle pixel-arcade");
    const using = store.all().filter((job) => job.style === style.name && !FINISHED.includes(job.status)).map((job) => job.slug);
    await ctx.reply(`Delete the style ${style.name}?\n${style.about}${using.length > 0 ? `\n\nNot finished yet, and made in this style: ${using.join(", ")}` : ""}\n\nThe videos made in it stay.`, {
      reply_markup: new InlineKeyboard().text("Yes, delete it", `style-delete:${style.name}`).text("Keep it", "style-keep"),
    });
  }

  bot.callbackQuery(/^style-delete:([a-z0-9-]+)$/, owned(async (ctx) => {
    const name = ctx.match[1]!;
    const there = readStyle(repo, name) !== null;
    await bare(ctx);
    await ctx.answerCallbackQuery({ text: there ? "Deleting it" : "It's already gone" });
    if (!there) return;
    try {
      await deleteStyle(repo, name);
      await ctx.reply(`🗑 Deleted the style ${name}.`);
    } catch (error) {
      logError(error);
      await ctx.reply(`I couldn't delete ${name}: ${describe(error).slice(0, 400)}`);
    }
  }));

  return {
    commands: [
      { name: "savestyle", args: "<name> [video] [v4]", does: "Save the look of your newest video, or the one you name", run: owned(saveCommand) },
      { name: "styles", does: "List your saved styles", run: owned((ctx: Context) => list(ctx)) },
      { name: "style", args: "<name>", does: "Show a saved style", run: owned((ctx: Context) => showNamed(ctx, argument(ctx))) },
      { name: "deletestyle", args: "<name>", does: "Delete a saved style", run: owned((ctx: Context) => remove(ctx, argument(ctx))) },
    ],
    list,
    /** For plain messages. Without a video it's the newest one. */
    save: async (ctx: Context, name: string | null, job?: Job, version: number | null = null): Promise<void> => {
      if (!mine(ctx)) return void (await ctx.reply("Only the owner can use saved styles."));
      const of = job ?? newest();
      if (name) return save(ctx, name, of, version);
      await ctx.reply(`I can save that look, so you can use it again. Give it a name, like:\n/savestyle pixel-arcade${of ? ` ${of.slug}${version ? ` v${version}` : ""}` : ""}`);
    },
    show: showNamed,
  };
}
