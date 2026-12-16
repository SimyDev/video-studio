// Drives the real bot, store and runner against a fake Bot API server, with
// steps that finish only when the test says so.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, test } from "node:test";
import type { Bot } from "grammy";
import { createBot } from "../src/bot.ts";
import { type JobStatus, JobStore } from "../src/jobs.ts";
import { oneLine } from "../src/log.ts";
import type { Runner } from "../src/runner.ts";
import type { Step } from "../src/steps.ts";

const ME = 42;
const root = mkdtempSync(join(tmpdir(), "queue-test-"));
let port = 0;
let dbPath = "";
let store: JobStore;
let bot: Bot;
let runner: Runner;
let publishCommands: () => Promise<void>;
let nextId = 0;
let calls: { method: string; body: any }[] = [];
/** Text of every chat message by ID, after edits. */
let chat = new Map<number, string>();
let running: { slug: string; status: JobStatus; finish(): void; fail(e: Error): void }[] = [];

const server = createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const method = req.url!.split("/").at(-1)!;
  const body = raw ? JSON.parse(raw) : {};
  calls.push({ method, body });
  let result: unknown = true;
  if (method === "getMe") result = { id: 1, is_bot: true, first_name: "b", username: "b" };
  if (method === "sendMessage") {
    chat.set(++nextId, body.text);
    result = { message_id: nextId, date: 0, chat: { id: ME, type: "private" }, text: body.text };
  }
  res.setHeader("content-type", "application/json");
  if (method === "editMessageText") {
    if (!chat.has(body.message_id)) {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error_code: 400, description: "Bad Request: message to edit not found" }));
      return;
    }
    if (chat.get(body.message_id) === body.text) {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error_code: 400, description: "Bad Request: message is not modified" }));
      return;
    }
    chat.set(body.message_id, body.text);
  }
  res.end(JSON.stringify({ ok: true, result }));
});

const gated = (status: JobStatus): Step => ({
  status,
  run: (job, signal) =>
    new Promise<void>((resolve, reject) => {
      const entry = { slug: job.slug, status, finish: () => done(resolve), fail: (e: Error) => done(() => reject(e)) };
      const done = (settle: () => void) => {
        running = running.filter((r) => r !== entry);
        settle();
      };
      running.push(entry);
      signal.addEventListener("abort", () => entry.fail(new Error("aborted")));
    }),
});

async function boot() {
  store = new JobStore(dbPath);
  const config = { botToken: "1:secret", allowedChatId: ME, apiRoot: `http://127.0.0.1:${port}`, mediaDir: root, dbPath, repoDir: root, nasPath: root, warnFreeGb: 0, minFreeGb: 0 };
  ({ bot, runner, publishCommands } = createBot(config, store, [gated("aligning"), gated("building"), gated("rendering_preview")]));
  await bot.init();
}

async function until(check: () => boolean) {
  for (let i = 0; i < 400; i++) {
    if (check()) return;
    await new Promise((r) => setTimeout(r, 5));
  }
  assert.fail(`timed out waiting for ${check}`);
}

const from = { id: ME, is_bot: false, first_name: "x" };
const chatInfo = { id: ME, type: "private", first_name: "x" };

/** Status messages arrive in the background, so they're never the reply to a command. */
const isStatusMessage = (text: string) => /^\S+\n\n(⏳|✅|🕒|❌|🚫)/.test(text);

async function text(message: string): Promise<string> {
  const start = calls.length;
  const entities = [{ type: "bot_command", offset: 0, length: message.split(" ")[0]!.length }];
  await bot.handleUpdate({
    update_id: ++nextId,
    message: { message_id: ++nextId, date: 0, chat: chatInfo, from, text: message, entities },
  } as any);
  return calls.slice(start).filter((c) => c.method === "sendMessage").map((c) => c.body.text).filter((t) => !isStatusMessage(t)).at(-1) ?? "";
}

async function tap(data: string, text = "r"): Promise<string> {
  const start = calls.length;
  await bot.handleUpdate({
    update_id: ++nextId,
    callback_query: { id: "q", from, chat_instance: "c", data, message: { message_id: 1, date: 0, chat: chatInfo, text } },
  } as any);
  return calls.slice(start).find((c) => c.method === "answerCallbackQuery")!.body.text;
}

const add = (topic: string) =>
  store.create({ slug: `2026-12-15_${topic}`, title: topic, voiceover_path: "/x.wav", duration_s: 60 }).id;
