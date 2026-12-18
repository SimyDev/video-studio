// The whole way from Start to the preview: the real bot, steps, git and engine, with a fake
// Bot API server, a fake `claude` and a tiny stand-in for the film kit.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { after, before, test } from "node:test";
import type { Bot } from "grammy";
import { createBot } from "../src/bot.ts";
import { PYTHON, REPO } from "../src/command.ts";
import { CodexEngine } from "../src/codex.ts";
import { claudeArgs, claudeEnv, ClaudeEngine } from "../src/engine.ts";
import { Assistant } from "../src/assistant.ts";
import { JobStore } from "../src/jobs.ts";
import { readStyle } from "../src/styles.ts";
import { shortName } from "../src/names.ts";
import type { Runner } from "../src/runner.ts";
import { NasError } from "../src/nas.ts";
import { createSteps } from "../src/steps.ts";

const ME = 42;
const root = mkdtempSync(join(tmpdir(), "build-test-"));
const repo = join(root, "repo");
const media = join(root, "media");
// On another filesystem, like a real share.
const nasRoot = mkdtempSync("/dev/shm/build-test-");
const nas = join(nasRoot, "video-archive");
/** Changed in place by a test. */
const nasTypes = ["tmpfs"];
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

/** Stands in for the AI that describes a saved style. */
const described: string[] = [];
let describes = true;
let describing: Bot;
const describer = {
  name: "claude",
  async run({ prompt, access }: { prompt: string; access: string }) {
    assert.equal(access, "none");
    described.push(prompt);
    if (!describes) throw new Error("usage limit");
    return JSON.stringify({ about: "Test pictures on a soft wall.", best_use: "tests", colors: ["red: the bars"], fonts: ["Round"], layout: ["All in the middle"], animation: ["Nothing moves"], reuse: [{ file: "set.hpp", what: "the wall" }, { file: "made-up.py", what: "x" }], change: ["The title"] });
  },
};
const transcripts = new Set<number>();
/** Where the fake Bot API server says a sent file is. */
let incoming = "";
const server = createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const method = req.url!.split("/").at(-1)!;
  const isJson = req.headers["content-type"]?.includes("json");
  calls.push({ method, body: isJson ? JSON.parse(raw || "{}") : { raw } });
  const message = { message_id: ++nextId, date: 0, chat: { id: ME, type: "private" } };
  const result = method === "getMe" ? { id: 1, is_bot: true, first_name: "b", username: "b" } : method === "getFile" ? { file_id: "f", file_unique_id: "u", file_path: incoming } : message;
  res.setHeader("content-type", "application/json");
  if (/^Transcript/.test(calls.at(-1)?.body?.text ?? "") && method === "sendMessage") transcripts.add((result as { message_id: number }).message_id);
  res.end(JSON.stringify({ ok: true, result }));
});

// Does what $FAKE says. Records how it was called.
const CLAUDE = `#!${PYTHON}
import json, os, pathlib, re, subprocess, sys, time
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
    p = a[1]; script = re.search(r'videos/_scripts/[\\w-]+\\.md', p)
    if 'rules about my taste' in p:
        if mode == 'no-lessons': sys.exit('it broke')
        say(type='result', subtype='success', is_error=False, result=(here / 'lessons').read_text(), num_turns=1, duration_ms=1, permission_denials=[]); sys.exit()
    elif 'post.md' in p:
        slug = re.search(r'2026-12-15_[\\w-]+', p)[0]
        (pathlib.Path('videos') / slug / 'post.md').write_text('# Title\\n\\n## Caption\\nWatch this.\\n\\n## Hashtags\\n#a\\n')
        with open('videos/index.md', 'a') as f: f.write('- 2026-12-15 · ' + slug + '\\n')
    elif script:
        out = pathlib.Path(script[0]); out.parent.mkdir(exist_ok=True)
        out.write_text('# How?\\n\\n## Script\\n\\n**hook** How does it work?\\n\\n**end** ' + mode + '.\\n\\n## Fact check\\n- **hook**: yes. Read: https://example.com\\n\\n## Notes\\nnone\\n')
    else:
        slug = re.search(r'2026-12-15_[\\w-]+', p)[0]; film = pathlib.Path('videos') / slug
        start = re.search(r'bot/python/start_film\\.py [^\x60]+', p)
        if start and ('--redo' in start[0] or not film.exists()): subprocess.run([sys.executable, *start[0].split()], check=True, stdout=2)
        with open(film / 'notes.md', 'a') as f: f.write(mode + '\\n')
        for fault in ('bad-check', 'bad-draft'):
            if mode == fault: (film / fault).touch()
            if mode == 'ok' and 'stopped your work with this error' in p: (film / fault).unlink(missing_ok=True)
        if mode == 'hang': (film / 'half.txt').write_text('half done'); (here / 'hanging').touch(); time.sleep(60)
        try: secret = pathlib.Path('.env').read_text()
        except OSError as e: secret = str(e)
        (here / 'secrets').write_text(secret)
        home = pathlib.Path.home(); seen = [p.name for d in ('.ssh', 'video-data') if (home / d).exists() for p in (home / d).iterdir()]
        envs = [p for p in pathlib.Path('/proc').glob('[0-9]*/environ') if 'BOT_TOKEN=' in p.read_text(errors='ignore')]
        (here / 'private').write_text(json.dumps([seen, len(envs)]))
        try: pathlib.Path('videos/_house/film.py').write_text('changed')
        except OSError as e: (here / 'house').write_text(str(e))
say(type='result', subtype='success', is_error=False, result='A film about ' + mode, num_turns=3, duration_ms=60000, permission_denials=[])
`;

// Like the real one, it only touches the folder it's started in.
const CODEX = `#!${PYTHON}
import json, os, pathlib, re, sys
here = pathlib.Path(${JSON.stringify(root)}); a = sys.argv[1:]; p = a[-1]
with open(here / 'codex-runs.jsonl', 'a') as f: f.write(json.dumps(dict(args=a, cwd=os.getcwd(), env=dict(os.environ))) + '\\n')
say = lambda **k: print(json.dumps(k), flush=True)
mode = (here / 'codex-mode').read_text()
if mode == 'logout': sys.exit('Error: Not logged in. Run \`codex login\` or set CODEX_API_KEY.')
if 'resume' in a and mode == 'lost': sys.exit('Error: thread/resume failed: no rollout found for thread id x (code -32600)')
say(type='thread.started', thread_id='t-' + pathlib.Path.cwd().name); say(type='turn.started')
if mode == 'limit':
    say(type='error', message='You have hit your usage limit.'); say(type='turn.failed', error=dict(message='You have hit your usage limit.')); sys.exit(1)
with open('notes.md', 'a') as f: f.write('codex ' + mode + '\\n')
say(type='item.completed', item=dict(type='agent_message', text='Working on it.'))
say(type='item.completed', item=dict(type='agent_message', text='An Astra film,\\nabout ' + mode + '.'))
say(type='turn.completed', usage={})
`;
const codexRuns = () => readFileSync(join(root, "codex-runs.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as { args: string[]; cwd: string; env: Record<string, string> });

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
const reply = (to: number, text: string) =>
  bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from, text, reply_to_message: { message_id: to, date: 0, chat } } } as any);
const command = (text: string) =>
  bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from, text, entities: [{ type: "bot_command", offset: 0, length: text.split(" ")[0]!.length }] } } as any);
