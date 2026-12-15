// /rules, the start message, the disk guard, and the nightly backup and cleanup. Uses a real git
// remote, real rsync, and a folder on another filesystem as the NAS.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { createBot } from "../src/bot.ts";
import { REPO } from "../src/command.ts";
import type { Config } from "../src/config.ts";
import { abandonQuietJobs } from "../src/cleanup.ts";
import { JobStore } from "../src/jobs.ts";
import { nightly } from "../src/nightly.ts";
import { onlyOne, startMessage } from "../src/startup.ts";

const ME = 42;
const DAY = 24 * 3600_000;
const root = mkdtempSync(join(tmpdir(), "housekeeping-test-"));
const nas = mkdtempSync("/dev/shm/housekeeping-test-");
const repo = join(root, "repo");
const media = join(root, "media");
const remote = join(root, "remote.git");
const PREFERENCES = "# Preferences\n\nIntro - not a rule.\n\n## Format\n- Vertical.\n\n## Visual style\n- Clean and\n  friendly.\n- Not realistic.\n";
const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
const put = (path: string, text: string) => {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, text);
};
let calls: { method: string; body: any }[] = [];
let store: JobStore;
let config: Config;
let updateId = 0;

const server = createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const method = req.url!.split("/").at(-1)!;
  calls.push({ method, body: raw ? JSON.parse(raw) : {} });
  const result = method === "getMe" ? { id: 1, is_bot: true, first_name: "b", username: "b" } : { message_id: 1, date: 0, chat: { id: ME, type: "private" } };
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ ok: true, result }));
});
const sent = () => calls.filter((c) => c.method === "sendMessage").map((c) => c.body.text as string);
const popup = () => calls.findLast((c) => c.method === "answerCallbackQuery")!.body.text as string;

async function boot(limits: Partial<Config> = {}) {
  const made = createBot({ ...config, ...limits }, store, []);
  await made.bot.init();
  const from = { id: ME, is_bot: false, first_name: "x" };
  const chat = { id: ME, type: "private", first_name: "x" };
  return {
    ...made,
    say: (text: string) => made.bot.handleUpdate({ update_id: ++updateId, message: { message_id: updateId, date: 0, chat, from, text, entities: [{ type: "bot_command", offset: 0, length: text.split(" ")[0]!.length }] } } as any),
    tap: (data: string) => made.bot.handleUpdate({ update_id: ++updateId, callback_query: { id: "q", from, chat_instance: "c", data, message: { message_id: 1, date: 0, chat, text: "r" } } } as any),
  };
}

function video(topic: string, idleDays: number, status: "received" | "awaiting_review" | "queued" = "received"): number {
  const slug = `2026-12-01_${topic}`;
  put(join(media, slug, "voiceover.wav"), topic);
  put(join(repo, "videos", slug, "voice/take.wav"), topic);
  put(join(repo, "videos", slug, "film.py"), topic);
  const { id } = store.create({ slug, title: topic, voiceover_path: join(media, slug, "voiceover.wav"), duration_s: 1 });
  if (status !== "received") store.transition(id, ["received"], status);
  age(id, idleDays);
  return id;
}
/** Makes it look untouched for this long. */
function age(id: number, days: number) {
  const db = new Database(config.dbPath);
  db.prepare("UPDATE jobs SET updated_at = ? WHERE id = ?").run(new Date(Date.now() - days * DAY).toISOString(), id);
  db.close();
}
let Database: typeof import("better-sqlite3");

before(async () => {
  Database = (await import("better-sqlite3")).default as any;
  put(join(repo, "bot/python/archive.py"), readFileSync(join(REPO, "bot/python/archive.py"), "utf8"));
  put(join(repo, ".gitignore"), ".env\nvideos/*/voice/\nvideos/*/out/\n");
  put(join(repo, ".env"), "BOT_TOKEN=secret\n");
  put(join(repo, "AGENTS.md"), "rules");
  symlinkSync("AGENTS.md", join(repo, "CLAUDE.md"));
  git("init", "-q", "-b", "main");
  git("config", "user.email", "t@example.com");
  git("config", "user.name", "t");
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
});