const status = (id: number) => store.get(id)!.status;
const statusMessage = (id: number) => chat.get(store.get(id)!.status_message_id!) ?? "";

before(async () => {
  mkdirSync(join(root, "memory"));
  writeFileSync(join(root, "memory/preferences.md"), "# Preferences\n");
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  port = (server.address() as AddressInfo).port;
});

beforeEach(async () => {
  dbPath = join(root, `jobs-${++nextId}.db`);
  calls = [];
  chat = new Map();
  running = [];
  await boot();
});

afterEach(() => runner.stop());

after(() => {
  server.close();
  server.closeAllConnections();
  rmSync(root, { recursive: true, force: true });
});

test("runs one job at a time, in order, editing one status message each", async () => {
  const [a, b] = [add("a"), add("b")];
  assert.equal(await tap(`start:${a}`), "Added to the queue");
  await tap(`start:${b}`);
  for (const id of [a, b]) {
    for (const step of ["aligning", "building", "rendering_preview"]) {
      await until(() => running[0]?.status === step && running[0].slug === store.get(id)!.slug);
      assert.equal(running.length, 1);
      running[0]!.finish();
    }
  }
  await until(() => statusMessage(b).includes("is ready"));
  assert.equal(status(a), "awaiting_review");
  assert.equal(calls.filter((c) => c.method === "sendMessage").length, 2);
});

test("a double tap on Start queues the job once", async () => {
  const id = add("a");
  await tap(`start:${id}`);
  assert.equal(await tap(`start:${id}`), "Already started");
});

test("a builder's button starts the video with that builder, once", async () => {
  const [a, b] = [add("a"), add("b")];
  const text = "Saved: a\n\n🤖 Who should build it?";
  assert.equal(await tap(`start:${a}:codex`, text), "Added to the queue for Astra 6.3");
  assert.equal(calls.find((c) => c.method === "editMessageText")!.body.text, "Saved: a\n\n🤖 Astra (Codex) · gpt-6.3-astra · high effort");
  assert.equal(await tap(`start:${a}:claude`, text), "Already started");
  await tap(`start:${b}:claude`, text);
  assert.deepEqual([store.get(a)!.engine, store.get(b)!.engine], ["codex", "claude"]);
  await tap(`start:${add("c")}`);
  assert.equal(store.get(b + 1)!.engine, "claude", "an old Start button uses the default");
});

test("/go asks who should build a video that nobody chose a builder for", async () => {
  const id = add("pizza");
  await text("/go pizza");
  const asked = calls.findLast((c) => c.method === "sendMessage")!.body;
  assert.match(asked.text, /Who should build it\?$/);
  assert.equal(asked.reply_markup.inline_keyboard[0][1].callback_data, `start:${id}:codex`);
  assert.equal(status(id), "received");
});

test("Later keeps the buttons to start it", async () => {
  const id = add("a");
  assert.equal(await tap(`later:${id}`), "Saved for later");
  const edit = calls.find((c) => c.method === "editMessageReplyMarkup")!;
  assert.equal(edit.body.reply_markup.inline_keyboard[0].map((button: any) => button.callback_data).join(), `start:${id}:claude,start:${id}:codex`);
  assert.equal(status(id), "received");
});

test("cancelling the running job starts the next one", async () => {
  const [a, b] = [add("a"), add("b")];
  await tap(`start:${a}`);
  await tap(`start:${b}`);
  await until(() => running.length === 1);
  assert.match(await text("/cancel a"), /Cancelled/);
  await until(() => running[0]?.slug === "2026-12-15_b");
  await until(() => statusMessage(a).includes("🚫"));
  assert.equal(status(a), "cancelled");
});

test("a plain /cancel cancels the running job, and asks when nothing is running", async () => {
  const [a, b] = [add("a"), add("b")];
  assert.match(await text("/cancel"), /Which one/);
  await tap(`start:${a}`);
  await tap(`start:${b}`);
  await until(() => running.length === 1);
  assert.match(await text("/cancel"), /^Cancelled 2026-12-15_a\./);
  assert.equal(status(a), "cancelled");
  await until(() => running[0]?.slug === "2026-12-15_b");
});

test("a cancelled job can be started again straight away", async () => {
  const id = add("a");
  await tap(`start:${id}`);
  await until(() => running.length === 1);
  await text("/cancel a");
  await text("/go a");
  await until(() => running.length === 1 && status(id) === "aligning");
});

