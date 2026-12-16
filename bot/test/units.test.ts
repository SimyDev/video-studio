import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { addCut, addStutters, addTakes, clock, type Cut, numberOf, type Plan } from "../src/cleaned.ts";
import { REPO } from "../src/command.ts";
import { loadConfig } from "../src/config.ts";
import { askedLook, LOOKS, recordLook } from "../src/looks.ts";
import { looksLikeAudio, makeSlug, safeExtension } from "../src/media.ts";
import { NotAudioError, parseProbe } from "../src/probe.ts";
import { formatDuration, formatReport, qualityWarnings } from "../src/report.ts";
import type { Job } from "../src/jobs.ts";
import { codexArgs } from "../src/codex.ts";
import { askedBuilder, chooseBuilder, loadDefaults, type Settings, settingsFor } from "../src/builders.ts";
import { aiTime, stepTimes, timed, timingsFile, timingSummary } from "../src/timings.ts";
import { askedStyle, listStyles, nameProblem, palette, styleInScript } from "../src/styles.ts";
import { parseCut, parsePhrase, parseStatsSwitch, tellsOfRepeat } from "../src/review.ts";

const probe = (stream: object, format = {}) => parseProbe(JSON.stringify({ streams: [stream], format }));

test("slugs", () => {
  const day = new Date(2026, 11, 15, 23, 30);
  assert.equal(makeSlug("DoorDash drivers!", day), "2026-12-15_doordash-drivers");
  assert.equal(makeSlug("Café's menu", day), "2026-12-15_cafes-menu");
  assert.equal(makeSlug("../../etc", day), "2026-12-15_etc");
  assert.equal(makeSlug("🎤", day), "2026-12-15_untitled");
});

test("file types", () => {
  assert.equal(safeExtension("Take 1.WAV"), "wav");
  assert.equal(safeExtension("x.w/../av"), "");
  assert.ok(looksLikeAudio({ file_name: "a.m4a", mime_type: "video/mp4" }));
  assert.ok(looksLikeAudio({ mime_type: "audio/x-wav" }));
  assert.ok(!looksLikeAudio({ file_name: "a.pdf", mime_type: "application/pdf" }));
});

test("24-bit WAV has no warnings", () => {
  const info = probe({ codec_name: "pcm_s24le", sample_rate: "48000", channels: 1, bits_per_sample: 24, duration: "75.4" });
  assert.equal(info.bitDepth, 24);
  assert.deepEqual(qualityWarnings(info), []);
  assert.match(formatReport("s", info), /48 kHz\nBit depth: 24-bit\nChannels: mono\nDuration: 1:15/);
});

test("16-bit FLAC at 22 kHz warns about both", () => {
  const info = probe({ codec_name: "flac", sample_rate: "22050", channels: 2, bits_per_sample: 0, bits_per_raw_sample: "16" }, { duration: "60" });
  assert.equal(info.durationS, 60);
  assert.equal(qualityWarnings(info).length, 2);
});

test("AAC is lossy with no bit depth", () => {
  const info = probe({ codec_name: "aac", sample_rate: "44100", channels: 1, bits_per_sample: 0 });
  assert.equal(info.bitDepth, null);
  assert.equal(qualityWarnings(info).length, 1);
});

test("no audio stream", () => {
  assert.throws(() => parseProbe('{"streams":[]}'), NotAudioError);
});

test("durations", () => {
  assert.equal(formatDuration(59.6), "1:00");
  assert.equal(formatDuration(null), "unknown");
});

test("config needs a numeric chat ID", () => {
  assert.throws(() => loadConfig({ BOT_TOKEN: "1:a" }), /ALLOWED_CHAT_ID/);
  assert.equal(loadConfig({ BOT_TOKEN: "1:a", ALLOWED_CHAT_ID: "42" }).allowedChatId, 42);
});