beforeEach(() => {
  calls = [];
  rmSync(media, { recursive: true, force: true });
  rmSync(join(repo, "videos"), { recursive: true, force: true });
  put(join(repo, "memory/preferences.md"), PREFERENCES);
  put(join(repo, "videos/index.md"), "# Videos\n");
  git("add", ".");
  git("commit", "-qm", "start", "--allow-empty");
  const dbPath = join(root, `jobs-${++updateId}.db`);
  store = new JobStore(dbPath);
  config = { botToken: "1:secret", allowedChatId: ME, apiRoot: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, mediaDir: media, dbPath, repoDir: repo, nasPath: nas, warnFreeGb: 0, minFreeGb: 0 };
});

after(() => {
  server.close();
  server.closeAllConnections();
  rmSync(root, { recursive: true, force: true });
  rmSync(nas, { recursive: true, force: true });
});

test("/rules lists every rule, and removes one only after a second tap", async () => {
  const { say, tap } = await boot();
  const file = () => readFileSync(join(repo, "memory/preferences.md"), "utf8");
  await say("/rules");
  assert.deepEqual(sent(), ["Every video follows these 3 rules:", "Format\n\nVertical.", "Visual style\n\nClean and friendly.", "Visual style\n\nNot realistic."]);
  const button = (n: number) => calls.filter((c) => c.method === "sendMessage")[n]!.body.reply_markup.inline_keyboard[0][0].callback_data as string;
  const edit = () => calls.findLast((c) => c.method === "editMessageText")!.body;

  await tap(button(2));
  assert.match(edit().text, /^Remove this rule\?[^]*Clean and friendly\.$/);
  const [yes, no] = edit().reply_markup.inline_keyboard[0];
  assert.equal(file(), PREFERENCES, "the first tap only asks");
  await tap(no.callback_data);
  assert.equal(edit().text, "Visual style\n\nClean and friendly.");
  assert.equal(file(), PREFERENCES);

  await tap(yes.callback_data);
  assert.equal(file(), PREFERENCES.replace("- Clean and\n  friendly.\n", ""));
  assert.equal(git("log", "-1", "--format=%s"), 'Preferences: removed "Clean and friendly."');
  await tap(yes.callback_data);
  assert.match(popup(), /already gone/);

  // The last rule under a heading takes the heading with it.
  await tap(button(1).replace("rule:", "rule-remove:"));
  assert.equal(file(), "# Preferences\n\nIntro - not a rule.\n\n## Visual style\n- Not realistic.\n");
});

test("the start message tells a reboot from a restart, and stops during a crash loop", async () => {
  const start = Date.now();
  assert.equal(await startMessage(store, "boot-1", start), "🟢 Back online.");
  const id = video("busy", 0, "queued");
  store.transition(id, ["queued"], "building");
  assert.equal(await startMessage(store, "boot-1", start + 1), "🟢 Back online.\nOnly the bot restarted, not the server.\nCarrying on with 2026-12-01_busy.");
  assert.match((await startMessage(store, "boot-2", start + 2))!, /The server rebooted at \d\d:\d\d\./);
  assert.match((await startMessage(store, "boot-2", start + 3))!, /keeps restarting/);
  assert.equal(await startMessage(store, "boot-2", start + 4), null);
  assert.match((await startMessage(store, "boot-2", start + DAY))!, /Back online/);
});

test("only one bot can run", async () => {
  const name = `test-${process.pid}`;
  await onlyOne(name);
  await assert.rejects(onlyOne(name), /already running/);
});

test("a full disk is reported once and stops new videos, but not approved ones", async () => {
  const { say, tap, checkDisk } = await boot({ warnFreeGb: 1e6, minFreeGb: 1e6 });
  await checkDisk();
  await checkDisk();
  assert.equal(sent().filter((text) => text.startsWith("⚠️")).length, 1);
  const id = video("new", 0);
  await tap(`start:${id}`);
  await say("/go new");
  await say("/script something");
  assert.equal(sent().filter((text) => /not starting anything new/.test(text)).length, 3);
  assert.equal(store.get(id)!.status, "received");
  store.transition(id, ["received"], "waiting_for_nas");
  store.setStage(id, "copy");
  await tap(`start:${id}`);
  assert.notEqual(store.get(id)!.status, "waiting_for_nas");
});

