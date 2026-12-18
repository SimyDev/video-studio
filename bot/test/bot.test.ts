// Drives the real bot against a fake Bot API server and a stub ffprobe.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import type { Bot } from "grammy";
import { createBot } from "../src/bot.ts";
import { JobStore } from "../src/jobs.ts";

const TOKEN = "1:secret";
const ME = 42;
const root = mkdtempSync(join(tmpdir(), "bot-test-"));
const mediaDir = join(root, "media");
const binDir = join(root, "bin");
const sourceFile = join(root, "file_0.wav");
const calls: { method: string; body: any }[] = [];
let filePath = sourceFile;
let bot: Bot;
let updateId = 0;

const server = createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const method = req.url!.split("/").at(-1)!;
  calls.push({ method, body: raw ? JSON.parse(raw) : {} });
  const results: Record<string, unknown> = {
    getMe: { id: 1, is_bot: true, first_name: "b", username: "b" },
    getFile: { file_id: "f", file_unique_id: "u", file_path: filePath },
    sendMessage: { message_id: 1, date: 0, chat: { id: ME, type: "private" } },
  };
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ ok: true, result: results[method] ?? true }));
});

/** Replaces ffprobe with a shell script. */
function stubFfprobe(script: string) {
  writeFileSync(join(binDir, "ffprobe"), `#!/bin/sh\n${script}\n`, { mode: 0o755 });
}

const GOOD_WAV = `echo '{"streams":[{"codec_name":"pcm_s24le","sample_rate":"48000","channels":1,"bits_per_sample":24,"duration":"75"}]}'`;

async function send(message: object, chatId = ME): Promise<string[]> {
  calls.length = 0;
  await bot.handleUpdate({
    update_id: ++updateId,
    message: {
      message_id: updateId,
      date: 0,
      chat: { id: chatId, type: "private", first_name: "x" },
      from: { id: chatId, is_bot: false, first_name: "x" },
      ...message,
    },
  } as any);
  return calls.filter((c) => c.method === "sendMessage").map((c) => c.body.text);
}

const wav = { file_id: "f", file_unique_id: "u", file_name: "Take 1.WAV", mime_type: "audio/x-wav" };

before(async () => {
  mkdirSync(binDir);
  process.env.PATH = binDir + delimiter + process.env.PATH;
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  const dbPath = join(root, "jobs.db");
  const config = { botToken: TOKEN, allowedChatId: ME, apiRoot: `http://127.0.0.1:${port}`, mediaDir, dbPath, repoDir: root, nasPath: root, warnFreeGb: 0, minFreeGb: 0 };
  ({ bot } = createBot(config, new JobStore(dbPath), []));
  await bot.init();
});

beforeEach(() => {
  rmSync(mediaDir, { recursive: true, force: true });
  filePath = sourceFile;
  writeFileSync(sourceFile, "audio bytes");
  stubFfprobe(GOOD_WAV);
});

after(() => {
  server.close();
  server.closeAllConnections();
  rmSync(root, { recursive: true, force: true });
});

test("ignores other chats completely", async () => {
  await send({ document: wav, caption: "x" }, 99);
  assert.deepEqual(calls, []);
});

test("saves a document and reports on it", async () => {
  const [reply] = await send({ document: wav, caption: "doordash drivers" });
  assert.match(reply!, /Saved: \d{4}-\d\d-\d\d_doordash-drivers\n[^]*pcm_s24le[^]*1:15/);
  const [slug] = readdirSync(mediaDir);
  assert.equal(readFileSync(join(mediaDir, slug!, "voiceover.wav"), "utf8"), "audio bytes");
});

test("same topic twice gets its own folder", async () => {
  await send({ audio: wav, caption: "topic" });
  rmSync(mediaDir, { recursive: true }); // as if archived: the slug must stay taken
  writeFileSync(sourceFile, "second");
  const [reply] = await send({ audio: wav, caption: "topic" });
  assert.match(reply!, /_topic-2\n/);
  assert.equal(readdirSync(mediaDir).length, 1);
});

