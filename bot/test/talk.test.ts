// Plain messages: the real bot, search, database and archive.py, with a fake Bot API server and a
// stand-in for the AI that returns what a test tells it to.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import type { Bot } from "grammy";
import type { Assistant, Choice } from "../src/assistant.ts";
import { requestText } from "../src/assistant.ts";
import { createBot } from "../src/bot.ts";
import { abandonQuietJobs } from "../src/cleanup.ts";
import { REPO } from "../src/command.ts";
import { calendar, dayOf, shortDay } from "../src/dates.ts";
import { claudeArgs } from "../src/engine.ts";
import { type Job, JobStore, requestOf } from "../src/jobs.ts";
import { runArchive } from "../src/nas.ts";
import { Library, nameOf, namesOf } from "../src/library.ts";

const ME = 42;
const root = mkdtempSync(join(tmpdir(), "talk-test-"));
const nasRoot = mkdtempSync("/dev/shm/talk-test-");
const nas = join(nasRoot, "share");
const repo = join(root, "repo");
const media = join(root, "media");
const nasTypes = ["tmpfs"];
const put = (path: string, text: string) => {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, text);
};
const words = (text: string) => JSON.stringify(text.split(" ").map((word, i) => ({ word, start: i, end: i + 0.5 })));
let calls: { method: string; body: any }[] = [];
let nextId = 100;
let store: JobStore;
let library: Library;
let bot: Bot;
let heard: { message: string; lines: { who: string; text: string }[]; rules: string[]; styles?: string[] }[] = [];
let asked: { question: string; records: string[] }[] = [];
let next: Partial<Choice> | Error = {};

const assistant = {
  async choose(message: string, about: any) {
    heard.push({ message, ...about });
    if (next instanceof Error) throw next;
    return { slug: null, words: null, from: null, to: null, state: null, look: null, kind: null, latest: false, text: null, new_look: null, part: null, rule: null, at: null, say: null, later: null, ...next };
  },
  async answer(question: string, records: string[]) {
    asked.push({ question, records });
    return "You asked for a blue shirt.";
  },
} as unknown as Assistant;

const server = createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const method = req.url!.split("/").at(-1)!;
  calls.push({ method, body: req.headers["content-type"]?.includes("json") ? JSON.parse(raw || "{}") : { raw } });
  const result = method === "getMe" ? { id: 1, is_bot: true, first_name: "b", username: "b" } : { message_id: ++nextId, date: 0, chat: { id: ME, type: "private" } };
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ ok: true, result }));
});

async function until(check: () => unknown) {
  for (let i = 0; i < 1500; i++) {
    if (check()) return;
    await new Promise((r) => setTimeout(r, 10));
  }
  assert.fail(`timed out waiting for ${check}\n${JSON.stringify(calls.slice(-4))}`);
}
const from = { id: ME, is_bot: false, first_name: "x" };
const chat = { id: ME, type: "private", first_name: "x" };
const messages = () => calls.filter((c) => c.method === "sendMessage").map((c) => c.body);
const files = () => calls.filter((c) => c.method === "sendDocument" || c.method === "sendVideo").map((c) => c.body.raw as string);
/** Says something, with what the AI makes of it, and returns the bot's answer. */
async function say(text: string, choice: Partial<Choice> | Error = {}): Promise<any> {
  next = choice;
  const count = messages().length;
  await bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from, text } } as any);
  await until(() => messages().length > count);
  return messages()[count];
}
const buttons = (message: any): { text: string; callback_data: string }[] => message.reply_markup.inline_keyboard.flat();
const tap = (message: any, text: string | RegExp) => {
  const button = buttons(message).find((b) => (typeof text === "string" ? b.text === text : text.test(b.text)))!;
  assert.ok(button, `no button ${text} in ${JSON.stringify(buttons(message))}`);
  return bot.handleUpdate({ update_id: ++nextId, callback_query: { id: "q", from, chat_instance: "c", data: button.callback_data, message: { message_id: 1, date: 0, chat, text: "t" } } } as any);
};
const job = (id: number) => store.get(id)!;