/** A video's messages since its transcript check: its previews. */
const messages = (id: number) => (JSON.parse(job(id).preview_message_ids) as number[]).filter((message) => !transcripts.has(message));
const inRepo = (path: string) => join(repo, path);
/** A video with a finished first version. */
async function finished(topic: string): Promise<number> {
  writeFileSync(join(root, "mode"), "ok");
  writeFileSync(join(root, "lessons"), '{"lessons": []}');
  const id = add(topic);
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript");
  await tap(`transcript-ok:${id}`);
  await until(() => job(id).status === "awaiting_review");
  return id;
}
const sent = () => calls.filter((c) => c.method === "sendMessage").map((c) => c.body.text as string);
const runs = () => readFileSync(join(root, "runs.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as { args: string[]; env: string[] });

function add(topic: string): number {
  const take = join(media, `2026-12-15_${topic}`, "voiceover.wav");
  put(take, `sound of ${topic}`);
  return store.create({ slug: `2026-12-15_${topic}`, title: `about ${topic}`, voiceover_path: take, duration_s: 3 }).id;
}
const job = (id: number) => store.get(id)!;

before(async () => {
  put(join(repo, "bot/python/align.py"), readFileSync(join(REPO, "bot/python/align.py"), "utf8"));
  put(join(repo, "bot/python/start_film.py"), readFileSync(join(REPO, "bot/python/start_film.py"), "utf8"));
  put(join(repo, "bot/python/house_film.py"), readFileSync(join(REPO, "bot/python/house_film.py"), "utf8"));
  put(join(repo, "bot/python/archive.py"), readFileSync(join(REPO, "bot/python/archive.py"), "utf8"));
  const skill = ".claude/skills/3d-animated-video";
  put(join(repo, skill, "assets/starter/voice.py"),
    "def transcribe(path, hint):\n  open(str(path) + '.hint', 'w').write(hint)\n  return [(w, i / 2, i / 2 + .4) for i, w in enumerate('A system called deep red jumps in.'.split())]\n");
  cpSync(join(REPO, skill, "scripts"), join(repo, skill, "scripts"), { recursive: true });
  // A house film that renders with ffmpeg's test picture.
  const house = join(repo, "videos/_house");
  for (const file of ["scene.hpp", "README.md", "notes.md", "mitch.hpp", "brand.py", "lettering.py"]) put(join(house, file), "house");
  cpSync(join(REPO, "channels"), join(repo, "channels"), { recursive: true });
  put(join(house, "film.py"), "SIZE = (1080, 1920)\nSTYLES = ['clay']\n");
  put(join(house, "kit.py"), "import film, pathlib, sys\nif pathlib.Path('bad-check').exists(): sys.exit('a word is missing')\n");
  put(join(house, "export.py"),
    "import pathlib, subprocess, sys\nif pathlib.Path('bad-draft').exists(): sys.exit('750/2419\\nCannot read x')\nname = 'clay-draft' if sys.argv[1:] == ['--draft'] else 'clay'\nsubprocess.run(f'ffmpeg -v error -y -f lavfi -i testsrc=s=90x160:d=1 -pix_fmt yuv420p out/{name}.mp4'.split(), check=True)\n");
  put(join(house, "validate.py"),
    "import pathlib, subprocess, sys\nif pathlib.Path('broken').exists(): sys.exit('no visible cut at frame 12')\npathlib.Path('review').mkdir(exist_ok=True)\nsubprocess.run('ffmpeg -v error -y -i out/clay.mp4 -frames:v 1 review/check-clay.jpg'.split(), check=True)\n");
  put(join(repo, "videos/index.md"), "# Videos\n");
  put(join(repo, ".gitignore"), ".env\nvideos/*/voice/\nvideos/*/out/\nvideos/*/review/\n__pycache__/\nlogs/\n");
  mkdirSync(join(repo, "memory"));
  put(join(repo, ".env"), "BOT_TOKEN=secret\n");
  put(join(repo, "memory/feedback-log.md"), "log\n");
  put(join(repo, "memory/preferences.md"), "# Preferences\n\n## Format\n- Vertical.\n\n## Visual style\n- Clay.\n  Soft.\n");
  git("init", "-q");
  git("config", "user.email", "t@example.com");
  git("config", "user.name", "t");
  git("add", ".");
  git("commit", "-qm", "start");

  put(join(root, "bin/claude"), CLAUDE, 0o755);
  put(join(root, "bin/codex"), CODEX, 0o755);
  process.env.PATH = join(root, "bin") + delimiter + process.env.PATH;
  put(join(root, "home/.ssh/id_ed25519"), "key");
  put(join(root, "home/video-data/1:secret/x"), "");
  Object.assign(process.env, { HOME: join(root, "home"), BOT_TOKEN: "secret", ANTHROPIC_API_KEY: "bills", CLAUDECODE: "1", CLAUDE_CODE_OAUTH_TOKEN: "" });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const dbPath = join(root, "jobs.db");
  store = new JobStore(dbPath);
  const config = { botToken: "1:secret", allowedChatId: ME, apiRoot: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, mediaDir: media, dbPath, repoDir: repo, nasPath: nas, warnFreeGb: 0, minFreeGb: 0 };
  ({ bot, runner } = createBot(config, store, createSteps(store, new ClaudeEngine(repo), repo, nas, nasTypes, { codex: new CodexEngine(repo) })));
  await bot.init();
  // The same bot, with an AI that can describe a style.
  describing = createBot(config, store, createSteps(store, new ClaudeEngine(repo), repo, nas, nasTypes), undefined, new Assistant(describer)).bot;
  await describing.init();
});

after(() => {
  runner.stop();
  server.close();
  server.closeAllConnections();
  rmSync(root, { recursive: true, force: true });
  rmSync(nasRoot, { recursive: true, force: true });
});

test("start, fix a name, confirm, build, preview", async () => {
  writeFileSync(join(root, "mode"), "ok");
  const id = add("drivers");
  await tap(`start:${id}`);
  await until(() => sent().includes("Transcript: 2026-12-15_drivers\n\nA system called deep red jumps in."));
  assert.equal(job(id).status, "awaiting_transcript");
  assert.ok(!existsSync(join(root, "runs.jsonl")), "nothing is built before the transcript is confirmed");
  assert.equal(readFileSync(join(media, "2026-12-15_drivers/voiceover.wav.hint"), "utf8"), "about drivers");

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
  assert.match(video, /2026-12-15_drivers v1\n0:01, draft quality\n🤖 Claude · claude-opus-5-5 · default effort\n⏱️ Transcribe \d:\d\d · AI build \d:\d\d · Draft render \d:\d\d \(min:sec\)\n\nA film about ok/);
  const version = store.version(id, 1)!;
  assert.match(version.preview_path!, /preview-v1\.mp4$/);
  assert.equal(version.git_commit, git("log", "-1", "--format=%h"));
  assert.equal(git("log", "-1", "--format=%s"), "2026-12-15_drivers v1: first version");
  assert.equal(git("status", "--porcelain"), "");
  assert.match(readFileSync(join(root, "house"), "utf8"), /Read-only/, "not even a script can change the house film");
  assert.match(readFileSync(join(root, "secrets"), "utf8"), /denied/i, "or read the bot's secrets");
  assert.equal(readFileSync(join(root, "private"), "utf8"), "[[], 0]", "or SSH keys, or another process's environment");
  assert.equal(messages(id).length, 1);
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

  writeFileSync(join(root, "mode"), "ok");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_review");
  const { args } = runs().at(-1)!;
  assert.equal(args[args.indexOf("--resume") + 1], "s-limit");
  assert.match(args[1]!, /^You were stopped/);
});

const buttonsOf = (text: RegExp) => calls.findLast((c) => c.method === "sendMessage" && text.test(c.body.text))?.body.reply_markup?.inline_keyboard[0].map((b: any) => b.text) as string[] | undefined;

test("a film that can't be rendered is repaired with Fix, as the same version", async (t) => {
  t.mock.method(console, "error", () => {});
  writeFileSync(join(root, "mode"), "bad-draft");
  const id = add("unrendered");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript");
  await tap(`transcript-ok:${id}`);
  const failure = /unrendered failed while rendering preview:[^]*Cannot read x/;
  await until(() => buttonsOf(failure));
  assert.deepEqual(buttonsOf(failure), ["Retry", "🔧 Fix"]);
  const before = { runs: runs().length, commit: store.version(id, 1)!.git_commit, sent: sent().length };

  // Retry only renders again.
  await tap(`start:${id}`);
  await until(() => sent().slice(before.sent).some((text) => failure.test(text)));
  assert.equal(runs().length, before.runs);

  // A repair that hits a usage limit isn't forgotten, and that failure has nothing to fix.
  writeFileSync(join(root, "mode"), "limit");
  await tap(`fix:${id}`);
  await until(() => buttonsOf(/unrendered failed while building:[^]*Usage limit/));
  assert.deepEqual(buttonsOf(/unrendered failed while building:[^]*Usage limit/), ["Retry"]);
  await tap(`fix:${id}`);
  assert.equal(job(id).status, "failed");

  writeFileSync(join(root, "mode"), "ok");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_review");
  const { args } = runs().at(-1)!;
  assert.ok(args.includes("--resume"));
  assert.match(args[1]!, /^Version 1 of the video[^]*<error>\n750\/2419\nCannot read x\n<\/error>/);
  assert.equal(job(id).current_version, 1);
  const made = store.version(id, 1)!;
  assert.equal(made.summary, "🔧 A film about ok\n\nA film about bad-draft");
  assert.equal(made.feedback_text, null, "an error isn't my feedback");
  assert.notEqual(made.git_commit, before.commit);
  assert.equal(store.fixing(id), null);
  assert.equal(messages(id).length, 1);
});

test("Fix tells the AI what the check found in a version it hasn't finished", async (t) => {
  t.mock.method(console, "error", () => {});
  writeFileSync(join(root, "mode"), "bad-check");
  const id = add("unchecked");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript");
  await tap(`transcript-ok:${id}`);
  await until(() => buttonsOf(/unchecked failed while building:\n\na word is missing/));
  assert.deepEqual(buttonsOf(/unchecked failed while building/), ["Retry", "🔧 Fix"]);
  writeFileSync(join(root, "mode"), "ok");
  await tap(`fix:${id}`);
  await until(() => job(id).status === "awaiting_review");
  assert.match(runs().at(-1)!.args[1]!, /^You were stopped[^]*<error>\na word is missing\n<\/error>/);
  assert.equal(job(id).current_version, 1);
  assert.equal(store.fixing(id), null);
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
  const words = join(media, "2026-12-15_dropped/voiceover.words.json");
  const before = readFileSync(words, "utf8");
  await say("A system called DeepRed jumps in!");
  assert.equal(readFileSync(words, "utf8"), before);
  assert.match(sent().at(-1)!, /^Transcript: 2026-12-15_other\n/, "it's about the one video that's being checked");
  await command("/cancel other");
});

test("a look from the caption gets its own house film, once, and can be changed later", async () => {
  writeFileSync(join(root, "mode"), "ok");
  const build = async (topic: string, look: string | null) => {
    const id = add(topic);
    if (look) store.setLook(id, look);
    await tap(`start:${id}`);
    await until(() => job(id).status === "awaiting_transcript");
    await tap(`transcript-ok:${id}`);
    await until(() => job(id).status === "awaiting_review");
    return { id, prompt: runs().at(-1)!.args[1]!, made: readFileSync(inRepo(`videos/2026-12-15_${topic}/film.py`), "utf8") };
  };
  put(inRepo("videos/_house/voice/take.wav"), "house take");
  const plain = await build("usual", null);
  assert.match(plain.prompt, /--from videos\/_house`[^]*Look idea: /);
  assert.equal(job(plain.id).look, "clay");
  assert.ok(!existsSync(inRepo("videos/_house-blueprint")));

  const blue = await build("blue", "blueprint");
  assert.match(blue.prompt, /The look is blueprint[^]*--from videos\/_house-blueprint`/);
  assert.ok(!blue.prompt.includes("Look idea"));
  assert.match(blue.made, /STYLES = \['blueprint'\]/);
  assert.match(calls.findLast((c) => c.method === "sendVideo")!.body.raw, /draft quality, blueprint look/);
  assert.equal(readFileSync(inRepo("videos/_house-blueprint/voice/take.wav"), "utf8"), "house take");
  const made = () => git("log", "--format=%s", "--", "videos/_house-blueprint").split("\n");
  assert.deepEqual(made(), ["House film for the blueprint look, made from videos/_house"]);
  assert.match(readFileSync(inRepo("videos/_house/film.py"), "utf8"), /clay/);

  await build("blue2", "blueprint");
  assert.equal(made().length, 1, "the house film is only made once");
  assert.deepEqual(readdirSync(inRepo("videos")).filter((name) => name.includes("house")).sort(), ["_house", "_house-blueprint"]);

  await reply(messages(plain.id)[0]!, "look: voxel");
  assert.match(sent().findLast((text) => text.startsWith("Got it"))!, /In the voxel look\./);
  await until(() => job(plain.id).status === "awaiting_review" && job(plain.id).current_version === 2);
  assert.match(runs().at(-1)!.args[1]!, /set `STYLES = \['voxel'\]`[^]*`videos\/_house-voxel`/);
  assert.ok(existsSync(inRepo("videos/_house-voxel/film.py")));
  assert.equal(git("status", "--porcelain"), "");
});

test("a reply to a preview makes the next version in the same session", async () => {
  const id = await finished("edited");
  const [first] = messages(id);
  const buttons = calls.findLast((c) => c.method === "sendVideo")!.body.raw as string;
  assert.match(buttons, new RegExp(`"Changes","callback_data":"change:${id}"[^]*"Redo","callback_data":"redo:${id}"`));

  await reply(first!, "add a smooth pan at 0:32");
  assert.ok(sent().includes("Got it. That's for v2 of 2026-12-15_edited.\n\n🤖 Claude · claude-sonnet-5-5 · default effort"));
  await until(() => job(id).status === "awaiting_review" && job(id).current_version === 2);
  const { args } = runs().at(-1)!;
  assert.match(args[1]!, /^Make version 2[^]*<feedback>\nadd a smooth pan at 0:32\n<\/feedback>\n\nChange that/);
  assert.equal(args[args.indexOf("--resume") + 1], "s-ok");
  assert.equal(args[args.indexOf("--model") + 1], "claude-sonnet-5-5");
  const version = store.version(id, 2)!;
  assert.deepEqual([version.kind, version.feedback_text], ["change", "add a smooth pan at 0:32"]);
  assert.match(version.preview_path!, /preview-v2\.mp4$/);
  assert.ok(existsSync(store.version(id, 1)!.preview_path!), "the earlier preview is kept");
  assert.equal(git("log", "-1", "--format=%s"), "2026-12-15_edited v2: changes");
  assert.equal(messages(id).length, 2);

  // The button does the same with the next message, and only that one.
  await tap(`change:${id}`);
  await tap("never-mind");
  await say("hello");
  assert.match(sent().at(-1)!, /^Send me a voiceover/);
  await tap(`change:${id}`);
  await say("slower ending");
  await until(() => job(id).status === "awaiting_review" && job(id).current_version === 3);
  assert.equal(store.version(id, 3)!.feedback_text, "slower ending");
  assert.equal(job(id).expects, null);
});

test("Redo starts a new session and a clean folder, and keeps the recording and notes", async () => {
  const id = await finished("redone");
  const film = inRepo("videos/2026-12-15_redone");
  put(join(film, "old.hpp"), "old");
  put(join(film, "film.py"), "SIZE = (1080, 1920)\nSTYLES = ['clay']\n# old\n");
  await tap(`redo:${id}`);
  await say("too busy");
  await until(() => job(id).status === "awaiting_review" && job(id).current_version === 2);
  const { args } = runs().at(-1)!;
  assert.ok(!args.includes("--resume"));
  assert.equal(args[args.indexOf("--model") + 1], "claude-opus-5-5");
  assert.match(args[1]!, /<feedback>\ntoo busy\n[^]*A system called deep red jumps in/);
  assert.ok(!existsSync(join(film, "old.hpp")));
  assert.ok(!readFileSync(join(film, "film.py"), "utf8").includes("# old"));
  assert.ok(existsSync(join(film, "voice/take.words.json")));
  assert.ok(existsSync(store.version(id, 1)!.preview_path!));
  assert.match(readFileSync(join(film, "notes.md"), "utf8"), /ok\nok\n$/, "the first version's notes are still there");
  assert.ok(!existsSync(`${film}.new`));
  assert.equal(git("status", "--porcelain"), "");

  await tap(`redo:${id}`);
  await tap(`redo-now:${id}`);
  await tap(`redo-now:${id}`);
  await until(() => job(id).status === "awaiting_review" && job(id).current_version === 3);
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(job(id).current_version, 3, "a double tap makes one version");
});

test("a cancelled change is undone before the next one", async () => {
  const id = await finished("changed-mind");
  const half = inRepo("videos/2026-12-15_changed-mind/half.txt");
  writeFileSync(join(root, "mode"), "hang");
  await reply(messages(id)[0]!, "make it night");
  await until(() => existsSync(join(root, "hanging")));
  await reply(messages(id)[0]!, "and rain");
  assert.match(sent().at(-1)!, /is being worked on, so I haven't passed this on/);
  await command("/cancel");
  assert.equal(job(id).status, "cancelled");
  assert.ok(existsSync(half));

  writeFileSync(join(root, "mode"), "ok");
  await reply(messages(id)[0]!, "make it dawn");
  await until(() => job(id).status === "awaiting_review" && job(id).current_version === 2);
  assert.ok(!existsSync(half));
  assert.match(runs().at(-1)!.args[1]!, /make it dawn[^]*cancelled it\. That work has been undone/);
  assert.ok(!runs().at(-1)!.args[1]!.includes("make it night"));
  assert.match(git("log", "--format=%s", "--", "videos/2026-12-15_changed-mind/half.txt"), /back to the last finished version\n.*unfinished work/);
});

test("feedback sent while a change waits in the queue is added to it", async () => {
  const [a, b] = [await finished("first-in-line"), await finished("second-in-line")];
  rmSync(join(root, "hanging"), { force: true });
  writeFileSync(join(root, "mode"), "hang");
  await reply(messages(a)[0]!, "x");
  await until(() => existsSync(join(root, "hanging")));
  await reply(messages(b)[0]!, "bigger car");
  await reply(messages(b)[0]!, "red car");
  writeFileSync(join(root, "mode"), "ok");
  await command("/cancel first-in-line");
  await until(() => job(b).status === "awaiting_review" && job(b).current_version === 2);
  assert.equal(store.version(b, 2)!.feedback_text, "bigger car\n\nred car");
});

test("/go sends a finished preview again", async () => {
  const id = await finished("again");
  await command("/go again");
  assert.equal(messages(id).length, 2);
  assert.equal(job(id).status, "awaiting_review");
});

test("/script writes a script, and a reply changes it", async () => {
  writeFileSync(join(root, "mode"), "ok");
  await command("/script");
  assert.match(sent().at(-1)!, /^What should it be about/);
  await command("/script how tips work");
  await until(() => store.withStatus("script_ready").length === 1);
  const { id, slug } = store.withStatus("script_ready")[0]!;
  assert.match(slug, /^tips-work$/);
  await until(() => messages(id).length === 3);
  const [words, facts, about] = sent().slice(-3);
  assert.equal(words, "How?\n\nHow does it work?\n\nok.");
  assert.equal(facts, "Fact check\n\n- hook: yes. Read: https://example.com");
  assert.match(about!, /^tips-work v1\n5 words/);
  const path = `videos/_scripts/${slug}.md`;
  assert.equal(git("log", "-1", "--format=%s", "--", path), `${slug} v1: first version`);

  writeFileSync(join(root, "mode"), "shorter");
  await reply(messages(id)[0]!, "make it shorter");
  await until(() => job(id).current_version === 2 && messages(id).length === 6);
  assert.match(runs().at(-1)!.args[1]!, /<feedback>\nmake it shorter/);
  assert.match(readFileSync(inRepo(path), "utf8"), /shorter/);
  assert.ok(calls.some((c) => c.body.text === `${slug} v2\n\n⏳ Writing the script`));

  // Cancelled and started again, it comes back as it was.
  await command(`/cancel ${slug}`);
  await command(`/go ${slug}`);
  await until(() => job(id).status === "script_ready" && messages(id).length === 9);
});

test("Approve renders the final, waits for the NAS, archives it and only then deletes the local files", async (t) => {
  t.mock.method(console, "error", () => {});
  const id = await finished("approved");
  await reply(messages(id)[0]!, "blue");
  await until(() => job(id).status === "awaiting_review" && job(id).current_version === 2);
  const film = inRepo("videos/2026-12-15_approved");
  const take = job(id).voiceover_path;
  put(join(film, "voice/pay.wav"), "retake");
  const answer = () => calls.findLast((c) => c.method === "answerCallbackQuery")!.body.text as string;

  await tap(`approve:${id}:1`);
  assert.match(answer(), /newer version: v2/);
  assert.equal(job(id).status, "awaiting_review");

  // The share isn't there: nothing may be deleted, and other jobs carry on.
  await tap(`approve:${id}:2`);
  await until(() => job(id).status === "waiting_for_nas");
  await until(() => sent().some((text) => /can't save it to the NAS[^]*Nothing has been deleted/.test(text)));
  assert.ok(existsSync(take) && existsSync(join(film, "out/final.mp4")) && existsSync(join(film, "voice/take.wav")));
  // The video and its text have already arrived, in this order.
  const since = calls.slice(calls.findLastIndex((c) => c.method === "sendPhoto"));
  const [photo, document, post] = since.filter((c) => c.method.startsWith("send"));
  assert.deepEqual([photo!.method, document!.method], ["sendPhoto", "sendDocument"]);
  assert.match(document!.body.raw, /filename="?2026-12-15_approved\.mp4[^]*ftyp|ftyp[^]*2026-12-15_approved\.mp4/);
  assert.match(document!.body.raw, /disable_content_type_detection/);
  assert.equal(post!.body.text, "Title\n\nWatch this.\n\n#a");
  assert.deepEqual(post!.body.entities.map((e: any) => post!.body.text.substr(e.offset, e.length)), ["Title", "Watch this.\n\n#a"]);
  const aiRuns = runs().length;
  const told = () => sent().filter((text) => text.includes("can't save it to the NAS")).length;

  runner.retryNas();
  await until(() => job(id).status === "waiting_for_nas");
  assert.equal(told(), 1, "it says so once, not on every try");

  const sound = readFileSync(take);
  const final = readFileSync(join(film, "out/final.mp4"));
  mkdirSync(nas);
  // It's mounted, but it isn't an SMB share.
  nasTypes[0] = "cifs";
  runner.retryNas();
  await until(() => job(id).status === "waiting_for_nas" && /not the NAS: it is on a tmpfs/.test(job(id).error!));
  assert.deepEqual(readdirSync(nas), []);
  assert.ok(existsSync(take) && existsSync(join(film, "voice/take.wav")));
  nasTypes[0] = "tmpfs";
  runner.retryNas();
  await until(() => job(id).status === "archived");
  assert.equal(job(id).status, "archived");
  assert.equal(calls.filter((c) => c.method === "sendDocument").length, 1, "trying the NAS again doesn't send the video again");
  assert.equal(runs().length, aiRuns + 1, "trying again only adds the look for lessons");
  const closing = sent().slice(-2);
  assert.match(closing[0]!, /^📦[^]*⏱️ Timing \(min:sec\)\n[^]*Final render: 0:\d\d[^]*Archive: 0:\d\d \(\d+ runs, \d+ failed\)\nTotal: \d+:\d\d$/);
  const timings = readFileSync(inRepo("logs/timings.csv"), "utf8").trim().split("\n");
  assert.equal(timings[0], "slug,version,step,start,end,duration_s,result,builder,model,effort");
  assert.match(timings.at(-1)!, /^2026-12-15_approved,2,archive,\d{4}-\d\d-\d\d \d\d:\d\d:\d\d,\d{4}-\d\d-\d\d \d\d:\d\d:\d\d,\d+\.\d,done,claude,claude-sonnet-5-5,default$/);
  assert.ok(timings.some((line) => line.startsWith("2026-12-15_approved,2,final_render,") && line.endsWith(",done,claude,claude-sonnet-5-5,default")));
  assert.match(closing[1]!, /^No new lessons/);
  const folder = join(nas, "2026-12/2026-12-15_approved");
  assert.equal(job(id).nas_path, folder);
  assert.deepEqual(readdirSync(folder).sort(), ["check.jpg", "final.mp4", "post.md", "thumbnail.jpg", "voice", "voiceover.wav", "words.json"]);
  assert.deepEqual(readFileSync(join(folder, "voiceover.wav")), sound);
  assert.deepEqual(readFileSync(join(folder, "final.mp4")), final);
  assert.equal(readFileSync(join(folder, "voice/pay.wav"), "utf8"), "retake");
  for (const gone of ["voice", "out", "review"]) assert.ok(!existsSync(join(film, gone)), gone);
  assert.ok(!existsSync(join(media, "2026-12-15_approved")));
  assert.ok(existsSync(join(film, "film.py")) && existsSync(inRepo("videos/_house/film.py")));
  assert.ok(existsSync(join(media, "2026-12-15_edited")), "other recordings are left alone");
  assert.equal(git("log", "-1", "--format=%s"), "2026-12-15_approved: v2 approved");
  assert.equal(git("status", "--porcelain", "--", film, "videos/index.md"), "");
  assert.match(readFileSync(inRepo("videos/index.md"), "utf8"), /^- 2026-12-15 · 2026-12-15_approved · clay$/m);

  await reply(messages(id)[0]!, "one more thing");
  assert.match(sent().at(-1)!, /already archived/);
  await tap(`approve:${id}:2`);
  assert.equal(answer(), "It's already approved");
});

test("a plain folder where the share should be gets nothing, and nothing is deleted", async (t) => {
  t.mock.method(console, "error", () => {});
  const plain = join(root, "mnt");
  mkdirSync(plain);
  const id = await finished("plain");
  const film = inRepo("videos/2026-12-15_plain");
  for (const stage of ["copy", "clean"] as const) {
    // Even if an earlier run had already got as far as deleting.
    if (stage === "clean") for (const f of ["final.mp4", "voiceover.wav", "words.json"]) put(join(plain, "2026-12/2026-12-15_plain", f), "x");
    put(join(film, "out/final.mp4"), "final");
    for (const f of ["out/thumbnail.jpg", "out/check.jpg", "post.md"]) put(join(film, f), "x");
    const archiving = createSteps(store, new ClaudeEngine(repo), repo, plain).find((step) => step.status === "archiving")!;
    const run = archiving.run({ ...job(id), approved: stage }, new AbortController().signal, {} as any);
    await assert.rejects(run, (error: Error) => error instanceof NasError && /is not the NAS/.test(error.message));
    if (stage === "copy") assert.deepEqual(readdirSync(plain), []);
    assert.ok(existsSync(job(id).voiceover_path) && existsSync(join(film, "voice/take.wav")) && existsSync(join(film, "out/final.mp4")));
  }
});

test("a final that fails its checks can be fixed with a change, and then approved", async (t) => {
  t.mock.method(console, "error", () => {});
  const id = await finished("shaky");
  const broken = inRepo("videos/2026-12-15_shaky/broken");
  put(broken, "");
  git("add", broken);
  git("commit", "-qm", "broken");
  // The approved version is the one that's broken.
  await reply(messages(id)[0]!, "x");
  await until(() => job(id).status === "awaiting_review" && job(id).current_version === 2);
  await tap(`approve:${id}:2`);
  await until(() => job(id).status === "failed");
  assert.match(job(id).error!, /no visible cut/);
  assert.ok(existsSync(job(id).voiceover_path));
  rmSync(broken);
  await reply(messages(id)[0]!, "clearer cut");
  await until(() => job(id).status === "awaiting_review" && job(id).current_version === 3);
  assert.equal(job(id).approved, null);
  await tap(`approve:${id}:3`);
  await until(() => job(id).status === "archived");
});

test("a final that's repaired with Fix has to be approved again", async (t) => {
  t.mock.method(console, "error", () => {});
  const id = await finished("mended");
  const broken = inRepo("videos/2026-12-15_mended/broken");
  put(broken, "");
  git("add", broken);
  git("commit", "-qm", "broken");
  store.setFixed(id, 1, git("rev-parse", "HEAD"), "x"); // the approved version is the one that's broken
  await tap(`approve:${id}:1`);
  await until(() => buttonsOf(/mended failed while rendering the final/));
  assert.deepEqual(buttonsOf(/mended failed while rendering the final/), ["Retry", "🔧 Fix"]);
  rmSync(broken);
  await tap(`fix:${id}`);
  await until(() => job(id).status === "awaiting_review");
  assert.equal(job(id).approved, null);
  assert.equal(job(id).current_version, 1);
  assert.equal(messages(id).length, 2, "a new preview");
  await tap(`approve:${id}:1`);
  await until(() => job(id).status === "archived");
});

test("approving after cancelling a change keeps the version that was approved", async () => {
  const id = await finished("kept");
  rmSync(join(root, "hanging"), { force: true });
  writeFileSync(join(root, "mode"), "hang");
  await reply(messages(id)[0]!, "make it night");
  await until(() => existsSync(join(root, "hanging")));
  await command("/cancel");
  writeFileSync(join(root, "mode"), "ok");
  await tap(`approve:${id}:1`);
  await until(() => job(id).status === "archived");
  assert.ok(!existsSync(inRepo("videos/2026-12-15_kept/half.txt")));
  assert.equal(job(id).request, null);
});

test("script names are short, with or without the AI", async () => {
  const topic = "how a restaurant predicts how much food to prep";
  const answering = (reply: () => string) => ({ name: "x", run: async () => reply() });
  assert.equal(await shortName(answering(() => "`restaurant-food-prep`\n"), topic), "restaurant-food-prep");
  for (const bad of [() => "Sure! Here's a name: food", () => { throw new Error("limit"); }]) {
    assert.equal(await shortName(answering(bad), topic), "restaurant-predicts-food");
  }
  assert.equal(await shortName(answering(() => "../x"), "how?"), "script");
});

test("lessons become rules only when Remember is tapped", async (t) => {
  t.mock.method(console, "error", () => {});
  const preferences = () => readFileSync(inRepo("memory/preferences.md"), "utf8");
  const before = preferences();
  const id = await finished("taught");
  await reply(messages(id)[0]!, "slower ending please");
  await until(() => job(id).status === "awaiting_review" && job(id).current_version === 2);

  // The AI breaking here doesn't make a finished video look failed.
  writeFileSync(join(root, "mode"), "ok");
  await tap(`approve:${id}:2`);
  await until(() => job(id).status === "rendering_final");
  writeFileSync(join(root, "mode"), "no-lessons");
  await until(() => job(id).status === "archived");
  const trouble = calls.findLast((c) => c.body.text?.startsWith("I couldn't look for lessons"))!.body;
  assert.match(trouble.text, /The video itself is finished[^]*it broke/);

  writeFileSync(join(root, "mode"), "ok");
  const rule = (section: string, rule: string) => ({ section, rule, why: "slower ending please" });
  writeFileSync(join(root, "lessons"), "Here:\n" + JSON.stringify({ lessons: [rule("visual style", "Hold the last shot\n## for a second."), rule("Pacing", "Cut faster."), rule("Pacing", "cut faster"), rule("", "x")] }));
  await tap(trouble.reply_markup.inline_keyboard[0][0].callback_data);
  await until(() => sent().filter((text) => text.startsWith("💡")).length === 2 && job(id).status === "archived");
  const { args } = runs().at(-1)!;
  assert.match(args[1]!, /<feedback_on_this_video>\n- v2, asked for a change: slower ending please\n<\/feedback/);
  assert.match(args[1]!, /2026-12-15_edited, asked for a change: slower ending/);
  assert.equal(args[args.indexOf("--tools") + 1], "", "it can't change anything itself");
  assert.equal(preferences(), before, "a suggestion isn't a rule yet");

  const [first, second] = store.lessons().slice(-2);
  await tap(`remember:${first!.id}`);
  await tap(`remember:${first!.id}`);
  await tap(`skip:${second!.id}`);
  await tap(`remember:${second!.id}`);
  assert.equal(preferences(), "# Preferences\n\n## Format\n- Vertical.\n\n## Visual style\n- Clay.\n  Soft.\n- Hold the last shot ## for a second.\n");
  assert.equal(git("log", "-1", "--format=%s", "--", "memory/preferences.md"), "Preferences: Hold the last shot ## for a second.");

  // Neither a confirmed nor a skipped rule is suggested again, even if the AI tries.
  const asked = sent().filter((text) => text.startsWith("💡")).length;
  await command("/lessons taught");
  await until(() => sent().at(-1)!.startsWith("No new lessons") && job(id).status === "archived");
  assert.equal(sent().filter((text) => text.startsWith("💡")).length, asked);
  assert.match(runs().at(-1)!.args[1]!, /turned_down>\n- Cut faster\./);

  await reply(messages(id)[0]!, "another change");
  assert.match(sent().at(-1)!, /already archived/);
});

test("a video approved without any feedback doesn't cost an AI run for lessons", async () => {
  const id = await finished("first-try");
  await tap(`approve:${id}:1`);
  await until(() => job(id).status === "archived");
  assert.ok(!runs().at(-1)!.args[1]!.includes("rules about my taste"));
});

test("headless runs are limited to the film's files and tools", () => {
  const args = claudeArgs("/repo", { prompt: "p", model: "m", sessionId: null, access: "film" });
  assert.equal(args[args.indexOf("--permission-mode") + 1], "dontAsk");
  const allowed = args.slice(args.indexOf("--allowedTools") + 1, args.indexOf("--disallowedTools"));
  assert.ok(allowed.includes("Edit(//repo/videos/**)"));
  assert.ok(args.slice(args.indexOf("--disallowedTools")).includes("Edit(//repo/videos/_house*/**)"));
  assert.ok(allowed.includes("Bash(git -C /repo status *)") && args.includes("Bash(*.env)"));
  assert.ok(!allowed.some((rule) => /^(Bash|Edit|Write)$|sudo|push|git \*/.test(rule)));
  assert.ok(!args.includes("--effort"));
  const hard = claudeArgs("/repo", { prompt: "p", model: "m", effort: "high", sessionId: null, access: "film" });
  assert.equal(hard[hard.indexOf("--effort") + 1], "high");
  const script = claudeArgs("/repo", { prompt: "p", model: "m", sessionId: "s", access: "script" });
  assert.ok(!script[script.indexOf("--tools") + 1]!.includes("Bash"), "a run that opens web pages can't run commands");
  assert.deepEqual(script.filter((arg) => arg.startsWith("Edit(")), ["Edit(//repo/videos/_scripts/**)", "Edit(//repo/videos/_house*/**)"]);
  assert.ok(script.includes("--allow-account-switch"));
  assert.equal(claudeEnv().CLAUDE_CODE_DISABLE_AUTO_MEMORY, "1");
});

// Stands in for clean.py: cuts "called", offers "deep", and shortens one pause.
const CLEANER = `import json, pathlib, sys
mode, take = sys.argv[1], pathlib.Path(sys.argv[3] if sys.argv[1] == 'find' else sys.argv[2]); out = take.parent / 'clean'; out.mkdir(exist_ok=True)
if take.read_bytes().startswith(b'broken'): sys.exit('clean: no speech was recognized')
if mode == 'stutters':
    (out / 'heard').write_text((out / 'take.wav').read_text())
    w = lambda word, start, end: dict(word=word, start=start, end=end)
    print(json.dumps([] if (out / 'fluent').exists() else [
        dict(kind='restart', start=3.0, end=3.1, cut=True, words=[w('i-', 3.0, 3.1)], next=w('in', 3.1, 3.4)),
        dict(kind='stutter', start=2.1, end=2.2, cut=False, words=[], next=None)])); sys.exit()
if mode == 'takes':
    (out / 'asked').write_text(json.dumps(sys.argv[3:]))
    word = lambda w, a, b: dict(word=w, start=a, end=b)
    say = lambda *w: dict(start=w[0]['start'], end=w[-1]['end'], text=' '.join(x['word'] for x in w), words=list(w))
    print(json.dumps([say(word('jumps', 2.42, 2.49)), say(word('jumps', 2.6, 2.9))] if sys.argv[3] == 'jumps' else [say(word('red', 2.0, 2.4))] if sys.argv[3] == 'red' else [])); sys.exit()
if mode == 'find':
    words = [dict(word=w, start=i / 2, end=i / 2 + .4) for i, w in enumerate('A system called deep red jumps in.'.split())]
    words[2]['cut'] = 1; words[3]['cut'] = 2
    plan = dict(length=3.5, shorten_pauses=True, words=words, pauses=[dict(at=1.95, seconds=.85)], cuts=[
        dict(id=1, kind='repeat', start=1.0, end=1.4, text='called', cut=True), dict(id=2, kind='repeat', start=1.5, end=1.9, text='deep', cut=False)])
else: plan = json.loads((out / 'plan.json').read_text())
on = [c['id'] for c in plan['cuts'] if c['cut']]
plan['kept'] = ([[0, 1.0]] if 1 in on else [[0, 1.45]]) + ([[1.45, 1.5], [1.95, 3.5]] if 2 in on else [[1.45, 3.5]])
(out / 'plan.json').write_text(json.dumps(plan)); (out / 'take.wav').write_text('cleaned ' + str(on))
`;

test("a cleaned-up recording: every cut is shown, can be undone, and the original stays as it was", async (t) => {
  t.mock.method(console, "error", () => {}); // the stand-in recordings aren't sound, so there's nothing to listen to
  writeFileSync(join(root, "mode"), "ok");
  const cleaner = inRepo("bot/python/clean.py");
  put(cleaner, CLEANER);
  t.after(() => rmSync(cleaner));
  const id = add("cleaned");
  const original = readFileSync(job(id).voiceover_path);
  const words = (path: string) => (JSON.parse(readFileSync(path, "utf8")) as { word: string; start: number }[]).map((w) => `${w.word} ${w.start}`);
  const clean = join(media, "2026-12-15_cleaned/clean");
  const last = (n: number) => calls.filter((c) => c.method === "sendMessage").at(-n)!.body;
  // After the cuts comes the question, so the list is one up and the transcript two.
  const list = () => last(2), marked = () => last(3);
  const buttons = (body: any) => body.reply_markup.inline_keyboard.flat().map((b: any) => b.text) as string[];
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript" && /became/.test(sent().at(-2)!));

  assert.equal(last(1).text, "Hey, I've cut 1 part and 1 long pause out of 2026-12-15_cleaned for you (0:04 → 0:03). They're marked above.\n\nDo you want to proceed with this or not?");
  assert.deepEqual(buttons(last(1)), ["✅ Yes, proceed", "❌ No, use my original", "🎙 Upload new audio"]);
  assert.equal(marked().text, "Transcript: 2026-12-15_cleaned\n\nA system called [1] deep [2] ⏸ red jumps in.");
  assert.deepEqual(marked().entities.map((e: any) => [e.type, marked().text.substr(e.offset, e.length)]), [["strikethrough", "called"]]);
  assert.match(list().text, /0:04 became 0:03[^]*struck through above:\n1\. "called" at 0:01 \(said twice\)[^]*Not cut, unless you tap it:\n2\. "deep" at 0:02[^]*1 pause over half a second is shortened, 0\.5 s/);
  assert.deepEqual(buttons(list()), ["Keep 1", "Cut 2", "Keep the pauses", "Find stutters", "Find a repeat", "Use the cleaned-up one", "Edit the words", "Use my original"]);
  assert.deepEqual(words(join(clean, "take.words.json")), ["A 0", "system 0.5", "deep 1.05", "red 1.55", "jumps 2.05", "in. 2.55"]);

  // Fixing a word leaves the cut words alone.
  await tap(`transcript-edit:${id}`);
  assert.equal(last(1).text, "A system deep red jumps in.");
  await say("A system Deep red jumps in.");
  assert.match(marked().text, /A system called \[1\] Deep \[2\]/);

  // Swap both cuts.
  await tap(`cut:${id}:1`);
  await tap(`cut:${id}:2`);
  const edited = calls.findLast((c) => c.method === "editMessageText")!.body;
  assert.match(edited.text, /You changed the cuts[^]*struck through above:\n2\. "deep"[^]*Not cut, unless you tap it:\n1\. "called"/);
  assert.ok(buttons(edited).includes("Hear it again") && buttons(edited).includes("Cut 1"));
  await tap(`hear:${id}`);
  assert.match(marked().text, /A system called \[1\] Deep \[2\]/);
  assert.equal(marked().text.substr(marked().entities[0].offset, 4), "Deep");
  assert.equal(readFileSync(join(clean, "take.wav"), "utf8"), "cleaned [2]");
  assert.deepEqual(words(join(clean, "take.words.json")).slice(2, 4), ["called 1", "red 1.55"]);

  // A repeat that was missed: every take but the last is cut, and the list is sent again, in order of time.
  const asked = () => JSON.parse(readFileSync(join(clean, "asked"), "utf8"));
  const before = readFileSync(join(clean, "plan.json"), "utf8");
  await tap(`repeat:${id}`);
  await say("red 0:02");
  await until(() => /only hear "red" once around 0:02, at 0:02\. Nothing has changed/.test(sent().at(-1)!));
  assert.deepEqual(asked(), ["red", "2"]);
  assert.equal(job(id).expects, null, "the next message isn't taken for another phrase");
  await tap(`repeat:${id}`);
  await say("jumps");
  await until(() => /You changed the cuts/.test(sent().at(-2)!));
  assert.match(sent().at(-1)!, /proceed with this or not\?\n\nYou changed the cuts, so I'll make the recording again first\.$/);
  assert.deepEqual(asked(), ["jumps"]);
  assert.match(sent().at(-4)!, /Found "jumps" 2 times\. The last one stays, at 0:02\.6\. New in the list:\n3\. "jumps" at 0:02\.4$/);
  assert.match(marked().text, /A system called \[1\] Deep \[2\] (⏸ )?red jumps \[3\] jumps in\./);
  assert.ok(buttons(list()).includes("Keep 3"));
  // Cutting by hand. It goes between the others, and the numbers follow.
  await say("cut 0:00–0:00.45");
  assert.match(list().text, /struck through above:\n1\. "A" at 0:00–0:00\.5 \(your own cut\)\n3\. "deep"[^]*4\. "jumps"[^]*unless you tap it:\n2\. "called"/);
  await say("cut 0:00.1-0:00.3");
  assert.match(last(1).text, /is cut already/);
  for (const [text, answer] of [["cut 0:02-0:01", /later than the first/], ["cut 5 to 6", /can't read those times/], ["cut 1:00-1:10", /only 0:04 long/]] as const) {
    await say(text);
    assert.match(last(1).text, answer);
  }
  // Listening again for stutters: it hears the newest cuts, cuts what's sure and offers the rest.
  writeFileSync(join(clean, "plan.json"), before);
  const uncut = JSON.parse(before);
  uncut.cuts.forEach((c: any) => (c.cut = c.id === 1));
  writeFileSync(join(clean, "plan.json"), JSON.stringify({ ...uncut, stale: true }));
  await tap(`stutters:${id}`);
  await until(() => /You changed the cuts/.test(sent().at(-2)!));
  assert.equal(readFileSync(join(clean, "heard"), "utf8"), "cleaned [1]", "the take is made again first");
  assert.match(sent().at(-4)!, /Found 2 more[^]*Cut:\n4\. "i-" at 0:03\n\nMaybe a stutter, so not cut unless you tap it:\n3\. a sound at 0:02\.1$/);
  assert.match(marked().text, /jumps[^]*i- \[4\] in\./);
  assert.ok(buttons(list()).includes("Cut 3") && buttons(list()).includes("Keep 4"));
  // A second time there's nothing new, and nothing changes.
  const after = readFileSync(join(clean, "plan.json"), "utf8");
  writeFileSync(join(clean, "fluent"), "");
  await tap(`hear:${id}`);
  const rendered = readFileSync(join(clean, "plan.json"), "utf8");
  await tap(`stutters:${id}`);
  await until(() => /don't hear any more stutters/.test(sent().at(-1)!));
  assert.equal(readFileSync(join(clean, "plan.json"), "utf8"), rendered);
  assert.deepEqual(JSON.parse(after).cuts, JSON.parse(rendered).cuts);

  await say("make it blue");
  assert.match(last(1).text, /isn't built yet[^]*Find stutters[^]*Find a repeat[^]*Edit the words/);
  assert.equal(job(id).request, null);
  writeFileSync(join(clean, "plan.json"), before);

  // There and back to the original.
  await tap(`take:original:${id}`);
  assert.match(last(1).text, /your original, with nothing cut: .*\n\nA system called Deep red jumps in\.$/);
  assert.deepEqual(words(join(clean, "../voiceover.words.json")).slice(2, 5), ["called 1", "Deep 1.5", "red 2"]);
  assert.equal(job(id).take_path, null);
  await tap(`take:clean:${id}`);

  // A change that wasn't listened to is still made.
  await tap(`cut:${id}:1`);
  await tap(`transcript-ok:${id}`);
  assert.equal(readFileSync(join(clean, "take.wav"), "utf8"), "cleaned [1, 2]");
  assert.match(last(1).text, /Should every recording be cleaned up/);
  await until(() => job(id).status === "awaiting_review");
  const prompt = runs().at(-1)!.args[1]!;
  assert.match(prompt, /A system red jumps in\.\n<\/transcript>\n\nThis recording was already cleaned up/);
  assert.equal(readFileSync(inRepo("videos/2026-12-15_cleaned/voice/take.wav"), "utf8"), "cleaned [1, 2]");
  assert.deepEqual(readFileSync(job(id).voiceover_path), original);
  await tap(`cut:${id}:1`);
  assert.equal(calls.findLast((c) => c.method === "answerCallbackQuery")!.body.text, "Already confirmed");

  // The NAS gets the original, the version that was used, and what was cut.
  mkdirSync(nas, { recursive: true });
  await tap(`approve:${id}:1`);
  await until(() => job(id).status === "archived");
  const folder = job(id).nas_path!;
  assert.deepEqual(readFileSync(join(folder, "voiceover.wav")), original);
  assert.equal(readFileSync(join(folder, "voice/take.wav"), "utf8"), "cleaned [1, 2]");
  assert.equal(JSON.parse(readFileSync(join(folder, "voice/cuts.json"), "utf8")).cuts.length, 2);

  // Once it's the default, it stops asking. A recording it can't handle is used as it is.
  await tap("cleanup:on");
  const next = add("next");
  await tap(`start:${next}`);
  await until(() => job(next).status === "awaiting_transcript" && /became/.test(sent().at(-2)!));
  assert.ok(buttons(list()).includes("Looks right"));
  await tap(`cancel:${next}`);
  const broken = add("broken");
  writeFileSync(job(broken).voiceover_path, "broken");
  await tap(`start:${broken}`);
  await until(() => job(broken).status === "awaiting_transcript" && /^Transcript: 2026-12-15_broken/.test(sent().at(-1)!));
  assert.match(last(2).text, /couldn't clean up 2026-12-15_broken[^]*no speech was recognized/);
  assert.equal(job(broken).take_path, null);
});

test("while the cuts are checked, a new recording replaces the old one and is cleaned up again", async (t) => {
  t.mock.method(console, "error", () => {}); // the stand-in recordings aren't sound, so there's nothing to listen to
  writeFileSync(join(root, "mode"), "ok");
  const cleaner = inRepo("bot/python/clean.py");
  put(cleaner, CLEANER);
  t.after(() => rmSync(cleaner));
  const asked = () => sent().filter((text) => /Do you want to proceed with this or not\?/.test(text)).length;
  const id = add("retake");
  const dir = join(media, "2026-12-15_retake");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript" && /proceed with this or not/.test(sent().at(-1)!));
  const first = asked();

  // Never mind: nothing changes, and the next file is a video of its own again.
  await tap(`newtake:${id}`);
  assert.equal(job(id).expects, "take-raw", "a new recording is used as it is, unless the owner asks otherwise");
  assert.match(sent().at(-1)!, /^OK\. Send me the new recording for 2026-12-15_retake as a file[^]*use it exactly as you send it/);
  await tap(`newtake-no:${id}`);
  assert.equal(job(id).expects, null);

  // A file that isn't sound leaves everything as it was, and it still waits for one.
  await tap(`newtake:${id}`);
  await tap(`newtake-raw:${id}:off`);
  assert.equal(job(id).expects, "take");
  const audio = (name: string) => bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from, audio: { file_id: "n", file_unique_id: "n", duration: 2, file_name: name } } } as any);
  incoming = join(root, "upload/noise.wav");
  put(incoming, "not sound");
  await audio("noise.wav");
  assert.match(sent().at(-1)!, /couldn't read any audio in that file, so 2026-12-15_retake keeps its recording/);
  assert.deepEqual([job(id).status, job(id).expects, existsSync(join(dir, "voiceover.wav"))], ["awaiting_transcript", "take", true]);

  // The new one: the old recording, its words and its cuts go, the old buttons too, and it's cleaned up again.
  incoming = join(root, "upload/new take.flac");
  mkdirSync(dirname(incoming), { recursive: true });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "sine=d=2", "-ac", "1", incoming]);
  const since = calls.length;
  await audio("new take.flac");
  assert.ok(sent().some((text) => /^🎙 Got the new recording for 2026-12-15_retake \(0:02\)\. I'm cleaning it up now/.test(text)));
  await until(() => job(id).status === "awaiting_transcript" && asked() === first + 1);
  assert.equal(job(id).voiceover_path, join(dir, "voiceover.flac"));
  assert.deepEqual([existsSync(join(dir, "voiceover.wav")), existsSync(join(dir, "voiceover.words.json")), existsSync(join(dir, "incoming.flac"))], [false, false, false]);
  assert.equal(job(id).take_path, join(dir, "clean/take.wav"));
  assert.equal(job(id).duration_s, 2);
  assert.ok(calls.slice(since).some((c) => c.method === "editMessageReplyMarkup"), "the old take's buttons are taken away");

  // Once it's confirmed, it's too late to swap it.
  await tap(`transcript-ok:${id}`);
  await tap(`newtake:${id}`);
  assert.equal(job(id).expects, null);
  assert.equal(calls.findLast((c) => c.method === "answerCallbackQuery")!.body.text, "Already confirmed");
  await until(() => job(id).status === "awaiting_review");
});

test("a recording can skip clean-up: with a button before it starts, with #raw, and as the new recording while the words are checked", async (t) => {
  t.mock.method(console, "error", () => {});
  writeFileSync(join(root, "mode"), "ok");
  const cleaner = inRepo("bot/python/clean.py");
  put(cleaner, CLEANER);
  t.after(() => rmSync(cleaner));

  // The button switches it, back and forth, until the video starts.
  const id = add("as-is");
  const before = sent().length;
  await tap(`raw:${id}`);
  assert.equal(job(id).raw, 1);
  await tap(`raw:${id}`);
  assert.equal(job(id).raw, 0);
  await tap(`raw:${id}`);
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript" && /^Transcript: 2026-12-15_as-is/.test(sent().at(-1)!));
  assert.equal(job(id).take_path, null, "nothing is cleaned up");
  assert.ok(!sent().slice(before).some((text) => /couldn't clean up|proceed with this or not/.test(text)));
  await tap(`raw:${id}`);
  assert.equal(calls.findLast((c) => c.method === "answerCallbackQuery")!.body.text, "Already started");

  // The new recording is used as it is too.
  await tap(`newtake:${id}`);
  const dir = join(media, "2026-12-15_as-is");
  incoming = join(root, "upload/fixed.flac");
  mkdirSync(dirname(incoming), { recursive: true });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "sine=d=2", "-ac", "1", incoming]);
  await bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from, audio: { file_id: "f", file_unique_id: "f", duration: 2, file_name: "fixed.flac" } } } as any);
  assert.ok(sent().some((text) => /^🎙 Got the new recording for 2026-12-15_as-is \(0:02\)\. I'm using it as it is/.test(text)));
  await until(() => job(id).status === "awaiting_transcript" && job(id).voiceover_path === join(dir, "voiceover.flac") && /^Transcript: 2026-12-15_as-is/.test(sent().at(-1)!));
  assert.deepEqual([job(id).raw, job(id).take_path, existsSync(join(dir, "clean"))], [1, null, false]);
  await tap(`cancel:${id}`);

  // A cleaned-up video's new recording can still be cleaned up after all: tested above. #raw in a caption sets it from the start.
  incoming = join(root, "upload/tagged.flac");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "sine=d=2", "-ac", "1", incoming]);
  await bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from, caption: "tagged one #raw", audio: { file_id: "t", file_unique_id: "t", duration: 2, file_name: "tagged.flac" } } } as any);
  const tagged = store.withStatus("received").find((one) => one.title === "tagged one");
  assert.ok(tagged, "the tag isn't part of the title");
  assert.equal(tagged.raw, 1);
  assert.match(sent().at(-1)!, /No clean-up/);
});

test("Codex builds a film in its own folder, the bot does the rest, and feedback goes back to it", async (t) => {
  t.mock.method(console, "error", () => {});
  const mode = (name: string) => writeFileSync(join(root, "codex-mode"), name);
  const take = join(media, "2026-12-15_astra", "voiceover.wav");
  put(take, "sound of astra");
  const { id } = store.create({ slug: "2026-12-15_astra", title: "about astra", voiceover_path: take, duration_s: 3, engine: "codex", effort: "low" });
  const claudeRuns = runs().length;
  mode("logout");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript");
  await tap(`transcript-ok:${id}`);
  await until(() => job(id).status === "failed");
  await until(() => /Codex isn't logged in[^]*codex login/.test(sent().at(-1)!));
  mode("limit");
  await tap(`start:${id}`);
  await until(() => job(id).status === "failed" && /hit your usage limit/.test(job(id).error!));
  mode("ok");
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_review");

  const film = inRepo("videos/2026-12-15_astra");
  const [first, , third] = codexRuns();
  assert.equal(first!.cwd, film);
  assert.equal(first!.env.TMPDIR, join(film, "out/tmp"));
  for (const secret of ["BOT_TOKEN", "ANTHROPIC_API_KEY", "CLAUDE_CODE_OAUTH_TOKEN"]) assert.ok(!(secret in first!.env), secret);
  assert.ok(first!.args.includes('model_reasoning_effort="low"') && !first!.args.includes("resume"));
  assert.match(first!.args.at(-1)!, /bot made it from `videos\/_house`[^]*astra-3d-custom/);
  assert.doesNotMatch(first!.args.at(-1)!, /start_film\.py 2026/);
  assert.deepEqual([third!.args[1], third!.args.at(-2)], ["resume", "t-2026-12-15_astra"], "after a limit it carries on");
  assert.equal(readFileSync(join(film, "voice/take.wav"), "utf8"), "sound of astra");
  const caption = calls.findLast((c) => c.method === "sendVideo")!.body.raw as string;
  assert.match(caption, /2026-12-15_astra v1\n0:01, draft quality\n🤖 Astra \(Codex\) · gpt-6\.3-astra · low effort\n⏱️ [^\n]*AI build[^]*\n\nAn Astra film,\nabout ok\./);
  assert.equal(git("status", "--porcelain", "--", film, "memory"), "", "the bot commits for it");
  assert.match(readFileSync(inRepo("memory/feedback-log.md"), "utf8"), /\n\n## 2026-12-15_astra\n- \d{4}-\d\d-\d\d, v1\. Asked for: "about astra"\. Astra \(Codex\) says: An Astra film, about ok\. Waiting for feedback\.\n/);

  // Tags for the other builder do nothing here. The effort counts from now on.
  await reply(messages(id)[0]!, "make it blue #claude #effort-high");
  assert.ok(sent().some((text) => /v2 of 2026-12-15_astra\.\n\n🤖 Astra \(Codex\) · gpt-6\.3-astra · high effort\n❓ This video stays with Astra/.test(text)));
  await until(() => job(id).current_version === 2 && job(id).status === "awaiting_review");
  const change = codexRuns().at(-1)!.args;
  assert.ok(change.includes("resume") && change.includes('model_reasoning_effort="high"'));
  assert.match(change.at(-1)!, /<feedback>\nmake it blue\n<\/feedback>/);
  mode("again");
  await tap(`redo:${id}`);
  await tap(`redo-now:${id}`);
  await until(() => job(id).current_version === 3 && job(id).status === "awaiting_review");
  assert.ok(!codexRuns().at(-1)!.args.includes("resume"), "a redo is a new session");
  assert.match(readFileSync(join(film, "notes.md"), "utf8"), /codex ok\ncodex ok\ncodex again\n/);
  assert.equal(readFileSync(inRepo("memory/feedback-log.md"), "utf8").match(/^- .*v[123]\. Asked for.*Astra/gm)!.length, 3);
  assert.equal(runs().length, claudeRuns, "Claude had nothing to do with it");
  assert.deepEqual(store.versions(id).map(({ builder, model, effort }) => [builder, model, effort].join()), ["codex,gpt-6.3-astra,low", "codex,gpt-6.3-astra,high", "codex,gpt-6.3-astra,high"]);
  assert.ok(readFileSync(inRepo("logs/timings.csv"), "utf8").includes(",done,codex,gpt-6.3-astra,high\n"));
});

test("#compare: one transcript, two videos, each with its own feedback", async () => {
  writeFileSync(join(root, "mode"), "ok");
  writeFileSync(join(root, "codex-mode"), "ok");
  const take = join(media, "2026-12-15_both", "voiceover.wav");
  put(take, "sound of both");
  const { id } = store.create({ slug: "2026-12-15_both", title: "about both", voiceover_path: take, duration_s: 3, engine: "claude", compare: JSON.stringify({ model: null }) });
  await tap(`start:${id}`);
  await until(() => job(id).status === "awaiting_transcript");
  assert.equal(job(id).twin_id, null);
  await tap(`transcript-ok:${id}`);
  await until(() => job(id).status === "awaiting_review" && job(id).twin_id && job(job(id).twin_id!).status === "awaiting_review");
  const twin = job(job(id).twin_id!);
  assert.deepEqual([twin.slug, twin.engine, twin.twin_id, job(id).engine, job(id).compare], ["2026-12-15_both-astra", "codex", id, "claude", null]);
  assert.ok(sent().some((text) => /^⚖️ This is two videos now/.test(text)));
  for (const slug of ["2026-12-15_both", twin.slug]) assert.equal(readFileSync(inRepo(`videos/${slug}/voice/take.wav`), "utf8"), "sound of both");
  const captions = calls.filter((c) => c.method === "sendVideo").slice(-2).map((c) => c.body.raw as string);
  assert.match(captions[0]!, /2026-12-15_both v1\n[^]*🤖 Claude[^]*Compare with 2026-12-15_both-astra/);
  assert.match(captions[1]!, /2026-12-15_both-astra v1\n[^]*🤖 Astra[^]*Compare with 2026-12-15_both\n/);

  await reply(messages(twin.id)[0]!, "bigger text");
  await until(() => job(twin.id).current_version === 2 && job(twin.id).status === "awaiting_review");
  assert.equal(job(id).current_version, 1);
  assert.equal(codexRuns().at(-1)!.cwd, inRepo(`videos/${twin.slug}`));
  await tap(`cancel:${twin.id}`);
  assert.equal(git("status", "--porcelain", "--", "videos/2026-12-15_both", `videos/${twin.slug}`, "memory"), "");
});

test("a style is saved from a finished version, used for another video, and deleted after a question", async (t) => {
  t.mock.method(console, "error", () => {});
  const photos = () => calls.filter((c) => c.method === "sendPhoto").map((c) => c.body.raw as string);
  const saves = async (text: string) => {
    const before = photos().length;
    await command(text);
    await until(() => photos().length > before);
    return photos().at(-1)!;
  };
  const buttons = (body: any) => (body.reply_markup.inline_keyboard.flat() as any[]).map((b) => b.callback_data as string);
  const lastMessage = () => calls.filter((c) => c.method === "sendMessage").at(-1)!.body;

  const id = await finished("wall");
  const film = inRepo("videos/2026-12-15_wall");
  put(join(film, "set.hpp"), "the wall");
  git("add", "videos");
  git("commit", "-qm", "wall");
  store.db.prepare("UPDATE versions SET git_commit = ? WHERE job_id = ?").run(git("rev-parse", "--short", "HEAD"), id);
  put(join(film, "set.hpp"), "half of the next version");

  const usual = bot;
  bot = describing;
  // Names, and videos that aren't there.
  for (const [text, answer] of [
    ["/savestyle", /What should I call it/], ["/savestyle Soft_Wall", /lowercase letters, numbers and dashes/], ["/savestyle ../x", /lowercase/], ["/savestyle clay", /already means something else/],
    ["/savestyle soft-wall nothing", /No finished video matches "nothing"/], ["/savestyle soft-wall wall v7", /has no v7 that I can save\. It has v1/], ["/styles", /No styles are saved yet/],
  ] as const) {
    await command(text);
    assert.match(sent().at(-1)!, answer, text);
  }
  assert.ok(!existsSync(inRepo("styles")));

  // Without a video it's the newest one. The picture goes out with what was saved.
  const photo = await saves("/savestyle soft-wall");
  assert.match(photo, /✅ Saved, with the code that makes the look: set\.hpp, film\.py/);
  assert.match(photo, /Test pictures on a soft wall\.[^]*Best for: tests[^]*Channel: tech[^]*From: 2026-12-15_wall v1, made by Claude/);
  const folder = inRepo("styles/soft-wall");
  assert.deepEqual(readdirSync(folder).sort(), ["STYLE.md", "files", "preview.png", "source.json"]);
  assert.equal(readFileSync(join(folder, "files/set.hpp"), "utf8"), "the wall", "the finished version, not the work on the next one");
  assert.ok(["voice", "out", "notes.md", "README.md"].every((name) => !existsSync(join(folder, "files", name))));
  const guide = readFileSync(join(folder, "STYLE.md"), "utf8");
  assert.match(guide, /^# soft-wall\n\nTest pictures[^]*\*\*Colors:\*\* fixed[^]*## Reuse these files\n- `set\.hpp`: the wall\n- `film\.py`\n/);
  assert.ok(!guide.includes("made-up.py"));
  assert.equal(readStyle(repo, "soft-wall")!.source.version, 1);
  assert.match(described.at(-1)!, /<file name="film\.py">[^]*<file name="set\.hpp">\nthe wall/);
  assert.equal(git("status", "--porcelain", "--", "styles"), "");
  git("checkout", "--", "videos");

  // Again: it asks first, and nothing changes until then. Without the AI it's saved too.
  await command("/savestyle soft-wall wall");
  assert.match(lastMessage().text, /already a style called soft-wall[^]*Replace it with the look of 2026-12-15_wall v1\?/);
  assert.deepEqual(buttons(lastMessage()), ["style-save:soft-wall", "style-keep"]);
  assert.equal(readFileSync(join(folder, "STYLE.md"), "utf8"), guide);
  describes = false;
  const before = photos().length;
  await tap("style-save:soft-wall");
  await tap("style-save:soft-wall"); // a double tap
  await until(() => photos().length > before);
  assert.match(photos().at(-1)!, /couldn't write the description/);
  describes = true;
  await saves("/savestyle other-wall wall");
  bot = usual;

  // Seeing them.
  await command("/styles");
  assert.match(lastMessage().text, /other-wall \(tech\)\nTest pictures[^]*soft-wall \(tech\)/);
  assert.deepEqual(buttons(lastMessage()), ["style-show:other-wall", "style-show:soft-wall"]);
  assert.match(await saves("/style other"), /other-wall[^]*To use it: style: other-wall/);
  await command("/style nope");
  assert.match(lastMessage().text, /don't have a style called "nope"[^]*soft-wall/);
  await tap("style-colors:soft-wall:open");
  assert.equal(readStyle(repo, "soft-wall")!.openColors, true);

  // A new video in it starts from its files, with the house film's Mitch and captions. Both builders.
  put(inRepo("styles/soft-wall/files/mitch.hpp"), "an old Mitch");
  git("commit", "-qam", "old mitch");
  const build = async (topic: string, codex: boolean) => {
    writeFileSync(join(root, "codex-mode"), "ok");
    const made = add(topic);
    store.setStyle(made, "soft-wall");
    await tap(`start:${made}:${codex ? "codex" : "claude"}`);
    await until(() => job(made).status === "awaiting_transcript");
    await tap(`transcript-ok:${made}`);
    await until(() => job(made).status === "awaiting_review");
    const path = inRepo(`videos/2026-12-15_${topic}`);
    assert.equal(readFileSync(join(path, "set.hpp"), "utf8"), "the wall");
    assert.equal(readFileSync(join(path, "mitch.hpp"), "utf8"), "house");
    assert.match(readFileSync(join(path, "notes.md"), "utf8"), /saved style soft-wall/);
    return { made, prompt: codex ? codexRuns().at(-1)!.args.at(-1)! : runs().at(-1)!.args[1]! };
  };
  const byClaude = await build("styled", false);
  assert.match(byClaude.prompt, /saved style `soft-wall`\. Read `styles\/soft-wall\/STYLE\.md`[^]*Its colors are open[^]*--from videos\/_house --style soft-wall`/);
  assert.ok(!byClaude.prompt.includes("Look idea") && !byClaude.prompt.includes("I didn't set a look"));
  assert.match((await build("styled2", true)).prompt, /the bot made it from the saved style `styles\/soft-wall`/);
  assert.match(calls.findLast((c) => c.method === "sendVideo")!.body.raw, /draft quality, style soft-wall/);

  // Feedback: a change keeps to the style, an unknown one starts nothing, and another one starts over.
  const { made } = byClaude;
  const next = async (text: string, version: number) => {
    await reply(messages(made)[0]!, text);
    await until(() => job(made).status === "awaiting_review" && job(made).current_version === version);
    return runs().at(-1)!.args[1]!;
  };
  assert.match(await next("make it blue", 2), /This film is in my saved style `soft-wall`[^]*Change that and leave everything else/);
  await reply(messages(made)[0]!, "style: nope");
  assert.match(sent().at(-1)!, /don't have a saved style called "nope"\. So I haven't started anything[^]*other-wall/);
  assert.equal(job(made).status, "awaiting_review");
  const over = await next("style: other-wall, in red", 3);
  assert.match(over, /by starting over[^]*plan the film in the saved style below[^]*saved style `other-wall`[^]*Its colors stay as they are, unless I name others[^]*--style other-wall --redo`/);
  assert.ok(!over.includes("clearly different film"));
  assert.equal(job(made).style, "other-wall");
  // Starting over without naming it means something new.
  await tap(`redo:${made}`);
  assert.match(sent().at(-1)!, /It's in the saved style other-wall\. To keep that, add: style: other-wall/);
  await tap(`redo-now:${made}`);
  await until(() => job(made).status === "awaiting_review" && job(made).current_version === 4);
  assert.match(runs().at(-1)!.args[1]!, /clearly different film/);
  assert.equal(job(made).style, null);

  // Only the owner.
  await bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from: { id: 7, is_bot: false, first_name: "y" }, text: "/deletestyle soft-wall", entities: [{ type: "bot_command", offset: 0, length: 12 }] } } as any);
  assert.match(sent().at(-1)!, /Only the owner/);

  // Deleting asks first, and says what's still being made in it.
  await command("/deletestyle soft-wall");
  assert.match(lastMessage().text, /Delete the style soft-wall\?[^]*made in this style: 2026-12-15_styled2/);
  assert.ok(existsSync(folder));
  await tap("style-delete:soft-wall");
  assert.ok(!existsSync(folder));
  assert.match(sent().at(-1)!, /Deleted the style soft-wall/);
  assert.ok(existsSync(inRepo("videos/2026-12-15_styled2/set.hpp")));
  assert.equal(git("status", "--porcelain"), "");
});

test("an older jobs database is brought up to date", async () => {
  const path = join(root, "old.db");
  const { default: Database } = await import("better-sqlite3");
  const now = new JobStore(path);
  now.create({ slug: "s", title: "t", voiceover_path: "/x", duration_s: 1 });
  now.close();
  const db = new Database(path);
  db.exec("ALTER TABLE jobs DROP COLUMN raw; ALTER TABLE jobs DROP COLUMN twin_id; ALTER TABLE jobs DROP COLUMN compare; ALTER TABLE jobs DROP COLUMN model; ALTER TABLE jobs DROP COLUMN effort; ALTER TABLE versions DROP COLUMN builder; ALTER TABLE versions DROP COLUMN model; ALTER TABLE versions DROP COLUMN effort; DROP TABLE library; DROP TABLE chat; DROP TABLE asks; ALTER TABLE jobs DROP COLUMN channel; ALTER TABLE jobs DROP COLUMN script; ALTER TABLE jobs DROP COLUMN sponsor; ALTER TABLE jobs DROP COLUMN archived_path; ALTER TABLE jobs DROP COLUMN archived_version; ALTER TABLE jobs DROP COLUMN look; ALTER TABLE jobs DROP COLUMN looks; ALTER TABLE jobs DROP COLUMN style; ALTER TABLE jobs DROP COLUMN take_path; DROP TABLE settings; ALTER TABLE jobs DROP COLUMN warned_at; DROP TABLE lessons; ALTER TABLE jobs DROP COLUMN transcript_ok; ALTER TABLE jobs DROP COLUMN expects; ALTER TABLE jobs DROP COLUMN request; ALTER TABLE jobs DROP COLUMN kind; ALTER TABLE jobs DROP COLUMN approved; ALTER TABLE versions DROP COLUMN summary; PRAGMA user_version = 1");
  db.close();
  const upgraded = new JobStore(path);
  const { transcript_ok, expects, request, kind, channel } = upgraded.get(1)!;
  assert.deepEqual({ transcript_ok, expects, request, kind, channel }, { transcript_ok: 0, expects: null, request: null, kind: "video", channel: "tech" });
  upgraded.close();
});