test("looks named in a caption or feedback", () => {
  assert.deepEqual(askedLook("doordash dispatch, look: Blueprint"), { text: "doordash dispatch", look: "blueprint", unknown: null });
  assert.deepEqual(askedLook("look: voxel. Pizza ovens"), { text: "Pizza ovens", look: "voxel", unknown: null });
  assert.deepEqual(askedLook("pizza (look: “deco”)"), { text: "pizza", look: "deco", unknown: null });
  assert.deepEqual(askedLook("pizza, look: pixar"), { text: "pizza", look: null, unknown: "pixar" });
  assert.equal(askedLook("look: voxel\n\nno, look: clay").look, "clay");
  assert.deepEqual(askedLook("doordash #look-Blueprint dispatch"), { text: "doordash dispatch", look: "blueprint", unknown: null });
  assert.deepEqual(askedLook("#look-voxel pizza ovens"), { text: "pizza ovens", look: "voxel", unknown: null });
  assert.deepEqual(askedLook("pizza #look-pixar"), { text: "pizza", look: null, unknown: "pixar" });
  for (const look of LOOKS) assert.equal(askedLook(`x #look-${look}`).look, look);
  for (const text of ["how restaurants look clean", "overlook: a hotel", "make it look better"]) assert.deepEqual(askedLook(text), { text, look: null, unknown: null });
});

test("the bot and the house film know the same looks", () => {
  const brand = readFileSync(join(REPO, "videos/_house/brand.py"), "utf8");
  assert.deepEqual([...brand.match(/^LOOKS = \[(.*)\]/m)![1]!.matchAll(/'(\w+)'/g)].map((m) => m[1]).sort(), [...LOOKS].sort());
});