/** Puts a job in a state without going through the whole process. */
function add(topic: string, day: string, set: Partial<Job> = {}, texts: { said?: string; post?: string } = {}): number {
  const slug = `${day}_${topic.toLowerCase().replaceAll(" ", "-")}`;
  const voiceover = join(media, slug, "voiceover.wav");
  const isScript = set.kind === "script";
  const { id } = store.create({ slug, title: topic, voiceover_path: isScript ? "" : voiceover, duration_s: 30, kind: set.kind ?? "video" });
  if (!isScript) {
    put(voiceover, `sound of ${topic}`);
    put(voiceover.replace(".wav", ".words.json"), words(texts.said ?? "nothing much"));
  }
  if (texts.post) put(join(repo, "videos", slug, "post.md"), `# ${topic} explained\n\n## Caption\n${texts.post}\n\n## Hashtags\n#${topic.split(" ")[0]}\n`);
  if (set.current_version) store.addVersion(id, { version: 1, kind: "initial", feedback_text: null, git_commit: null, summary: `A film about ${topic}` });
  const at = `${day}T18:00:00.000Z`;
  store.db.prepare("UPDATE versions SET created_at = ? WHERE job_id = ?").run(at, id);
  const all = { created_at: at, updated_at: at, ...set };
  store.db.prepare(`UPDATE jobs SET ${Object.keys(all).map((key) => `${key} = ?`).join(", ")} WHERE id = ?`).run(...Object.values(all), id);
  return id;
}

/** An archived video, with its files only on the NAS. */
function archived(topic: string, day: string, said: string, post: string, cleaned = false): number {
  const id = add(topic, day, { status: "archived", current_version: 1, approved: "done", look: "clay" }, { said, post });
  const { slug, voiceover_path } = job(id);
  const folder = join(nas, day.slice(0, 7), slug);
  put(join(folder, "final.mp4"), `final of ${topic}`);
  put(join(folder, "post.md"), "old post");
  put(join(folder, "voiceover.wav"), `sound of ${topic}`);
  put(join(folder, "words.json"), words(said));
  put(join(folder, "voice/pay.wav"), "retake");
  if (cleaned) {
    put(join(folder, "voice/take.wav"), "clean sound");
    put(join(folder, "voice/cuts.json"), '{"cuts": []}');
    store.setTake(id, join(voiceover_path, "../clean/take.wav"));
  }
  rmSync(join(media, slug), { recursive: true });
  store.db.prepare("UPDATE jobs SET nas_path = ?, archived_path = ?, archived_version = 1 WHERE id = ?").run(folder, folder, id);
  return id;
}

const today = dayOf(new Date());
const daysAgo = (n: number) => dayOf(new Date(Date.now() - n * 86_400_000));

before(async () => {
  for (const file of ["archive.py"]) put(join(repo, "bot/python", file), readFileSync(join(REPO, "bot/python", file), "utf8"));
  put(join(repo, "memory/preferences.md"), "# Preferences\n\n## Format\n- Vertical.\n\n## Style\n- Clay.\n");
  put(join(repo, ".gitignore"), "videos/*/voice/\n");
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo });
  git("init", "-q"); git("config", "user.email", "t@example.com"); git("config", "user.name", "t"); git("add", "."); git("commit", "-qm", "start");
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const dbPath = join(root, "jobs.db");
  store = new JobStore(dbPath);
  library = new Library(store, repo, nasTypes);
  const config = { botToken: "1:secret", allowedChatId: ME, apiRoot: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, mediaDir: media, dbPath, repoDir: repo, nasPath: nas, nasTypes, warnFreeGb: 0, minFreeGb: 0 };
  ({ bot } = createBot(config, store, [], undefined, assistant)); // no steps, and the runner isn't started
  await bot.init();
});

beforeEach(async () => {
  for (const table of ["versions", "asks", "chat", "library", "jobs"]) store.db.exec(`DELETE FROM ${table}`);
  for (const path of [media, nas, join(repo, "videos")]) rmSync(path, { recursive: true, force: true });
  mkdirSync(media, { recursive: true });
  [calls, heard, asked] = [[], [], []];
});

after(() => {
  server.close();
  server.closeAllConnections();
  for (const path of [root, nasRoot]) rmSync(path, { recursive: true, force: true });
});