test("the nightly run pushes to GitHub and copies to the NAS without the secrets", async (t) => {
  t.mock.method(console, "log", () => {});
  t.mock.method(console, "error", () => {});
  await nightly(config, store, ["tmpfs"]);
  assert.match(sent()[0]!, /GitHub backup: no GitHub repo is connected yet/);
  assert.ok(existsSync(join(nas, "_backups/video-studio/AGENTS.md")), "one failing doesn't stop the other");
  assert.equal(store.setting("last_backup"), null);

  execFileSync("git", ["init", "-q", "--bare", remote]);
  git("remote", "add", "origin", remote);
  video("half-done", 0);
  put(join(repo, "videos/2026-12-01_half-done/out/draft.mp4"), "big");
  const day = new Date().toISOString().slice(0, 10);
  const backups = join(nas, "_backups");
  put(join(backups, "jobs/jobs-2020-01-01.db"), "old");
  put(join(backups, "jobs/mine.txt"), "not a backup");
  calls = [];
  await nightly(config, store, ["tmpfs"]);
  assert.deepEqual(sent(), [], "it's quiet when all is well");
  assert.ok(store.setting("last_backup"));
  assert.equal(execFileSync("git", ["-C", remote, "rev-parse", "main"], { encoding: "utf8" }).trim(), git("rev-parse", "HEAD"));
  const copy = join(backups, "video-studio");
  assert.equal(readFileSync(join(copy, "CLAUDE.md"), "utf8"), "rules");
  assert.ok(existsSync(join(copy, "videos/2026-12-01_half-done/voice/take.wav")) && existsSync(join(copy, ".git/HEAD")));
  assert.ok(!existsSync(join(copy, ".env")) && !existsSync(join(copy, "videos/2026-12-01_half-done/out")));
  assert.deepEqual(readdirSync(join(backups, "jobs")).sort(), [`jobs-${day}.db`, "mine.txt"]);
  const restored = new JobStore(join(backups, "jobs", `jobs-${day}.db`));
  assert.equal(restored.get(1)!.slug, "2026-12-01_half-done");
  restored.close();

  // Git's own files are read-only, which an SMB share can't give their date.
  const objects = execFileSync("find", [join(copy, ".git/objects"), "-type", "f", "!", "-perm", "-u+w"], { encoding: "utf8" });
  assert.equal(objects, "");

  // A file deleted by mistake is still in the backup.
  rmSync(join(repo, "AGENTS.md"));
  put(join(repo, "AGENTS2.md"), "x");
  rmSync(join(repo, "CLAUDE.md"));
  await nightly(config, store, ["tmpfs"]);
  assert.ok(!existsSync(join(copy, "AGENTS.md")));
  assert.equal(readFileSync(join(backups, "changed", day, "AGENTS.md"), "utf8"), "rules");

  // Without the real share, nothing is written.
  calls = [];
  const plain = join(root, "mnt");
  mkdirSync(plain);
  await nightly({ ...config, nasPath: plain }, store);
  assert.match(sent()[0]!, /NAS backup: .*is not the NAS/);
  assert.deepEqual(readdirSync(plain), []);
});

test("quiet videos get a warning first, and can be kept", async () => {
  const { tap } = await boot();
  const [quiet, kept, fresh, waiting, old] = [video("quiet", 6.1), video("kept", 6.1), video("fresh", 5), video("waiting", 30, "queued"), video("old", 40, "awaiting_review")];
  const has = (id: number) => existsSync(store.get(id)!.voiceover_path);
  const tonight = Date.now();
  let report = await abandonQuietJobs(store, repo, tonight);
  assert.deepEqual(report.warned.map((job) => job.id), [quiet, kept, old]);
  assert.deepEqual(report.deleted, [], "nothing goes without a warning, however old");
  await tap(`keep:${kept}`);
  assert.match(popup(), /Kept for another week/);

  report = await abandonQuietJobs(store, repo, tonight + 3600_000);
  assert.deepEqual([report.warned, report.deleted], [[], []], "running twice in a night changes nothing");
  report = await abandonQuietJobs(store, repo, tonight + DAY);
  assert.deepEqual(report.deleted.map((job) => job.id), [quiet, old]);
  assert.ok(!has(quiet) && !has(old) && has(kept) && has(fresh) && has(waiting));
  assert.ok(existsSync(join(repo, "videos/2026-12-01_quiet/film.py")) && !existsSync(join(repo, "videos/2026-12-01_quiet/voice")));
  assert.equal(store.get(quiet)!.status, "abandoned");
  await tap(`keep:${quiet}`);
  assert.match(popup(), /already deleted/);
});
