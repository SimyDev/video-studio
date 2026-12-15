import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { addToGlossary, findNames, GLOSSARY, nameHint, readGlossary } from "../src/glossary.ts";
import { correctWords, transcriptText, type Word } from "../src/transcript.ts";

const root = mkdtempSync(join(tmpdir(), "transcript-test-"));
mkdirSync(join(root, "memory"));
after(() => rmSync(root, { recursive: true, force: true }));

/** Each word takes 0.4 s and starts half a second after the last. */
const said = (text: string): Word[] => text.split(" ").map((word, i) => ({ word, start: i / 2, end: i / 2 + 0.4 }));
const names = (before: string, after: string) => {
  const { words, changed } = correctWords(said(before), after);
  return findNames(words, changed);
};

test("the text joins the recognizer's split hyphens", () => {
  assert.equal(transcriptText(said("your door -dash order - now")), "your door-dash order - now");
});

test("a merged name takes the time of both words, and the rest don't move", () => {
  const old = said("a system called deep red jumps in.");
  const { words, kept } = correctWords(old, "A system called DeepRed jumps in.");
  assert.deepEqual(words.map((w) => w.word), ["A", "system", "called", "DeepRed", "jumps", "in."]);
  assert.deepEqual(words[3], { word: "DeepRed", start: 1.5, end: 2.4 });
  assert.deepEqual([words[2]!.start, words[4]!.start, words[5]!.end], [1, 2.5, 3.4]);
  assert.ok(kept > 0.7);
});

test("split, added and removed words stay in order and inside their gap", () => {
  const split = correctWords(said("the paying distance."), "the pay and distance.").words;
  assert.deepEqual(split.map((w) => w.word), ["the", "pay", "and", "distance."]);
  assert.equal(split[1]!.start, 0.5);
  assert.equal(split[2]!.end, 0.9);
  assert.equal(split[3]!.start, 1);

  for (const text of ["one more two three", "one two", "zero one two three four five", "one\n\ntwo  three"]) {
    const { words } = correctWords(said("one two three"), text);
    assert.deepEqual(words.map((w) => w.word), text.split(/\s+/));
    for (const [i, w] of words.entries()) {
      assert.ok(w.end > w.start, `${text}: ${w.word}`);
      assert.ok(i === 0 || w.start >= words[i - 1]!.start, `${text}: ${w.word}`);
    }
  }
});

test("other text is recognizable as not this recording", () => {
  assert.ok(correctWords(said("the moment you hit place order"), "can you make it blue").kept < 0.5);
});

test("names are learned, ordinary rewording isn't", () => {
  assert.deepEqual(names("called deep red jumps", "called DeepRed jumps"), ["DeepRed"]);
  assert.deepEqual(names("your doordash order", "your DoorDash order"), ["DoorDash"]);
  assert.deepEqual(names("at taco belle. they", "at Taco Bell. They"), ["Taco Bell"]);
  assert.deepEqual(names("about door dash's drivers", "about DoorDash's drivers,"), ["DoorDash"]);
  assert.deepEqual(names("uses gpt 6 now", "uses GPT-6 now"), ["GPT-6"]);
  // Rewording, sentence starts, new punctuation, "I" and weekdays.
  assert.deepEqual(names("the paying distance. they go", "the pay and distance. They go"), []);
  assert.deepEqual(names("it works so your dinner", "It works. So your dinner"), []);
  assert.deepEqual(names("when i'm out on friday", "when I'm out on Friday"), []);
  // A name that was already right isn't a correction.
  assert.deepEqual(names("DoorDash sent a car", "DoorDash sends a car"), []);
});

test("the glossary keeps one spelling per name, newest last", async () => {
  assert.deepEqual(await readGlossary(root), []);
  assert.deepEqual(await addToGlossary(root, ["Deep Red", "DoorDash"]), ["Deep Red", "DoorDash"]);
  assert.deepEqual(await addToGlossary(root, ["DoorDash", "DeepRed"]), ["DeepRed"]);
  assert.equal(readFileSync(join(root, GLOSSARY), "utf8"), "DoorDash\nDeepRed\n");
});

test("the hint starts with the caption, then the newest names, and has a limit", () => {
  assert.equal(nameHint("doordash\ndrivers", ["Old", "New"]), "doordash drivers, New, Old");
  assert.equal(nameHint("", ["A"]), "A");
  assert.equal(nameHint("doordash drivers", ["DoorDash", "DeepRed"]), "DoorDash drivers, DeepRed");
  const long = nameHint("topic", Array.from({ length: 500 }, (_, i) => `Name${i}`));
  assert.ok(long.startsWith("topic, Name499") && long.length <= 700);
  writeFileSync(join(root, GLOSSARY), "");
});