test("days are the owner's days, and the calendar knows what last week is", () => {
  assert.equal(dayOf("2026-12-16T05:59:00Z"), "2026-12-15", "still the 15th in Chicago");
  assert.equal(dayOf("2026-07-01T04:59:00Z"), "2026-06-30", "also in summer");
  const lines = calendar(new Date("2026-12-16T03:00:00Z")).split("\n");
  for (const line of ["today: 2026-12-15, a Tuesday", "yesterday: 2026-12-14", "last Friday, 4 days ago: 2026-12-11", "this week: 2026-12-14 to 2026-12-15", "last week: 2026-12-07 to 2026-12-13", "last month: 2026-11-01 to 2026-11-30"]) {
    assert.ok(lines.includes(line), line);
  }
  assert.match(calendar(new Date("2027-01-03T18:00:00Z")), /this week: 2026-12-28 to 2027-01-03\nlast week: 2026-12-21 to 2026-12-27[^]*last month: 2026-12-01 to 2026-12-31/);
  assert.equal(shortDay("2026-12-15", new Date("2026-12-20T18:00:00Z")), "Dec 15");
  assert.equal(shortDay("2026-12-15", new Date("2027-01-20T18:00:00Z")), "Dec 15, 2026");
});

test("the search covers titles, words, posts, scripts, looks and days", async () => {
  const dash = archived("doordash", "2026-12-08", "A system called DeepRed weighs the weather at the restaurant", "Who brings your dinner?");
  const dash2 = add("doordash2", "2026-12-15", { status: "awaiting_review", current_version: 1, look: "voxel" }, { said: "Dispatch as a game show" });
  const script = add("how a restaurant predicts food", "2026-12-09", { kind: "script", status: "script_ready", current_version: 1 });
  put(join(repo, `videos/_scripts/${job(script).slug}.md`), "# How much?\n\n## Script\n\n**hook** How many tomatoes?\n");
  await library.refreshAll();
  const ids = (filter: object, wide = false) => library.search(filter, undefined, wide).jobs.map((j) => j.id);
  assert.deepEqual(ids({ words: "doordash" }).sort(), [dash, dash2]);
  assert.deepEqual(ids({ words: "door dash" }).sort(), [dash, dash2]);
  assert.deepEqual(ids({ words: "doordash 2" }), [dash2]);
  assert.deepEqual(ids({ words: "the DoorDash video", from: "2026-12-07", to: "2026-12-13" }), [dash]);
  assert.deepEqual(ids({ words: "restaurants" }), [script], "what it's about comes before what it mentions");
  assert.deepEqual(ids({ words: "restaurants" }, true), [script, dash]);
  assert.deepEqual(ids({ words: "weather" }), [dash], "the transcript came from the NAS");
  assert.deepEqual(ids({ words: "dinner" }), [dash]);
  assert.deepEqual(ids({ words: "tomato" }), [script]);
  assert.deepEqual(ids({ look: "voxel" }), [dash2]);
  assert.deepEqual(ids({ state: "finished" }), [dash]);
  assert.deepEqual(ids({ latest: true }), [dash2]);
  assert.deepEqual(ids({ slug: "2026-12-08_doordash" }), [dash]);
  assert.deepEqual(ids({ words: "costco" }), []);
  assert.deepEqual(library.search({ words: "costco weather" }).sure, false);
  assert.deepEqual(ids({ words: '") OR 1 NEAR(' }), [], "odd characters don't break it");
  assert.equal(nameOf(job(dash)).replace(/, \d{4}$/, ""), "Doordash · Dec 8");
  assert.equal(new Set(namesOf([job(dash), { ...job(dash), slug: "2026-12-08_doordash-2" }])).size, 2);
});

