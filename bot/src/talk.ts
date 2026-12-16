import { existsSync } from "node:fs";
import { mkdir, readFile, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { type Bot, type Context, InlineKeyboard } from "grammy";
import { type Action, type Assistant, type Choice, requestText } from "./assistant.ts";
import { channels, filmPath } from "./channels.ts";
import type { Config } from "./config.ts";
import { shortDay } from "./dates.ts";
import { CANCELLABLE, type Job, type JobStore, type Request, RUNNING, STARTABLE, WAITING } from "./jobs.ts";
import { type Filter, type Library, nameOf, namesOf } from "./library.ts";
import { readRulesOf, type Rule } from "./lessons.ts";
import { fetchFiles, NasError } from "./nas.ts";
import { scriptPath } from "./prompts.ts";
import { bringBack } from "./reopen.ts";
import { parsePost, parseScript } from "./script.ts";
import { label } from "./status.ts";
import { listStyles } from "./styles.ts";

/** What the bot can already do, with the same code as its commands and buttons. */
export interface Skills {
  status(ctx: Context): Promise<unknown>;
  queue(ctx: Context): Promise<unknown>;
  rules(ctx: Context): Promise<unknown>;
  disk(ctx: Context): Promise<unknown>;
  help(ctx: Context): Promise<unknown>;
  /** Starts a saved, failed or cancelled job. */
  start(ctx: Context, job: Job): Promise<unknown>;
  cancel(ctx: Context, job: Job): Promise<unknown>;
  /** Queues a new version, or says why it can't. */
  request(ctx: Context, job: Job, kind: Request["kind"], text: string): Promise<unknown>;
  /** Why a job can't get a new version now, or null. */
  whyNot(job: Job, kind: Request["kind"]): string | null;
  /** Looks for the takes of a phrase in a recording whose transcript is being checked. */
  findRepeat(ctx: Context, job: Job, phrase: string, about: string | null): Promise<unknown>;
  /** Says what can be done while the transcript is being checked. */
  explainCheck(ctx: Context, job: Job): Promise<unknown>;
  /** Asks what should be different, like the Changes and Redo buttons. */
  askWhat(ctx: Context, job: Job, kind: Request["kind"]): Promise<unknown>;
  approve(ctx: Context, job: Job, version: number): Promise<unknown>;
  script(ctx: Context, topic: string): Promise<unknown>;
  lessons(ctx: Context, job: Job): Promise<unknown>;
  removeRule(ctx: Context, rule: Rule): Promise<unknown>;
  noRoom(ctx: Context, job?: Job): Promise<boolean>;
  /** Asks for a name if there's none. Without a job it's the newest video. */
  saveStyle(ctx: Context, name: string | null, job?: Job, version?: number | null): Promise<unknown>;
  styles(ctx: Context): Promise<unknown>;
  showStyle(ctx: Context, name: string): Promise<unknown>;
  /** Shows again what a job is waiting for an answer to. */
  sendResult(job: Job): Promise<unknown>;
  sendPreview(job: Job, path: string, version: number): Promise<unknown>;
  /** The video as an uncompressed file, and its post text under it. */
  sendFinal(job: Job, path: string, version: number): Promise<unknown>;
  sendText(text: string, code?: string): Promise<unknown>;
  describe(error: unknown): string;
  logError(error: unknown): void;
}

/** What an ask remembers. */
interface Plan extends Choice {
  rule_id?: string;
}

const LINES = 12;
/** A message the way it's kept in the conversation. */
export const lineOf = (text: string): string => text.slice(0, 600);
const MAX_BUTTONS = 8;
/** Typing "yes" only counts for a question this recent. */
const ASK_FRESH_MS = 15 * 60_000;
const MAX_RECORDS = 8;

const YES = /^(yes|yep|yeah|yup|sure|ok|okay|do it|go ahead|yes please|please do|yes,? do it)[.!]*$/i;
const NO = /^(no|nope|nah|never ?mind|don'?t|stop|forget it|no thanks)[.!]*$/i;

/** These need a video, and wait for Do it. */
const TO_CONFIRM: Action[] = ["go", "cancel", "change", "redo", "approve", "reopen", "lessons"];

export function addTalk(bot: Bot, config: Config, store: JobStore, library: Library, assistant: Assistant, skills: Skills) {
  const repo = config.repoDir;
  const nasTypes = config.nasTypes ?? ["cifs", "smb3"];
  const previewOf = (job: Job) => store.versions(job.id).findLast((version) => version.preview_path && existsSync(version.preview_path));
  const made = (job: Job) => job.current_version > 0;

  const allRules = () => readRulesOf(repo, channels().map(({ preferences }) => preferences));

  /** Which videos an action is possible for, or at least has a good answer for. */
  const can: Partial<Record<Action, (job: Job) => boolean>> = {
    go: (job) => STARTABLE.includes(job.status) || WAITING.includes(job.status),
    cancel: (job) => CANCELLABLE.includes(job.status),
    change: made,
    redo: made,
    approve: (job) => job.kind === "video" && job.status === "awaiting_review",
    reopen: (job) => job.kind === "video" && made(job),
    lessons: (job) => job.status === "archived",
    send: (job) => made(job),
    save_style: (job) => job.kind === "video" && made(job),
    show: () => true,
  };

  /** The last thing that was asked with Do it and Never mind. */
  let question: { id: number; text: string; at: number } | null = null;

  // One at a time and in order, but without holding up buttons and commands, or a video that's uploading.
  let talking: Promise<void> = Promise.resolve();
  function later(ctx: Context, work: () => Promise<unknown>): void {
    talking = talking.then(async () => {
      const typing = () => ctx.replyWithChatAction("typing").catch(() => {});
      void typing();
      const timer = setInterval(typing, 4500);
      try {
        await work();
      } catch (error) {
        skills.logError(error);
        const reason = skills.describe(error).slice(0, 400);
        await ctx
          .reply(error instanceof NasError ? `🔌 I can't reach the NAS right now, so I couldn't do that. Nothing has changed.\n\n${reason}` : `Something went wrong: ${reason}`)
          .catch(skills.logError);
      } finally {
        clearInterval(timer);
      }
    });
  }

  /** Answers a message that isn't a command, a file or a reply. `checking` is the video whose transcript the owner is checking. */
  function talk(ctx: Context, text: string, checking?: Job): void {
    const lines = store.lines(LINES);
    store.addLine({ who: "me", text: lineOf(text) });
    later(ctx, async () => {
      // "Yes" only answers a question if that's the last thing the bot said.
      const last = lines.at(-1);
      const asked = question && last?.who === "bot" && last.text === lineOf(question.text) && Date.now() - question.at < ASK_FRESH_MS ? question : null;
      if (asked && YES.test(text.trim())) return carryOut(ctx, asked.id);
      if (asked && NO.test(text.trim())) return drop(ctx, asked.id);
      let choice: Choice;
      const rules = await allRules();
      try {
        choice = await assistant.choose(text, { lines, rules: rules.map((rule) => rule.text), styles: listStyles(repo).map(({ name, about, source }) => `${name} (${source.channel}): ${about}`), ...(checking && { checking: checking.slug }) });
      } catch (error) {
        skills.logError(error);
        await ctx.reply(`I couldn't work out what you mean, because Claude didn't answer:\n\n${skills.describe(error).slice(0, 400)}\n\nThe commands still work: /help`);
        return;
      }
      const word = choice.slug && library.shared(choice.slug, text);
      const open = checking && store.get(checking.id);
      if (open?.status === "awaiting_transcript" && isAbout(choice, open)) {
        if (choice.action === "repeat" && choice.text) return skills.findRepeat(ctx, open, choice.text, choice.at);
        if (["repeat", "change", "redo", "approve", "reopen"].includes(choice.action)) return skills.explainCheck(ctx, open);
      }
      await act(ctx, word ? { ...choice, slug: null, words: word } : choice, rules);
      if (choice.later) await ctx.reply(`One thing at a time, so I left this for later: ${choice.later}\nSend it again when you're ready.`);
    });
  }

  /** Whether a choice names no video at all, or this one. */
  function isAbout(choice: Choice, job: Job): boolean {
    if (choice.slug === job.slug) return true;
    if (!choice.slug && !choice.words && !choice.from && !choice.to && !choice.state && !choice.look && !choice.latest) return true;
    const { jobs } = library.search(choice);
    return jobs.length === 1 && jobs[0]!.id === job.id;
  }

  /** Notes which videos the next answer is about, so "it" can mean one of them. The owner doesn't see this. */
  const note = (jobs: Job[]) => store.addLine({ who: "bot", text: `(about ${jobs.map((job) => job.slug).join(", ")})` });

  async function act(ctx: Context, choice: Choice, rules: Rule[]): Promise<unknown> {
    switch (choice.action) {
      case "status": return skills.status(ctx);
      case "queue": return skills.queue(ctx);
      case "rules": return skills.rules(ctx);
      case "disk": return skills.disk(ctx);
      case "help": return skills.help(ctx);
      case "reply": return ctx.reply(choice.say ?? "I'm not sure what you mean. /help shows what I can do.");
      case "unsupported": return ctx.reply(choice.say ?? "I can't do that. /help shows what I can do.");
      case "script":
        if (!choice.text) return ctx.reply("What should the script be about?");
        return confirm(ctx, choice, null, `I'll write a new script for you to record, about:\n${choice.text}`);
      case "remove_rule": {
        const rule = rules[(choice.rule ?? 0) - 1];
        if (!rule) return skills.rules(ctx); // each one comes with its own Remove button
        return confirm(ctx, { ...choice, rule_id: rule.id }, null, `I'll remove this rule, so future videos won't follow it any more:\n${rule.text}`);
      }
      case "styles": return skills.styles(ctx);
      case "show_style": return skills.showStyle(ctx, choice.style ?? "");
      case "save_style":
        if (!choice.slug && !choice.words && !choice.from && !choice.to) return skills.saveStyle(ctx, choice.style, undefined, choice.version);
        break;
      case "find": return find(ctx, choice);
      case "answer": return answer(ctx, choice);
      case "repeat": {
        const open = store.withStatus("awaiting_transcript").filter((job) => isAbout(choice, job));
        if (open.length === 1 && choice.text) return skills.findRepeat(ctx, open[0]!, choice.text, choice.at);
        return ctx.reply(open.length > 0 ? "Which video is that about? Reply to its transcript." : "No video is waiting for its transcript check, so I can't look for a repeat now. To change a finished one, tell me what should be different.");
      }
    }
    // A plain "cancel it" can only mean the one that's running.
    const named = choice.slug || choice.words || choice.from || choice.to || choice.state || choice.latest;
    const running = choice.action === "cancel" && !named ? store.withStatus(...RUNNING)[0] : undefined;
    if (running) return perform(ctx, choice, running);

    // The kind is only a hint, and "the script of the DoorDash video" is about a video.
    const search = (filter: Filter) => library.search(filter, can[choice.action]);
    let found = search(choice);
    if (found.jobs.length === 0 && choice.kind) found = search({ ...choice, kind: null });
    if (choice.action === "show") {
      // Rather the ones that have the text that was asked for. A video without a script still has its words.
      const columns = { caption: ["post"], transcript: ["transcript", "script"], script: ["script", "transcript"] } as const;
      for (const column of columns[choice.part ?? "transcript"]) {
        const having = found.jobs.filter((job) => library.texts(job.id)?.[column]);
        if (having.length === 0) continue;
        found = { ...found, jobs: having };
        break;
      }
    }
    if (found.jobs.length === 0 && (choice.action === "change" || choice.action === "redo")) {
      const { jobs } = library.search(choice);
      if (jobs.length === 1 && jobs[0]!.status === "awaiting_transcript") return skills.explainCheck(ctx, jobs[0]!);
    }
    if (found.jobs.length === 0) return ctx.reply(nothing(choice));
    if (found.jobs.length === 1 && found.sure) return perform(ctx, choice, found.jobs[0]!);
    const ask = store.addAsk(JSON.stringify(choice), null, "");
    const verb = { go: "start", cancel: "cancel", change: "change", redo: "do over", approve: "approve", reopen: "reopen", lessons: "look at", send: "send", show: "look in", save_style: "save the look of" }[choice.action as string];
    const more = found.jobs.length > MAX_BUTTONS ? ` These are the ${MAX_BUTTONS} closest of ${found.jobs.length}.` : "";
    return ctx.reply(`${found.sure ? `Which one should I ${verb}?` : `I'm not sure which one you mean. Should I ${verb} one of these?`}${more}`, {
      reply_markup: list(found.jobs, (job) => `pick:${ask}:${job.id}`),
    });
  }

  function list(jobs: Job[], data: (job: Job) => string): InlineKeyboard {
    const some = jobs.slice(0, MAX_BUTTONS);
    const names = namesOf(some);
    return some.reduce((keyboard, job, i) => keyboard.text(names[i]!, data(job)).row(), new InlineKeyboard());
  }

  /** "from Dec 7 to Dec 13" */
  const when = ({ from, to }: Filter) => {
    const [first, last] = [from ?? to, to ?? from];
    return !first ? "" : first === last ? ` from ${shortDay(first)}` : ` from ${shortDay(first)} to ${shortDay(last!)}`;
  };
  const about = (filter: Filter) => `${filter.words || filter.slug ? ` about "${filter.words ?? filter.slug}"` : ""}${filter.look ? ` in the ${filter.look} look` : ""}${when(filter)}`;

  function nothing(choice: Choice): string {
    const possible = {
      go: "that can be started", cancel: "that can be cancelled", approve: "with a preview to approve", lessons: "that's finished",
      change: "with a finished version", redo: "with a finished version", reopen: "with a finished version", save_style: "with a finished version", send: "with something to send",
    }[choice.action as string];
    // Found, but not something this action is possible for.
    const others = library.search(choice).jobs.slice(0, 3);
    const filtered = Boolean(about(choice));
    return [
      `I have no video${filtered ? about(choice) : ""}${possible ? ` ${possible}` : ""}.`,
      ...(possible && filtered ? others.map((job) => `${nameOf(job)}: ${label(job.status)}`) : []),
    ].join("\n");
  }

  async function find(ctx: Context, choice: Choice): Promise<unknown> {
    let { jobs, sure } = library.search(choice, undefined, true);
    // A recording that was never built is only worth a mention if there's nothing else.
    if (jobs.some(made)) jobs = jobs.filter(made);
    if (jobs.length === 0) return ctx.reply(nothing(choice));
    const some = jobs.slice(0, MAX_BUTTONS);
    const names = namesOf(some);
    const lines = some.map((job, i) => {
      const headline = library.texts(job.id)?.headline;
      return `${names[i]} (${label(job.status)})${headline ? `\n${headline}` : ""}`;
    });
    note(some);
    const start = !sure ? "I'm not sure, but it could be one of these:" : jobs.length === 1 ? "It's this one:" : `I found ${jobs.length}${jobs.length > some.length ? `. The closest ${some.length}` : ""}:`;
    return ctx.reply(`${start}\n\n${lines.join("\n\n")}\n\nTap one and I'll send it.`, { reply_markup: list(some, (job) => `open:${job.id}`) });
  }

  async function answer(ctx: Context, choice: Choice): Promise<unknown> {
    const { jobs } = library.search(choice, undefined, true);
    const records = jobs.slice(0, MAX_RECORDS);
    if (records.length > 0) note(records);
    const text = await assistant.answer(choice.text ?? "What is this video about?", records.map((job) => library.describe(job)), jobs.length - records.length);
    return skills.sendText(text);
  }

  const stateOf = (job: Job | null) => (job ? `${job.current_version} ${job.status === "archived" ? "archived" : "open"}` : "");

  async function confirm(ctx: Context, plan: Plan, job: Job | null, text: string): Promise<unknown> {
    const id = store.addAsk(JSON.stringify(plan), job?.id ?? null, stateOf(job));
    question = { id, text, at: Date.now() };
    return ctx.reply(text, { reply_markup: new InlineKeyboard().text("Do it", `do:${id}`).text("Never mind", `drop:${id}`) });
  }

  /** The video is known. Does what's harmless right away, and asks before the rest. */
  async function perform(ctx: Context, choice: Choice, job: Job): Promise<unknown> {
    const name = nameOf(job);
    note([job]);
    if (choice.action === "send") return send(ctx, job);
    if (choice.action === "show") return show(ctx, job, choice.part);
    if (choice.action === "save_style") return skills.saveStyle(ctx, choice.style, job, choice.version);
    if (choice.action === "go" && WAITING.includes(job.status)) return skills.sendResult(job);
    if (!TO_CONFIRM.includes(choice.action)) throw new Error(`${choice.action} isn't something to do with a video`);
    if (!can[choice.action]!(job)) return ctx.reply(`${name} is ${label(job.status)} now, so that's no longer possible.`);

    let { action } = choice;
    let wish = requestText(choice);
    if (action === "redo" && job.kind === "script") {
      action = "change"; // a script has no recording to start over from
      wish = ["Start over with a new version of the whole script.", wish].join(" ").trim();
    }
    const plan: Choice = { ...choice, action, text: wish || null, new_look: null, style: null };
    const next = `v${job.current_version + 1}`;
    const pass = wish ? `\n\nWhat I'll pass on:\n${wish}` : "";
    const archived = job.nas_path !== null;
    switch (action) {
      case "go": return confirm(ctx, plan, job, `${name}\n\nI'll start building it. It was ${job.status === "received" ? "saved for later" : label(job.status).toLowerCase()}.`);
      case "cancel": return confirm(ctx, plan, job, `${name}\n\nI'll cancel it. It's ${RUNNING.includes(job.status) ? `${label(job.status).toLowerCase()} now, and that work is lost` : label(job.status).toLowerCase()}.${job.kind === "video" ? " The recording is kept." : ""}`);
      case "approve": return confirm(ctx, plan, job, `${name}\n\nI'll approve v${job.current_version}: render it in full quality, save it to the NAS, and delete the recording and previews from the server.`);
      case "lessons": return confirm(ctx, plan, job, `${name}\n\nI'll have the AI look for lessons in what you asked for on this video.`);
    }
    if (action === "reopen" && archived && job.status !== "archived") return ctx.reply(skills.whyNot(job, "change")!);
    if (action === "reopen" && !archived) return ctx.reply(`${name} isn't archived, so it doesn't need reopening. Tell me what to change, or ask me to do it over.`);
    const back = archived ? `I'll copy its recording back from the NAS${action === "reopen" ? " and open it for a new version" : ""}. The finished v${job.current_version} stays there.` : "";
    if (action === "reopen") return confirm(ctx, plan, job, `${name}\n\n${back}`);
    const kind = action as Request["kind"];
    const no = job.status === "archived" ? null : skills.whyNot(job, kind);
    if (no) return ctx.reply(no);
    if (kind === "change" && !wish) return archived ? confirm(ctx, { ...plan, action: "reopen" }, job, `${name}\n\n${back} Then you can tell me what to change.`) : skills.askWhat(ctx, job, kind);
    const does = kind === "redo" ? `I'll make it all over again as ${next}, from the same recording.` : `I'll make ${next} with this change and leave the rest as it is.`;
    return confirm(ctx, plan, job, `${name}\n\n${[back, does].filter(Boolean).join(" ")}${pass}`);
  }

  /** Do it was tapped, or typed. */
  async function carryOut(ctx: Context, askId: number): Promise<unknown> {
    const ask = store.ask(askId);
    if (!ask || !store.closeAsk(askId)) return;
    const plan = JSON.parse(ask.choice) as Plan;
    if (plan.action === "script") return skills.script(ctx, plan.text!);
    if (plan.action === "remove_rule") {
      const rule = (await allRules()).find(({ id }) => id === plan.rule_id);
      return rule ? skills.removeRule(ctx, rule) : ctx.reply("That rule is already gone.");
    }
    const job = ask.job_id === null ? undefined : store.get(ask.job_id);
    if (!job) return ctx.reply("Tap the video you mean first.");
    if (stateOf(job) !== ask.state) return ctx.reply(`${nameOf(job)} has changed since I asked, so I haven't done anything. Tell me again what you'd like.`);
    switch (plan.action) {
      case "go": return skills.start(ctx, job);
      case "cancel": return skills.cancel(ctx, job);
      case "approve": return skills.approve(ctx, job, job.current_version);
      case "lessons": return skills.lessons(ctx, job);
    }
    if (job.status === "archived") {
      if (await skills.noRoom(ctx)) return;
      await ctx.reply(`Copying the recording of ${nameOf(job)} back from the NAS…`);
      await bringBack(repo, nasTypes, job);
      if (!store.reopen(job.id)) return ctx.reply(`${nameOf(job)} has changed in the meantime, so I haven't reopened it.`);
      await library.refresh(job.id);
    }
    const now = store.get(job.id)!;
    if (plan.action === "reopen") return skills.askWhat(ctx, now, "change");
    return skills.request(ctx, now, plan.action as Request["kind"], plan.text ?? "");
  }

  const drop = (ctx: Context, askId: number) => {
    store.closeAsk(askId);
    return ctx.reply("OK, nothing changes.");
  };

  /** The finished video from the NAS, or else the newest preview. */
  async function send(ctx: Context, job: Job): Promise<unknown> {
    if (job.kind === "script") return job.current_version > 0 ? skills.sendResult({ ...job, status: "script_ready" }) : ctx.reply(`${nameOf(job)} isn't written yet.`);
    const final = join(repo, filmPath(job), "out", "final.mp4");
    if (job.approved && !job.nas_path && existsSync(final)) return skills.sendFinal(job, final, job.current_version);
    const preview = job.nas_path ? undefined : previewOf(job);
    if (preview) return skills.sendPreview(job, preview.preview_path!, preview.version);
    if (!job.archived_path) return ctx.reply(`${nameOf(job)} has no video to send right now. It's ${label(job.status).toLowerCase()}.`);
    // Through this server's own disk, so that a NAS that stops answering can't hang the bot.
    const copy = join(config.mediaDir, ".sending", `${job.slug}.mp4`);
    await mkdir(dirname(copy), { recursive: true });
    try {
      await fetchFiles(repo, nasTypes, job.archived_path, { "final.mp4": copy });
      await skills.sendFinal(job, copy, job.archived_version!);
    } finally {
      await rm(copy, { force: true });
    }
  }

  /** A video's own texts, word for word. */
  async function show(ctx: Context, job: Job, part: Choice["part"]): Promise<unknown> {
    const name = nameOf(job);
    const texts = library.texts(job.id);
    if (job.kind === "script") {
      const script = parseScript(await readFile(join(repo, scriptPath(job)), "utf8").catch(() => "")).lines.join("\n\n");
      if (part === "caption") return ctx.reply(`${name} is a script, so it has no caption yet.`);
      return script ? skills.sendText(name, script) : ctx.reply(`${name} isn't written yet.`);
    }
    if (part === "caption") {
      const post = parsePost(await readFile(join(repo, filmPath(job), "post.md"), "utf8").catch(() => ""));
      return post.text ? skills.sendText(name, `${post.title}\n\n${post.text}`) : ctx.reply(`${name} has no caption yet. I write it when you approve the video.`);
    }
    if (!texts?.transcript) return ctx.reply(`I don't have the words of ${name}${job.archived_path ? " here. They're on the NAS, and I'll get them the next time I start" : " yet"}.`);
    return skills.sendText(part === "script" ? `${name}\nIt has no separate script. This is what you say in it:` : name, texts.transcript);
  }

  const clear = (ctx: Context) => ctx.editMessageReplyMarkup().catch(() => {}); // a double tap: they're already gone

  bot.callbackQuery(/^do:(\d+)$/, async (ctx) => {
    const ask = store.ask(Number(ctx.match[1]));
    await clear(ctx);
    await ctx.answerCallbackQuery({ text: ask?.open ? "On it" : "Already answered" });
    if (ask?.open) later(ctx, () => carryOut(ctx, ask.id));
  });

  bot.callbackQuery(/^drop:(\d+)$/, async (ctx) => {
    const dropped = store.closeAsk(Number(ctx.match[1]));
    await clear(ctx);
    if (dropped) store.addLine({ who: "me", text: "Never mind." });
    await ctx.answerCallbackQuery({ text: dropped ? "OK, nothing changes" : "Already answered" });
  });

  bot.callbackQuery(/^pick:(\d+):(\d+)$/, async (ctx) => {
    const ask = store.ask(Number(ctx.match[1]));
    const job = store.get(Number(ctx.match[2]));
    const choice = ask && (JSON.parse(ask.choice) as Choice);
    const again = choice?.action === "send" || choice?.action === "show"; // harmless, so every button keeps working
    if (!choice || !job || (!again && !store.closeAsk(ask!.id))) {
      await clear(ctx);
      await ctx.answerCallbackQuery({ text: "Already answered" });
      return;
    }
    if (!again) await clear(ctx);
    await ctx.answerCallbackQuery({ text: nameOf(job).slice(0, 190) });
    store.addLine({ who: "me", text: `That one: ${job.slug}` });
    later(ctx, () => perform(ctx, choice, job));
  });

  bot.callbackQuery(/^open:(\d+)$/, async (ctx) => {
    const job = store.get(Number(ctx.match[1]));
    await ctx.answerCallbackQuery({ text: job ? "Sending it" : "It's gone" });
    if (!job) return;
    store.addLine({ who: "me", text: `Send me ${job.slug}` });
    note([job]);
    later(ctx, () => send(ctx, job));
  });

  return {
    hear: talk,
    /** Offers a change to a video, as if it was asked for in a message. */
    offer(ctx: Context, job: Job, text: string): void {
      store.addLine({ who: "me", text: lineOf(`About ${job.slug}: ${text}`) });
      later(ctx, () => perform(ctx, { action: "change", text, new_look: null } as Choice, job));
    },
  };
}
