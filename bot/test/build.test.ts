// The whole way from Start to the preview: the real bot, steps, git and engine, with a fake
// Bot API server, a fake `claude` and a tiny stand-in for the film kit.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, before, test } from "node:test";
import type { Bot } from "grammy";
import { createBot } from "../src/bot.ts";
import { PYTHON, REPO } from "../src/command.ts";
import { claudeArgs, claudeEnv, ClaudeEngine } from "../src/engine.ts";
import { JobStore } from "../src/jobs.ts";
import type { Runner } from "../src/runner.ts";
import { createSteps } from "../src/steps.ts";

const ME = 42;
const root = mkdtempSync(join(tmpdir(), "build-test-"));
const repo = join(root, "repo");
const media = join(root, "media");
const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
const put = (path: string, text: string, mode?: number) => {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, text, { mode });
};
let calls: { method: string; body: any }[] = [];
let nextId = 100;
let store: JobStore;
let bot: Bot;
let runner: Runner;

const server = createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const method = req.url!.split("/").at(-1)!;
  const isJson = req.headers["content-type"]?.includes("json");
  calls.push({ method, body: isJson ? JSON.parse(raw || "{}") : { raw } });
  const message = { message_id: ++nextId, date: 0, chat: { id: ME, type: "private" } };
  const result = method === "getMe" ? { id: 1, is_bot: true, first_name: "b", username: "b" } : message;
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ ok: true, result }));
});

// Does what $FAKE says. Records how it was called.
const CLAUDE = `#!${PYTHON}
import json, os, pathlib, subprocess, sys
here = pathlib.Path(${JSON.stringify(root)}); a = sys.argv[1:]
with open(here / 'runs.jsonl', 'a') as f: f.write(json.dumps(dict(args=a, env=sorted(os.environ))) + '\\n')
say = lambda **k: print(json.dumps(k), flush=True)
mode = (here / 'mode').read_text()
if '--resume' in a and mode == 'lost': sys.exit('No conversation found with session ID: x')
say(type='system', subtype='init', session_id='s-' + mode)
if mode == 'logout':
    say(type='assistant', error='authentication_failed', message={})
    say(type='result', subtype='success', is_error=True, result='Not logged in', num_turns=1, duration_ms=1); sys.exit(1)
if mode == 'limit':
    say(type='result', subtype='success', is_error=True, result='Usage limit reached, resets 5pm', num_turns=1, duration_ms=1); sys.exit(1)
if mode != 'lazy':
    slug, take = [(w[w.index('start_film.py') + 14:].split('\`')[0]).split(' --take ') for w in [a[1]] if 'start_film' in w][0] if '--resume' not in a else (here / 'last').read_text().split('|')
    (here / 'last').write_text(slug + '|' + take)
    film = pathlib.Path('videos') / slug
    if not film.exists(): subprocess.run([sys.executable, 'bot/python/start_film.py', slug, '--take', take], check=True, stdout=2)
    (film / 'notes.md').write_text('made')
    try: pathlib.Path('videos/_house/film.py').write_text('changed')
    except OSError as e: (here / 'house').write_text(str(e))
say(type='result', subtype='success', is_error=False, result='A film about ' + mode, num_turns=3, duration_ms=60000, permission_denials=[])
`;

async function until(check: () => unknown) {
  for (let i = 0; i < 2000; i++) {
    if (check()) return;
    await new Promise((r) => setTimeout(r, 10));
  }
  assert.fail(`timed out waiting for ${check}\n${JSON.stringify(calls.slice(-4))}`);
}
const from = { id: ME, is_bot: false, first_name: "x" };
const chat = { id: ME, type: "private", first_name: "x" };
const tap = (data: string) =>
  bot.handleUpdate({ update_id: ++nextId, callback_query: { id: "q", from, chat_instance: "c", data, message: { message_id: 1, date: 0, chat, text: "r" } } } as any);