test("do it over: asks which one, then for a Do it, and reopens an archived video", async () => {
  const dash = archived("doordash", today, "A system called DeepRed", "Who brings your dinner?", true);
  const dash2 = add("doordash2", today, { status: "awaiting_review", current_version: 1 });
  await library.refreshAll();
  const which = await say("can you please do the doordash video over again with my mascot", { action: "redo", words: "doordash", text: "with my mascot" });
  assert.match(which.text, /^Which one should I do over\?/);
  assert.deepEqual(buttons(which).map((b) => b.text).sort(), [`Doordash · ${shortDay(today)}`, `Doordash2 · ${shortDay(today)}`]);

  // The AI picking one by itself makes no difference, unless it's the only one with that name.
  const guessed = await say("do the doordash video over", { action: "redo", slug: job(dash2).slug });
  assert.equal(buttons(guessed).length, 2);
  assert.match((await say("do doordash2 over", { action: "redo", slug: job(dash2).slug })).text, /^Doordash2 ·/);
  assert.match((await say("do that one over", { action: "redo", slug: job(dash2).slug })).text, /^Doordash2 ·/);

  await tap(which, /^Doordash ·/);
  await until(() => messages().length === 5);
  const ask = messages()[4];
  assert.match(ask.text, /^Doordash · [^]*copy its recording back from the NAS\. The finished v1 stays there\. I'll make it all over again as v2[^]*What I'll pass on:\nwith my mascot$/);
  assert.deepEqual(buttons(ask).map((b) => b.text), ["Do it", "Never mind"]);
  assert.equal(job(dash).status, "archived", "nothing happens before Do it");

  await tap(ask, "Do it");
  await until(() => job(dash).request);
  const { slug, voiceover_path, take_path } = job(dash);
  assert.deepEqual([requestOf(job(dash))!.kind, requestOf(job(dash))!.text, job(dash).nas_path], ["redo", "with my mascot", null]);
  assert.equal(readFileSync(voiceover_path, "utf8"), "sound of doordash");
  assert.equal(readFileSync(take_path!, "utf8"), "clean sound");
  assert.equal(readFileSync(join(repo, "videos", slug, "voice/take.wav"), "utf8"), "clean sound");
  for (const path of ["clean/take.words.json", "clean/plan.json"]) assert.ok(existsSync(join(media, slug, path)), path);
  assert.ok(existsSync(join(repo, "videos", slug, "voice/pay.wav")));
  assert.ok(existsSync(join(nas, today.slice(0, 7), slug, "final.mp4")), "the NAS keeps its copy");
  assert.equal(job(dash2).request, null);

  // A second tap does nothing. What the first one says has to have arrived before counting.
  await until(() => messages().length === 8);
  const count = messages().length;
  await tap(ask, "Do it");
  assert.equal(calls.at(-1)!.body.text, "Already answered");
  assert.equal(messages().length, count);
});

test("a reopened video that stays quiet goes back to being archived", async () => {
  const id = archived("quiet", "2026-12-01", "shh", "Shh.");
  store.reopen(id);
  store.db.prepare("UPDATE jobs SET updated_at = ? WHERE id = ?").run(new Date(Date.now() - 9 * 86_400_000).toISOString(), id);
  assert.equal((await abandonQuietJobs(store, repo)).warned.length, 1);
  await abandonQuietJobs(store, repo, Date.now() + 86_400_000);
  assert.deepEqual([job(id).status, job(id).nas_path, job(id).approved], ["archived", job(id).archived_path, "done"]);
});

test("send: the final from the NAS with its post, the newest preview, or why not", async () => {
  archived("pizza ovens", daysAgo(1), "hot stuff", "Ovens are hot.");
  const preview = join(root, "preview.mp4");
  execFileSync("ffmpeg", "-v error -y -f lavfi -i testsrc=s=90x160:d=1 -pix_fmt yuv420p".split(" ").concat(preview));
  const open = add("gyms", today, { status: "awaiting_review", current_version: 1 });
  store.setPreview(open, 1, preview);
  await library.refreshAll();

  const post = await say("send me yesterday's video", { action: "send", from: daysAgo(1), to: daysAgo(1) });
  assert.match(files()[0]!, /final of pizza ovens/);
  assert.equal(post.text, "pizza ovens explained\n\nOvens are hot.\n\n#pizza");
  await until(() => !existsSync(join(media, ".sending", `${daysAgo(1)}_pizza-ovens.mp4`))); // the copy is cleaned up right after

  next = { action: "send", from: today, to: today };
  await bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from, text: "send me the video we made today" } } as any);
  await until(() => files().length === 2);
  assert.match(files()[1]!, /_gyms v1[^]*draft quality/);

  assert.match((await say("send the costco one", { action: "send", words: "costco" })).text, /^I have no video about "costco" with something to send\.$/);
});