test("saved styles named in a caption, feedback or script file", () => {
  const ask = (text: string) => {
    const { text: rest, style, unknown } = askedStyle(REPO, text);
    return [rest, style?.name ?? null, unknown];
  };
  const name = "sports-pixel-arcade";
  assert.deepEqual(ask("Bears odds, style: sports-pixel-arcade, in navy"), ["Bears odds, in navy", name, null]);
  assert.deepEqual(ask("Bears odds #style-sports-pixel-arcade"), ["Bears odds", name, null]);
  assert.deepEqual(ask("Style: Sports-Pixel-Arcade"), ["", name, null]);
  assert.deepEqual(ask("Bears odds, style: nope"), ["Bears odds", null, "nope"]);
  assert.deepEqual(ask("Bears odds, style: sports-data"), ["Bears odds", null, null]);
  assert.deepEqual(ask("change the style of the bars, look: clay"), ["change the style of the bars, look: clay", null, null]);
  assert.deepEqual(askedStyle(REPO, "style: ../../videos").style, null);
  const script = (line: string) => styleInScript(REPO, `# Title\n\n**Video ID:** x\n${line}\n\n## 1. Script\nHi`);
  assert.equal(script(`**Style:** ${name}`)?.style.name, name);
  assert.equal(script(`Style: ${name}, in navy and orange`)?.more, "in navy and orange");
  assert.equal(script("**Style:** Sports 2D Data"), null, "a script can say anything there");
  assert.deepEqual(["pixel-arcade", "a", "x".repeat(41), "A-b", "a--b", "a/b", "", "deco", "sports-data", "none"].map((n) => nameProblem(n) === null), [true, true, false, false, false, false, false, false, false, false]);
  assert.deepEqual(palette("COLORS.update(accent='#ef3340', ink='#FFFFFF')\nDARK, SOFT, WINE = '#100C14', COLORS['ink'], '#641934'\n", "sports"), ["accent #EF3340", "ink #FFFFFF", "DARK #100C14", "WINE #641934"]);
  assert.match(palette("", "sports")[0]!, /^background #/);
  for (const style of listStyles(REPO)) assert.ok(style.about && style.bestUse && style.preview && style.source.commit, style.name);
});

test("the look goes in the video's own line of the index", () => {
  const index = "# Videos\n\n- d · `a` · topic · props\n- d · `a2` · voxel · topic\n";
  assert.equal(recordLook(index, "a", "clay"), index.replace("`a` ·", "`a` · clay ·"));
  assert.equal(recordLook(index, "a2", "deco"), index.replace("voxel", "deco"));
  assert.equal(recordLook(recordLook(index, "a", "clay")!, "a", "clay"), recordLook(index, "a", "clay"));
  assert.equal(recordLook(index, "b", "clay"), null);
});

test("what can be typed while checking a transcript", () => {
  for (const text of ["cut 0:47–0:48", "Cut 0:47-0:48", "cut from 0:47 to 0:48.", "cut 0:47 — 0:48"]) assert.deepEqual(parseCut(text), { start: 47, end: 48 }, text);
  assert.deepEqual(parseCut("cut 1:07.2-1:08,5"), { start: 67.2, end: 68.5 });
  assert.deepEqual(["cut 47-48", "cut 0:47", "cut the intro", "please don't cut 0:47-0:48"].map(parseCut), ["unclear", "unclear", null, null]);
  for (const text of ["and it ends 0:47", "and it ends, around 0:47", "0:47 and it ends", 'I say "and it ends" twice at 0:47', "and it ends (0:47)", "and it ends at around 0:47"]) {
    assert.deepEqual(parsePhrase(text), { phrase: "and it ends", about: 47 }, text);
  }
  assert.deepEqual(parsePhrase("“and it ends”"), { phrase: "and it ends", about: null });
  assert.deepEqual(parsePhrase("we leave at 5:30 sharp"), { phrase: "we leave at 5:30 sharp", about: null });
  assert.deepEqual(['I say "it ends" twice', '"it ends" is repeated', 'change "it ends" to "it stops"', "I say it twice", 'the title is "Say it again"'].map(tellsOfRepeat), [true, true, false, false, false]);
});

test("the stats check, switched by a message", () => {
  for (const text of ["turn off the stats check", "Turn the stats check off please", "stop checking the stats", "disable stats checking"]) assert.equal(parseStatsSwitch(text), "off", text);
  for (const text of ["turn the stats check back on", "enable the stats check"]) assert.equal(parseStatsSwitch(text), "on", text);
  for (const text of ["7-6, nfl.com", "is the stats check on?", "check the stats on screen at 0:12", "don't turn the stats check off", "turn the music off"]) assert.equal(parseStatsSwitch(text), null, text);
});

test("stutters in a plan: what was stuttered goes, and the word itself always stays", () => {
  const word = (text: string, start: number, end: number, cut?: number) => ({ word: text, start, end, ...(cut && { cut }) });
  const plan = (words: Plan["words"], cuts: Cut[] = []): Plan => ({ length: 20, shorten_pauses: true, kept: [], pauses: [], cuts, words });
  const stutter = (start: number, end: number, words: Plan["words"] = [], next: Plan["words"][number] | null = null, cut = true) => ({ kind: "stutter" as const, start, end, cut, words, next });
  const left = (p: Plan) => p.words.filter((w) => w.cut === undefined).map((w) => [w.word, w.start, w.end]);

  // The transcript has "we" once, at the time of "w- we". The word moves to after the cut.
  const tidied = plan([word("so", 1, 1.2), word("we", 1.3, 1.8), word("go", 1.8, 2)]);
  assert.deepEqual(addStutters(tidied, [stutter(1.3, 1.5, [word("w-", 1.3, 1.5)], word("we", 1.5, 1.8))]).map((c) => c.text), ["w-"]);
  assert.deepEqual(left(tidied), [["so", 1, 1.2], ["we", 1.5, 1.8], ["go", 1.8, 2]]);
  // It has both: only the first one goes.
  const both = plan([word("the", 1, 1.2), word("the", 1.3, 1.5), word("store", 1.5, 2)]);
  addStutters(both, [stutter(1, 1.3, [word("the", 1, 1.2)], word("the", 1.3, 1.5))]);
  assert.deepEqual(left(both).map(([w]) => w), ["the", "store"]);
  // Found by its sound only, in the middle of a word that the transcript has once.
  for (const [from, to] of [[1.1, 1.3], [1.5, 1.7], [1.3, 1.6]] as const) {
    const once = plan([word("how", 0.5, 0.9), word("fast", 1, 1.8), word("they", 1.8, 2)]);
    assert.equal(addStutters(once, [stutter(from, to, [], null, false)]).length, 1);
    assert.deepEqual(left(once).map(([w]) => w), ["how", "fast", "they"], `${from}`);
    assert.ok(left(once).every(([, a, b]) => b! > a!));
  }
  // What the owner decided about stays.
  const kept = plan([word("that", 1, 1.2, 1), word("that", 1.2, 1.5)], [{ id: 1, kind: "repeat", start: 1, end: 1.2, text: "that", cut: false }]);
  assert.deepEqual(addStutters(kept, [stutter(1, 1.2, [word("that", 1, 1.2)], word("that", 1.2, 1.5))]), []);
  assert.equal(kept.cuts[0]!.cut, false);
});

test("new cuts in a plan: the words go with them, and cuts never overlap", () => {
  const word = (text: string, start: number, end = start + 0.4, cut?: number) => ({ word: text, start, end, ...(cut && { cut }) });
  const plan = (cuts: Partial<Cut>[] = []): Plan => ({
    length: 100, shorten_pauses: true, kept: [], pauses: [],
    cuts: cuts.map((c, i) => ({ id: i + 1, kind: "repeat", start: 0, end: 0, text: "", cut: true, ...c })),
    // "5-8." runs into the take that was missed.
    words: [word("Houston,", 45.2), word("5-8.", 46, 47.4), word("And", 47.7, 47.8), word("it", 47.8, 47.9), word("ends", 47.9, 48.1), word("with", 48.1, 48.2)],
  });
  const take = (start: number, ...text: string[]) => ({ start, end: start + text.length * 0.15, text: text.join(" "), words: text.map((t, i) => word(t, start + i * 0.15, start + i * 0.15 + 0.15)) });
  const said = (p: Plan) => p.words.map((w) => `${w.word}${w.cut ? `/${w.cut}` : ""}`).join(" ");

  const missed = plan();
  const found = addTakes(missed, [take(47.1, "It", "ends,"), take(47.7, "and", "it", "ends")]);
  assert.deepEqual(found.added.map(({ kind, cut, text }) => [kind, cut, text]), [["repeat", true, "It ends,"]]);
  assert.equal(said(missed), "Houston, 5-8. It/1 ends,/1 And it ends with");
  assert.equal(missed.words[1]!.end, 47.1);
  assert.equal(missed.stale, true);
  assert.deepEqual(addTakes(missed, [take(47.1, "It", "ends,"), take(47.7, "and", "it", "ends")]).added, [], "a second time there's nothing left to do");

  // The owner already typed the missing words, which puts them just after the sound of them.
  const typed = plan();
  typed.words.splice(2, 0, word("It", 47.43, 47.5), word("ends,", 47.5, 47.66));
  addTakes(typed, [take(47.1, "It", "ends,"), take(47.68, "and", "it", "ends")]);
  assert.equal(said(typed), "Houston, 5-8. It/1 ends,/1 And it ends with");
  // Or the transcript has the only take it knows of at the time of the first one.
  const early = plan();
  early.words = [word("5-8.", 46, 46.9), word("It", 47.1, 47.2), word("ends", 47.2, 47.5), word("with", 48.2, 48.3)];
  addTakes(early, [take(47.1, "It", "ends,"), take(47.7, "and", "it", "ends")]);
  assert.equal(said(early), "5-8. It/1 ends/1 and it ends with");
  // Part of it is cut already.
  const partly = plan([{ start: 47.25, end: 47.5 }]);
  partly.words.splice(2, 0, word("ends,", 47.26, 47.44, 1));
  addTakes(partly, [take(47.1, "It", "ends,", "then", "more"), take(47.75, "it", "ends")]);
  assert.equal(said(partly).match(/ends,/g)!.length, 1);

  // Far apart it's probably meant, so it's only offered.
  assert.deepEqual(addTakes(plan(), [take(10, "it", "ends"), take(47.8, "it", "ends")]).added.map((c) => c.cut), [false]);
  // What was only offered becomes a cut. New ones go in order of time, and keep their own id.
  const offered = plan([{ start: 47.1, end: 47.4, cut: false }, { start: 80, end: 81 }]);
  addTakes(offered, [take(47.1, "It", "ends,"), take(47.7, "and", "it", "ends")]);
  assert.deepEqual(offered.cuts.map(({ id, cut }) => [id, cut]), [[3, true], [2, true]]);
  assert.equal(numberOf(offered, 3), 1);

  // By hand: stops at a cut it runs into, and takes in one that's inside.
  const manual = plan([{ start: 47.6, end: 48.15 }, { start: 46.5, end: 46.6, cut: false }]);
  manual.words[2]!.cut = manual.words[3]!.cut = manual.words[4]!.cut = 1;
  const cut = addCut(manual, { kind: "manual", start: 45, end: 47.8, cut: true })!;
  assert.deepEqual([cut.start, cut.end, cut.text], [45, 47.6, "Houston, 5-8."]);
  assert.equal(said(manual), "Houston,/3 5-8./3 And/1 it/1 ends/1 with");
  assert.deepEqual(manual.cuts.map(({ id }) => id), [3, 1]);
  assert.equal(addCut(manual, { kind: "manual", start: 46, end: 47, cut: true }), null);
  assert.deepEqual([clock(47), clock(67.25), clock(5.5)], ["0:47", "1:07.3", "0:05.5"]);
});

test("timings: every run gets a line, and the summary adds them up", async (t) => {
  t.mock.method(console, "log", () => {});
  const repo = mkdtempSync(join(tmpdir(), "timings-"));
  const job = { slug: "a" } as Job;
  const by: Settings = { builder: "codex", model: "gpt-6.3-astra", effort: "high" };
  const signal = new AbortController().signal;
  assert.equal(timingSummary(repo, "a"), "", "nothing was timed yet");
  assert.equal(await timed(repo, job, 1, by, "ai_build", signal, async () => 7), 7);
  await assert.rejects(timed(repo, job, 1, by, "draft_render", signal, async () => { throw new Error("broken"); }), /broken/);
  await assert.rejects(timed(repo, job, 1, by, "draft_render", AbortSignal.abort(), async () => { throw new Error("cancelled"); }), /cancelled/);
  const lines = readFileSync(timingsFile(repo), "utf8").trim().split("\n");
  assert.deepEqual(lines.map((line) => line.split(",").slice(6).join()), ["result,builder,model,effort", ...["done", "failed", "stopped"].map((result) => `${result},codex,gpt-6.3-astra,high`)]);
  assert.equal(stepTimes(repo, "a", 1), "⏱️ AI build 0:00 · Draft render 0:00 (min:sec)");
  assert.equal(stepTimes(repo, "a", 2), "");

  const row = (slug: string, version: number, step: string, seconds: number, result = "done") => `${slug},${version},${step},x,x,${seconds},${result}`;
  const before = [row("a", 1, "transcribe", 130), row("a", 1, "ai_build", 840), row("ab", 1, "ai_build", 9999), row("a", 1, "draft_render", 60, "failed"), row("a", 1, "draft_render", 300), row("a", 2, "ai_edit", 200), row("a", 2, "archive", 40)];
  writeFileSync(timingsFile(repo), [lines[0], ...before].join("\n"));
  assert.equal(timingSummary(repo, "a"), "⏱️ Timing (min:sec)\nTranscribe: 2:10\nAI build: 14:00\nAI edit: 3:20\nDraft render: 6:00 (2 runs, 1 failed)\nArchive: 0:40\nTotal: 26:10");
  assert.equal(aiTime(repo, "a", 2), "3:20");
  writeFileSync(timingsFile(repo), [lines[0], ...before, row("a", 3, "ai_edit", 60), row("a", 3, "archive", 5)].join("\n"));
  assert.equal(timingSummary(repo, "a"), "⏱️ Timing (min:sec)\nAI edit: 1:00\nArchive: 0:05\nTotal: 1:05", "a reopened video: only what came after");

  // A file from before there were builders keeps its rows.
  writeFileSync(timingsFile(repo), `slug,version,step,start,end,duration_s,result\n${before[0]}\n`);
  await timed(repo, job, 2, { builder: "claude", model: "m", effort: null }, "ai_edit", signal, async () => {});
  const wide = readFileSync(timingsFile(repo), "utf8").split("\n");
  assert.deepEqual([wide[0], wide[1], wide.length], [lines[0], `${before[0]},,,`, 4]);
  assert.match(wide[2]!, /^a,2,ai_edit,.*,done,claude,m,default$/);
  rmSync(repo, { recursive: true });

  // A log that can't be written doesn't stop anything.
  assert.equal(await timed("/dev/null", job, 1, by, "archive", signal, async () => "ok"), "ok");
});

test("builder tags, and what they add up to", () => {
  const none = { builder: null, models: {}, effort: null, compare: false, problems: [] };
  for (const text of ["how claude works", "#astral #modeling", "a#claude, #1 tip", "c# compare"]) assert.deepEqual(askedBuilder(text), { ...none, text });
  assert.deepEqual(askedBuilder("doordash #Astra #effort-HIGH, why?"), { ...none, text: "doordash, why?", builder: "codex", effort: "high" });
  assert.deepEqual(askedBuilder("#compare #model-opus-5-5 #model-gpt-6.3-astra. Pizza").models, { claude: "claude-opus-5-5", codex: "gpt-6.3-astra" });
  assert.equal(askedBuilder("#model-sonnet x").models.claude, "sonnet");
  const wrong = askedBuilder("x #model-gemini #effort-ultra");
  assert.deepEqual([wrong.text, wrong.problems.length], ["x", 2]);

  const usual = loadDefaults({});
  const choose = (text: string, env = {}) => {
    const defaults = loadDefaults(env);
    const { problems, twin, ...job } = chooseBuilder(askedBuilder(text), defaults);
    return { ...settingsFor({ ...job, kind: "video" }, undefined, defaults), twin, problems: problems.length };
  };
  assert.deepEqual(choose("x"), { builder: "claude", model: "claude-opus-5-5", effort: null, twin: null, problems: 0 });
  assert.deepEqual(choose("x #astra"), { builder: "codex", model: "gpt-6.3-astra", effort: "high", twin: null, problems: 0 });
  assert.deepEqual(choose("x #model-gpt-6.3-astra #effort-low"), { builder: "codex", model: "gpt-6.3-astra", effort: "low", twin: null, problems: 0 });
  assert.deepEqual(choose("x #claude #model-gpt-6.3-astra"), { builder: "claude", model: "claude-opus-5-5", effort: null, twin: null, problems: 1 });
  const env = { BUILDER: "codex", CLAUDE_MODEL: "opus", CLAUDE_EFFORT: "medium", CODEX_MODEL: "gpt-6.3-astra", CODEX_EFFORT: "low" };
  assert.deepEqual(choose("x", env), { builder: "codex", model: "gpt-6.3-astra", effort: "low", twin: null, problems: 0 });
  assert.deepEqual(choose("x #claude #effort-high", env), { builder: "claude", model: "opus", effort: "high", twin: null, problems: 0 });
  assert.deepEqual(choose("x #compare", env), { builder: "claude", model: "opus", effort: "medium", twin: { model: null }, problems: 0 });

  // A change goes to the job's own builder, whatever the default is. Without a model set, a small one is enough for Claude.
  const job = { engine: "claude", model: null, effort: null, kind: "video" } as const;
  assert.equal(settingsFor(job, "change", usual).model, "claude-sonnet-5-5");
  assert.deepEqual(settingsFor(job, "change", loadDefaults(env)), { builder: "claude", model: "opus", effort: "medium" });
  assert.equal(settingsFor({ ...job, engine: "codex" }, "change", usual).builder, "codex");
  assert.equal(settingsFor({ ...job, engine: "codex", kind: "script" }, undefined, usual).builder, "claude");
  for (const bad of [{ BUILDER: "gemini" }, { CLAUDE_MODEL: "gpt-6.3-astra" }, { CODEX_EFFORT: "huge" }]) assert.throws(() => loadDefaults(bad), /in \.env is/);
  assert.equal(loadDefaults({ BUILDER: " Astra ", CLAUDE_MODEL: "" }).builder, "codex");
});

test("Codex runs can only write in the film's folder, and never ask", () => {
  const repo = mkdtempSync(join(tmpdir(), "codex-"));
  mkdirSync(join(repo, "videos/sports/a/data"), { recursive: true });
  writeFileSync(join(repo, ".env"), "x");
  const run = { prompt: "p", model: "m", effort: "low", sessionId: null, folder: "videos/sports/a", readOnly: ["channels", "videos/sports/a/data"] };
  const args = codexArgs(repo, run);
  const film = args.find((arg) => arg.startsWith("permissions.film="))!;
  assert.deepEqual([args[0], args.at(-1), args[args.indexOf("--model") + 1]], ["exec", "p", "m"]);
  for (const value of ['approval_policy="never"', 'default_permissions="film"', 'model_reasoning_effort="low"']) assert.equal(args[args.indexOf(value) - 1], "-c", value);
  assert.deepEqual([...film.matchAll(/"([^"]+)"="write"/g)].map((m) => m[1]), [join(repo, run.folder)]);
  assert.ok(film.includes(`"${join(repo, ".env")}"="deny"`) && film.includes(`"${join(repo, run.folder, "data")}"="read"`) && film.includes("network={enabled=false}"));
  assert.ok(!args.some((arg) => /danger|bypass|yolo|--sandbox/.test(arg)));
  const again = codexArgs(repo, { ...run, sessionId: "s" });
  assert.deepEqual([again.slice(0, 2), again.slice(-2)], [["exec", "resume"], ["s", "p"]]);
  assert.ok(again.includes(film) && again.includes('model_reasoning_effort="low"'), "a continued run doesn't remember these");
  rmSync(repo, { recursive: true });
});