const say = (text: string) => bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from, text } } as any);
const sent = () => calls.filter((c) => c.method === "sendMessage").map((c) => c.body.text as string);
const runs = () => readFileSync(join(root, "runs.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as { args: string[]; env: string[] });

function add(topic: string): number {
  const take = join(media, topic, "voiceover.wav");
  put(take, "sound");
  return store.create({ slug: `2026-12-15_${topic}`, title: `about ${topic}`, voiceover_path: take, duration_s: 3 }).id;
}
const job = (id: number) => store.get(id)!;

before(async () => {
  put(join(repo, "bot/python/align.py"), readFileSync(join(REPO, "bot/python/align.py"), "utf8"));
  put(join(repo, "bot/python/start_film.py"), readFileSync(join(REPO, "bot/python/start_film.py"), "utf8"));
  const skill = ".claude/skills/3d-animated-video";
  put(join(repo, skill, "assets/starter/voice.py"),
    "def transcribe(path, hint):\n  open(str(path) + '.hint', 'w').write(hint)\n  return [(w, i / 2, i / 2 + .4) for i, w in enumerate('A system called deep red jumps in.'.split())]\n");
  cpSync(join(REPO, skill, "scripts"), join(repo, skill, "scripts"), { recursive: true });
  // A house film that renders with ffmpeg's test picture.
  const house = join(repo, "videos/_house");
  for (const file of ["scene.hpp", "README.md", "notes.md"]) put(join(house, file), "house");
  put(join(house, "film.py"), "SIZE = (1080, 1920)\nSTYLES = ['clay']\n");
  put(join(house, "kit.py"), "import film\n");
  put(join(house, "export.py"),
    "import subprocess, sys\nassert sys.argv[1:] == ['--draft']\nsubprocess.run('ffmpeg -v error -f lavfi -i testsrc=s=90x160:d=1 -pix_fmt yuv420p out/clay-draft.mp4'.split(), check=True)\n");
  put(join(repo, ".gitignore"), "videos/*/voice/\nvideos/*/out/\nvideos/*/review/\n__pycache__/\n");
  mkdirSync(join(repo, "memory"));
  put(join(repo, "memory/feedback-log.md"), "log\n");
  git("init", "-q");
  git("config", "user.email", "t@example.com");
  git("config", "user.name", "t");
  git("add", ".");
  git("commit", "-qm", "start");

  put(join(root, "bin/claude"), CLAUDE, 0o755);
  process.env.PATH = join(root, "bin") + delimiter + process.env.PATH;
  Object.assign(process.env, { BOT_TOKEN: "secret", ANTHROPIC_API_KEY: "bills", CLAUDECODE: "1", CLAUDE_CODE_OAUTH_TOKEN: "" });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const dbPath = join(root, "jobs.db");
  store = new JobStore(dbPath);
  const config = { botToken: "1:secret", allowedChatId: ME, apiRoot: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, mediaDir: media, dbPath, repoDir: repo };
  ({ bot, runner } = createBot(config, store, createSteps(store, new ClaudeEngine(repo), repo)));
  await bot.init();
});

after(() => {
  runner.stop();
  server.close();
  server.closeAllConnections();
  rmSync(root, { recursive: true, force: true });
});

test("start, fix a name, confirm, build, preview", async () => {
  writeFileSync(join(root, "mode"), "ok");
  const id = add("drivers");
  await tap(`start:${id}`);
  await until(() => sent().includes("Transcript: 2026-12-15_drivers\n\nA system called deep red jumps in."));
  assert.equal(job(id).status, "awaiting_transcript");
  assert.ok(!existsSync(join(root, "runs.jsonl")), "nothing is built before the transcript is confirmed");
  assert.equal(readFileSync(join(media, "drivers/voiceover.wav.hint"), "utf8"), "about drivers");

  // Another job isn't held up by the unanswered question.
  const other = add("other");
  await tap(`start:${other}`);
  await until(() => job(other).status === "awaiting_transcript");

  await tap(`transcript-edit:${id}`);
  const copyable = calls.findLast((c) => c.body.entities)!.body;
  assert.equal(copyable.text, "A system called deep red jumps in.");
  await say("what's the weather");
  assert.match(sent().at(-1)!, /doesn't look like this recording/);
  await say("A system called DeepRed jumps in.");
  assert.ok(sent().includes("Saved to the glossary: DeepRed"));
  assert.equal(sent().at(-1), "Transcript: 2026-12-15_drivers\n\nA system called DeepRed jumps in.");
  assert.equal(git("log", "-1", "--format=%s", "--", "memory/glossary.md"), "Glossary: DeepRed");
  await say("thanks");
  assert.match(sent().at(-1)!, /^Send me a voiceover/, "only one message is taken as the correction");

  await tap(`transcript-ok:${id}`);
  await until(() => job(id).status === "awaiting_review");
  const [run] = runs();
  assert.match(run!.args[1]!, /A system called DeepRed jumps in\./);
  assert.match(run!.args[1]!, /about drivers/);
  for (const secret of ["BOT_TOKEN", "ANTHROPIC_API_KEY", "CLAUDECODE", "CLAUDE_CODE_OAUTH_TOKEN"]) assert.ok(!run!.env.includes(secret), secret);
  const words = JSON.parse(readFileSync(join(repo, "videos/2026-12-15_drivers/voice/take.words.json"), "utf8"));
  assert.deepEqual(words[3], { word: "DeepRed", start: 1.5, end: 2.4 });
  assert.equal(readFileSync(join(repo, "videos/2026-12-15_drivers/README.md"), "utf8").includes("house\n"), false);

  const video = calls.find((c) => c.method === "sendVideo")!.body.raw as string;
  assert.match(video, /2026-12-15_drivers v1\n0:01, draft quality\n\nA film about ok/);
  const version = store.version(id, 1)!;
  assert.match(version.preview_path!, /preview-v1\.mp4$/);
  assert.equal(version.git_commit, git("log", "-1", "--format=%h"));
  assert.equal(git("log", "-1", "--format=%s"), "2026-12-15_drivers v1: first build");
  assert.equal(git("status", "--porcelain"), "");
  assert.match(readFileSync(join(root, "house"), "utf8"), /Read-only/, "not even a script can change the house film");
  assert.match(job(id).preview_message_ids, /^\[\d+\]$/);
  assert.equal(job(other).status, "awaiting_transcript");
});

test("a usage limit is reported, and Retry continues the same session", async (t) => {
  t.mock.method(console, "error", () => {});
  writeFileSync(join(root, "mode"), "limit");
  const id = add("limited");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript");
  await tap(`transcript-ok:${id}`);
  await until(() => sent().some((text) => text.includes("failed while building:\n\nUsage limit reached, resets 5pm")));
  assert.equal(job(id).session_id, "s-limit");

  // The film folder wasn't made before the limit, so the fake needs to know what to make.
  writeFileSync(join(root, "last"), `2026-12-15_limited|${job(id).voiceover_path}`);
  writeFileSync(join(root, "mode"), "ok");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_review");
  const { args } = runs().at(-1)!;
  assert.equal(args[args.indexOf("--resume") + 1], "s-limit");
  assert.match(args[1]!, /^You were stopped/);
});

test("a login problem has its own message with the fix, and Retry works after it", async (t) => {
  t.mock.method(console, "error", () => {});
  writeFileSync(join(root, "mode"), "logout");
  const id = add("locked-out");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript");
  await tap(`transcript-ok:${id}`);
  const problem = () => calls.findLast((c) => c.body.text?.startsWith("🔑"))?.body;
  await until(problem);
  assert.match(problem().text, /isn't logged in, so 2026-12-15_locked-out is on hold[^]*run this on the server:\nclaude auth login\n/);
  assert.ok(!/limit|failed/.test(problem().text));

  t.after(() => void (process.env.CLAUDE_CODE_OAUTH_TOKEN = ""));
  process.env.CLAUDE_CODE_OAUTH_TOKEN = "expired";
  await tap(problem().reply_markup.inline_keyboard[0][0].callback_data);
  await until(() => /claude setup-token[^]*\.env[^]*Restart/.test(problem().text));
});

test("a lost session starts over, and finishing without a film is a failure", async (t) => {
  t.mock.method(console, "error", () => {});
  writeFileSync(join(root, "mode"), "lazy");
  const id = add("lazy");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript");
  await tap(`transcript-ok:${id}`);
  await until(() => job(id).status === "failed");
  assert.match(job(id).error!, /without making videos\/2026-12-15_lazy\/film\.py/);

  writeFileSync(join(root, "mode"), "lost");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_review");
  assert.ok(!runs().at(-1)!.args.includes("--resume"));
});

test("a job cancelled before an edit arrives doesn't take the next message", async () => {
  const id = add("dropped");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript");
  await tap(`transcript-edit:${id}`);
  await bot.handleUpdate({
    update_id: ++nextId,
    message: { message_id: ++nextId, date: 0, chat, from, text: "/cancel dropped", entities: [{ type: "bot_command", offset: 0, length: 7 }] },
  } as any);
  assert.equal(job(id).status, "cancelled");
  await say("A system called DeepRed jumps in.");
  assert.match(sent().at(-1)!, /^Send me a voiceover/);
});

test("headless runs are limited to the film's files and tools", () => {
  const args = claudeArgs("/repo", { prompt: "p", model: "m", sessionId: null });
  assert.equal(args[args.indexOf("--permission-mode") + 1], "dontAsk");
  const allowed = args.slice(args.indexOf("--allowedTools") + 1, args.indexOf("--disallowedTools"));
  assert.ok(allowed.includes("Edit(//repo/videos/**)"));
  assert.ok(args.slice(args.indexOf("--disallowedTools")).includes("Edit(//repo/videos/_house*/**)"));
  assert.ok(!allowed.some((rule) => /^(Bash|Edit|Write)$|sudo|push|git \*/.test(rule)));
  assert.equal(claudeEnv().CLAUDE_CODE_DISABLE_AUTO_MEMORY, "1");
});

test("an older jobs database is brought up to date", async () => {
  const path = join(root, "old.db");
  const { default: Database } = await import("better-sqlite3");
  const now = new JobStore(path);
  now.create({ slug: "s", title: "t", voiceover_path: "/x", duration_s: 1 });
  now.close();
  const db = new Database(path);
  db.exec("ALTER TABLE jobs DROP COLUMN transcript_ok; ALTER TABLE jobs DROP COLUMN editing; ALTER TABLE versions DROP COLUMN summary; PRAGMA user_version = 1");
  db.close();
  const upgraded = new JobStore(path);
  assert.equal(upgraded.get(1)!.transcript_ok, 0);
  upgraded.close();
});