test("a reply to a finished video offers to reopen it, and the old final is kept when the new one is archived", async () => {
  const id = archived("doordash", "2026-12-01", "A system", "Dinner?");
  store.addMessage(id, 77);
  next = new Error("not needed");
  await bot.handleUpdate({ update_id: ++nextId, message: { message_id: ++nextId, date: 0, chat, from, text: "blue shirt", reply_to_message: { message_id: 77, date: 0, chat } } } as any);
  await until(() => messages().length === 1);
  assert.match(messages()[0].text, /back from the NAS[^]*I'll make v2 with this change[^]*blue shirt$/);
  await tap(messages()[0], "Do it");
  await until(() => job(id).request);
  assert.equal(requestOf(job(id))!.kind, "change");

  const final = join(root, "new.mp4");
  put(final, "new final");
  const folder = job(id).archived_path!;
  // Twice, like after the NAS went away halfway.
  for (let i = 0; i < 2; i++) await runArchive(repo, nasTypes, nas, [folder.slice(nas.length + 1), "--keep", "v1", `final.mp4=${final}`], new AbortController().signal);
  assert.deepEqual(["final.mp4", "final-v1.mp4"].map((name) => readFileSync(join(folder, name), "utf8")), ["new final", "final of doordash"]);
});

test("without the NAS it says so, and reopening leaves nothing behind", async (t) => {
  t.mock.method(console, "error", () => {});
  const id = archived("pizza ovens", today, "hot stuff", "Ovens are hot.");
  await library.refreshAll();
  t.after(() => nasTypes.splice(0, 1, "tmpfs"));
  nasTypes[0] = "cifs";
  assert.match((await say("send the pizza one", { action: "send", words: "pizza" })).text, /^🔌 I can't reach the NAS right now[^]*Nothing has changed[^]*not the NAS/);
  const ask = await say("add more cheese to the pizza one", { action: "change", words: "pizza", text: "more cheese" });
  await tap(ask, "Do it");
  await until(() => messages().at(-1).text.startsWith("🔌"));
  assert.equal(job(id).status, "archived");
  assert.ok(!existsSync(join(media, job(id).slug)));
});

test("find: shows what matches, and tapping one sends it", async () => {
  archived("doordash", daysAgo(7), "A system called DeepRed", "Who brings your dinner?");
  add("test one", today, { status: "cancelled" }, { said: "doordash test" });
  await library.refreshAll();
  const found = await say("what was that video about doordash?", { action: "find", words: "doordash" });
  assert.match(found.text, /^It's this one:\n\nDoordash · [^]*\(archived\)\ndoordash explained\n\nTap one/);
  await tap(found, /^Doordash/);
  await until(() => files().length === 1);
  assert.match(files()[0]!, /final of doordash/);
  await until(() => messages().length === 2);
  assert.match((await say("the one about dentists last week?", { action: "find", words: "dentists", from: "2026-12-07", to: "2026-12-13" })).text, /^I have no video about "dentists" from Dec 7(, \d+)? to Dec 13(, \d+)?\.$/);
});

test("show gives a text word for word, and answer only gets the videos it's about", async () => {
  const id = archived("costco", daysAgo(1), "It sells memberships", "Why the hot dog costs $1.50");
  add("gyms", daysAgo(1), { status: "awaiting_review", current_version: 1 }, { said: "Nobody goes" });
  store.addVersion(id, { version: 2, kind: "change", feedback_text: "make his shirt blue", git_commit: null, summary: null });
  await library.refreshAll();
  const caption = await say("what was the caption on yesterday's video?", { action: "show", part: "caption", from: daysAgo(1), to: daysAgo(1) });
  assert.match(caption.text, /^Costco · [^\n]*\n\ncostco explained\n\nWhy the hot dog costs \$1\.50\n\n#costco$/, "the only one from that day that has a caption");
  assert.equal(caption.entities[0].type, "code");
  assert.match((await say("send me the script for the Costco one", { action: "show", part: "script", words: "costco" })).text, /no separate script[^]*\n\nIt sells memberships$/);
  assert.equal((await say("what did I ask for on costco?", { action: "answer", words: "costco", text: "what did I ask for on costco?" })).text, "You asked for a blue shirt.");
  assert.equal(asked[0]!.records.length, 1);
  assert.match(asked[0]!.records[0]!, /v2 on [\d-]+, because I asked: make his shirt blue/);
});

test("what's harmless runs right away, and the rest waits for Do it", async () => {
  const id = add("pizza", today, { status: "received" });
  await library.refreshAll();
  assert.match((await say("what's running?", { action: "status" })).text, /^Nothing is running/);
  assert.match((await say("anything waiting?", { action: "queue" })).text, /Saved for later\n.*_pizza/);
  assert.match((await say("space?", { action: "disk" })).text, /^Free: /);
  assert.match((await say("post it to tiktok", { action: "unsupported", say: "I can't post to TikTok." })).text, /^I can't post to TikTok\.$/);

  const go = await say("start the pizza one", { action: "go", words: "pizza" });
  assert.match(go.text, /I'll start building it/);
  assert.equal(job(id).status, "received");
  await tap(go, "Never mind");
  assert.equal(calls.at(-1)!.body.text, "OK, nothing changes");
  await tap(go, "Do it");
  assert.equal(job(id).status, "received", "never mind is final");

  const rule = await say("drop the clay rule", { action: "remove_rule", rule: 2 });
  assert.deepEqual(heard.at(-1)!.rules, ["Vertical.", "Clay."]);
  assert.match(rule.text, /I'll remove this rule[^]*Clay\.$/);
  assert.match(readFileSync(join(repo, "memory/preferences.md"), "utf8"), /Clay/);
  assert.match((await say("yes")).text, /^🗑 Removed/, "typing yes is the same as Do it");
  assert.ok(!readFileSync(join(repo, "memory/preferences.md"), "utf8").includes("Clay"));
  put(join(repo, "memory/preferences.md"), "# Preferences\n\n## Format\n- Vertical.\n\n## Style\n- Clay.\n");

  const script = await say("write about gyms, then show the queue", { action: "script", text: "gyms", later: "show the queue" });
  assert.match(script.text, /I'll write a new script[^]*gyms$/);
  await until(() => /left this for later: show the queue/.test(messages().at(-1).text));
  const before = heard.length;
  await say("yes", { action: "reply", say: "Yes to what?" });
  assert.equal(heard.length, before + 1, "yes only counts right after the question");
});

test("while a transcript is being checked, messages are about that check, not about a finished video", async () => {
  const id = add("packers path", today, { status: "awaiting_transcript" }, { said: "Then Houston at home. And it ends with Detroit." });
  put(join(media, job(id).slug, "clean/plan.json"), JSON.stringify({
    length: 9, shorten_pauses: true, cuts: [], pauses: [], kept: [[0, 9]], words: JSON.parse(words("Then Houston at home. And it ends with Detroit.")),
  }));
  store.setTake(id, join(media, job(id).slug, "clean/take.wav"));
  put(join(repo, "bot/python/clean.py"), `import json, sys
w = lambda t, a: [dict(word=x, start=a + i * .1, end=a + i * .1 + .1) for i, x in enumerate(t.split())]
print(json.dumps([dict(start=x[0]['start'], end=x[-1]['end'], text='', words=x) for x in (w('It ends,', 3.6), w('And it ends', 4.0))] if sys.argv[3] == 'and it ends' else []))`);
  const list = () => messages().at(-2) ?? { text: "" }; // the question to go on comes after it
  const before = heard.length;

  // The message that was taken for a change to a finished video.
  await say('There\'s a point in the audio whereas you missed it, I say "and it ends" twice. Could you fix that?');
  await until(() => /You changed the cuts/.test(list().text));
  assert.match(list().text, /1\. "It ends," at 0:04 \(said twice\)/);
  assert.ok(buttons(list()).some(({ text }) => text === "Keep 1"));
  assert.match(messages().at(-3).text, /home\. It ends, \[1\] And it ends with Detroit\./);
  assert.match(messages().at(-1).text, /^Hey, I've cut 1 part out of [^]*Do you want to proceed with this or not\?/);
  assert.equal(heard.length, before, "that didn't need the AI");
  assert.match((await say("cut 0:08–0:09")).text, /^Transcript: /);

  // In other words, the AI picks it, and it knows what's being checked.
  assert.match((await say("I said and it ends two times at 0:04", { action: "repeat", text: "and it ends", at: "0:04" })).text, /Listening for "and it ends" around 0:04/);
  assert.equal((heard.at(-1) as any).checking, job(id).slug);
  await until(() => /Nothing has changed/.test(messages().at(-1).text));
  // A wish for the video itself is answered, and never queued. Not even if it's a reply to the transcript.
  assert.match((await say("make the ending slower", { action: "change", text: "make the ending slower" })).text, /isn't built yet\. It's waiting for you to check the transcript/);
  assert.match((await say("fix packers", { action: "change", slug: job(id).slug, text: "x" })).text, /isn't built yet/);
  assert.deepEqual([job(id).status, job(id).request], ["awaiting_transcript", null]);
  // Other requests still work, also about another video.
  assert.match((await say("what's running?", { action: "status" })).text, /Nothing is running/);
  const other = add("blue whales", today, { status: "awaiting_review", current_version: 1 });
  await library.refreshAll();
  assert.match((await say("make the whales one slower", { action: "change", words: "whales", text: "slower" })).text, /I'll make v2/);

  // With two to check, it asks.
  const second = add("second check", today, { status: "awaiting_transcript" }, { said: "One two three four." });
  assert.match((await say("cut 0:01-0:02")).text, /Which video is that about\?/);
  for (const one of [id, second, other]) store.transition(one, [job(one).status], "cancelled");
});

test("an offer no longer counts once the video has changed", async () => {
  const id = add("pizza", today, { status: "awaiting_review", current_version: 1 });
  store.setPreview(id, 1, "/gone.mp4");
  await library.refreshAll();
  const ask = await say("approve the pizza one", { action: "approve", words: "pizza" });
  assert.match(ask.text, /I'll approve v1: render it in full quality/);
  store.addVersion(id, { version: 2, kind: "change", feedback_text: "x", git_commit: null, summary: null });
  await tap(ask, "Do it");
  await until(() => /has changed since I asked/.test(messages().at(-1).text));
  assert.equal(job(id).approved, null);
});

test("the AI hears the last messages from both sides, and its failure isn't silent", async (t) => {
  t.mock.method(console, "error", () => {});
  await say("hello", { action: "reply", say: "Hi." });
  await say("do that again", { action: "reply", say: "What?" });
  // On a busy machine, the last reply of the test before this one can still come in here.
  const lines = heard[1]!.lines.filter(({ text }) => !/has changed since I asked/.test(text));
  assert.deepEqual(lines, [{ who: "me", text: "hello" }, { who: "bot", text: "Hi." }]);
  assert.match((await say("x", new Error("Usage limit reached"))).text, /Claude didn't answer:\n\nUsage limit reached[^]*\/help/);
});

test("styles in plain words: save, list and show, with a question when the name is missing", async () => {
  put(join(repo, "styles/soft/STYLE.md"), "# soft\n\nSoft clay.\n\n- **Best use:** food\n- **Channel:** tech\n- **Colors:** open\n");
  put(join(repo, "styles/soft/source.json"), JSON.stringify({ video: "x", version: 2, channel: "tech", builder: "codex" }));
  put(join(repo, "styles/soft/files/film.py"), "");
  const id = add("pizza", today, { status: "awaiting_review", current_version: 1 });
  await library.refreshAll();
  assert.match((await say("which styles do I have?", { action: "styles" })).text, /^soft \(tech\)\nSoft clay\./);
  assert.deepEqual(heard.at(-1)!.styles, ["soft (tech): Soft clay."]);
  assert.match((await say("show me the soft one", { action: "show_style", style: "soft" })).text, /^soft\nSoft clay\.[^]*Best for: food[^]*From: x v2, made by Astra \(Codex\)[^]*style: soft, in navy/);
  assert.match((await say("save this style", { action: "save_style" })).text, /Give it a name, like:\n\/savestyle pixel-arcade .*_pizza/);
  assert.match((await say("save the pizza look as soft", { action: "save_style", words: "pizza", style: "soft" })).text, /_pizza has no v1 that I can save/);
  assert.equal(job(id).status, "awaiting_review");
  rmSync(join(repo, "styles"), { recursive: true });
});

test("the AI that reads messages has no tools, and looks are passed on the way the builder reads them", () => {
  const args = claudeArgs("/r", { prompt: "p", model: "m", sessionId: null, access: "none", form: { system: "s", schema: { type: "object" } } });
  assert.equal(args[args.indexOf("--tools") + 1], "");
  assert.equal(args[args.indexOf("--allowedTools") + 1], "--disallowedTools");
  assert.equal(args[args.indexOf("--json-schema") + 1], '{"type":"object"}');
  assert.equal(requestText({ text: "more color", new_look: "voxel" }), "more color\n\nlook: voxel");
  assert.equal(requestText({ text: null, new_look: "deco" }), "look: deco");
  assert.equal(requestText({ text: "in red", new_look: null, style: "soft" }), "in red\n\nstyle: soft");
  assert.equal(requestText({ text: "look: deco, darker", new_look: "deco" }), "look: deco, darker");
});