test("a failed step reports the error, offers Retry and frees the queue", async () => {
  const [a, b] = [add("a"), add("b")];
  await tap(`start:${a}`);
  await tap(`start:${b}`);
  await until(() => running.length === 1);
  running[0]!.fail(new Error("no 1:secret here"));
  await until(() => running[0]?.slug === "2026-12-15_b");
  await until(() => calls.some((c) => c.body.text?.includes("failed while cleaning up and transcribing")));
  const alert = calls.find((c) => c.body.text?.includes("failed while cleaning up and transcribing"))!;
  assert.ok(!alert.body.text.includes("1:secret"));
  assert.equal(alert.body.reply_markup.inline_keyboard[0][0].text, "Retry");
  assert.equal(await tap(alert.body.reply_markup.inline_keyboard[0][0].callback_data), "Added to the queue");
  assert.equal(status(a), "queued");
});

test("a restart resumes the interrupted job first", async () => {
  const [a, b] = [add("a"), add("b")];
  await tap(`start:${a}`);
  await tap(`start:${b}`);
  await until(() => running.length === 1 && statusMessage(a).includes("⏳"));
  runner.stop();
  await until(() => running.length === 0);
  assert.equal(status(a), "aligning");
  store.close();
  await boot();
  runner.start();
  await until(() => running.length === 1);
  assert.equal(running[0]!.slug, "2026-12-15_a");
  assert.equal(status(b), "queued");
});

test("a deleted status message is replaced", async () => {
  const id = add("a");
  await tap(`start:${id}`);
  await until(() => statusMessage(id).includes("⏳ Cleaning up and transcribing"));
  chat.clear();
  running[0]!.finish();
  await until(() => statusMessage(id).includes("⏳ Building"));
});

test("unchanged status text isn't edited, and Telegram's complaint is harmless", async (t) => {
  const logged = t.mock.method(console, "log", () => {});
  const errors = t.mock.method(console, "error", () => {});
  const edits = () => calls.filter((c) => c.method === "editMessageText").length;
  const id = add("a");
  await tap(`start:${id}`);
  await until(() => statusMessage(id).includes("⏳ Cleaning up and transcribing"));
  await until(() => running.length === 1);
  await new Promise((r) => setTimeout(r, 50));
  // Queued and aligning were both published, but the text only appeared once.
  assert.equal(edits(), 0);

  // After a restart the bot doesn't know what the message says, so it has to try.
  runner.stop();
  await until(() => running.length === 0);
  store.close();
  await boot();
  runner.start();
  await until(() => edits() === 1);
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(calls.filter((c) => c.method === "sendMessage").length, 1);
  assert.ok(!JSON.stringify(logged.mock.calls.map((c) => c.arguments)).includes("FAILED"));
  assert.equal(errors.mock.callCount(), 0);
});

test("/queue, /status and slug matching", async () => {
  assert.equal(await text("/queue"), "The queue is empty.");
  const a = add("doordash-drivers");
  add("doordash-drivers-2");
  add("plumbers");
  await tap(`start:${a}`);
  await until(() => running.length === 1);
  assert.match(await text("/queue"), /Running\n2026-12-15_doordash-drivers \(Cleaning up and transcribing\)\n\nSaved for later\n.*-2\n.*plumbers/);
  assert.match(await text("/status"), /Cleaning up and transcribing, 0:\d\d so far\n\nWaiting: 0/);
  assert.match(await text("/cancel doordash"), /More than one/);
  assert.match(await text("/cancel DoorDash drivers"), /^Cancelled 2026-12-15_doordash-drivers\./);
  assert.match(await text("/go nothing"), /Nothing to start/);
  assert.match(await text("/go"), /Which one/);
});

test("/help and the command menu list the same commands, and each one works", async () => {
  await publishCommands();
  const { commands, scope } = calls.find((c) => c.method === "setMyCommands")!.body;
  assert.deepEqual(scope, { type: "chat", chat_id: ME });
  const help = await text("/help");
  const listed = [...help.matchAll(/^\/(\w+).*: (.+)$/gm)].map(([, command, description]) => ({ command, description }));
  assert.deepEqual(listed, commands);
  assert.ok(commands.length >= 6);
  for (const { command } of commands) {
    const reply = await text(`/${command}`);
    assert.ok(reply && (command === "help") === (reply === help), command);
  }
});

test("log lines stay on one line", () => {
  assert.equal(oneLine("a\n\nb\x1b[31m"), "a | b [31m");
  assert.equal(oneLine("x".repeat(500)).length, 200);
});