test("the caption can name a look, and an unknown one gets buttons", async () => {
  const [known] = await send({ document: wav, caption: "doordash dispatch, look: Blueprint" });
  assert.match(known!, /_doordash-dispatch\n[^]*Look: blueprint/);
  writeFileSync(sourceFile, "second");
  const [unknown] = await send({ document: wav, caption: "pizza, look: bluprint" });
  assert.match(unknown!, /_pizza\n[^]*don't know a look called "bluprint"[^]*choose a builder to use clay/);
  const rows = calls.find((c) => c.method === "sendMessage")!.body.reply_markup.inline_keyboard;
  assert.deepEqual(rows.map((row: unknown[]) => row.length), [2, 1, 1, 4, 4]);
  const data = rows[3].concat(rows[4]).find((button: any) => button.text === "blueprint").callback_data;
  calls.length = 0;
  await bot.handleUpdate({
    update_id: ++updateId,
    callback_query: { id: "q", from: { id: ME, is_bot: false, first_name: "x" }, chat_instance: "c", data, message: { message_id: 1, date: 0, chat: { id: ME, type: "private", first_name: "x" }, text: unknown } },
  } as any);
  const edit = calls.find((c) => c.method === "editMessageText")!.body;
  assert.match(edit.text, /Duration: 1:15\n[^❓]*Look: blueprint\n\n🤖 Who should build it\?$/);
  assert.equal(edit.reply_markup.inline_keyboard.length, 3);
});

test("tags choose the builder, model, effort and look", async () => {
  const tagged = async (caption: string) => {
    writeFileSync(sourceFile, caption);
    return (await send({ document: wav, caption }))[0]!;
  };
  const keys = () => calls.find((c) => c.method === "sendMessage")!.body.reply_markup.inline_keyboard.flat().map((button: any) => `${button.text}=${button.callback_data.replace(/\d+/, "N")}`);
  const untagged = await tagged("no tags #effort-low");
  assert.match(untagged, /Effort: low\n\n🤖 Who should build it\?$/);
  assert.deepEqual(keys(), ["Use Claude=start:N:claude", "Use Astra 6.3=start:N:codex", "Later=later:N", "🎙 Skip clean-up and enhancement=raw:N"]);
  assert.match(await tagged("with claude #claude"), /🤖 Claude · claude-opus-5-5 · default effort$/);
  assert.deepEqual(keys(), ["Start=start:N", "Later=later:N", "🎙 Skip clean-up and enhancement=raw:N"]);
  assert.match(await tagged("burgers #astra #effort-low #look-deco"), /_burgers\n[^]*Look: deco\n🤖 Astra \(Codex\) · gpt-6\.3-astra · low effort$/);
  assert.match(await tagged("tacos #compare"), /_tacos\n[^]*🤖 Claude · [^]*🤖 Astra [^]*⚖️ Both build it/);
  assert.match(await tagged("soup #effort-insane"), /_soup\n[^]*❓ I don't know the effort "insane"/);
  assert.match(await tagged("goals #sports #look-clay"), /_goals\n[^]*❓ Every sports video gets a look of its own/);
});

test("no caption falls back to the file name", async () => {
  assert.match((await send({ document: wav }))[0]!, /_take-1\n/);
});

test("voice notes are turned away without downloading", async () => {
  const [reply] = await send({ voice: { file_id: "f", file_unique_id: "u", duration: 1 } });
  assert.match(reply!, /original file/);
  assert.ok(!calls.some((c) => c.method === "getFile"));
});

test("an unreadable file is removed", async () => {
  stubFfprobe("exit 1");
  assert.match((await send({ document: wav, caption: "bad" }))[0]!, /couldn't read any audio/);
  assert.deepEqual(readdirSync(mediaDir), []);
});

test("errors are reported without the token", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  filePath = join(root, TOKEN, "missing.wav");
  const [reply] = await send({ document: wav, caption: "x" });
  assert.match(reply!, /Something went wrong/);
  assert.ok(!reply!.includes(TOKEN));
  assert.ok(!JSON.stringify(log.mock.calls[0]!.arguments).includes(TOKEN));
});

test("/disk", async () => {
  const entities = [{ type: "bot_command", offset: 0, length: 5 }];
  assert.match((await send({ text: "/disk", entities }))[0]!, /^Free: [\d.]+ GB of [\d.]+ GB \(\d+%\)\nLast full backup: none yet$/);
});
