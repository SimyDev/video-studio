import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { PYTHON, REPO, runCommand } from "../src/command.ts";
import { readWords } from "../src/transcript.ts";

const root = mkdtempSync(join(tmpdir(), "steps-test-"));
after(() => rmSync(root, { recursive: true, force: true }));
const signal = new AbortController().signal;

test("a failing command reports the end of its output", async () => {
  await assert.rejects(runCommand("sh", ["-c", "echo noise; echo the real error >&2; exit 3"], { signal }), /the real error/);
  await assert.rejects(runCommand("sh", ["-c", "exit 3"], { signal }), /code 3/);
  await assert.rejects(runCommand("/no/such/python", [], { signal }), /ENOENT/);
});

test("a plain python3 is the venv's", async () => {
  const script = join(root, "which.sh");
  writeFileSync(script, `[ "$(command -v python3)" = "${PYTHON}3" ] || { command -v python3 >&2; exit 1; }`);
  await runCommand("sh", [script], { signal });
});

test("a command asked to stop gets time to clean up, then is killed", async () => {
  for (const [onTerm, graceMs, cleaned] of [["touch $0; exit", 5000, true], ["", 100, false]] as const) {
    const abort = new AbortController();
    const marker = join(root, `cleaned-${graceMs}`);
    let ready = () => {};
    const started = new Promise<void>((r) => (ready = r));
    const script = `trap '${onTerm || ":"}' TERM; echo ready; while :; do sleep 0.05; done`;
    const run = runCommand("sh", ["-c", script, marker], { signal: abort.signal, graceMs, onLine: ready });
    await started;
    abort.abort();
    await assert.rejects(run, { name: "AbortError" });
    assert.equal(existsSync(marker), cleaned);
  }
});

test("aborting kills the command's children too", async () => {
  const abort = new AbortController();
  const marker = join(root, "survived");
  const pidFile = join(root, "pid");
  const run = runCommand("sh", ["-c", `(sleep 1; touch ${marker}) & echo $! > ${pidFile}; wait`], { signal: abort.signal });
  while (!existsSync(pidFile)) await new Promise((r) => setTimeout(r, 10));
  abort.abort();
  await assert.rejects(run, { name: "AbortError" });
  await new Promise((r) => setTimeout(r, 1200));
  assert.ok(!existsSync(marker));
});

test("align.py saves word times in the format voice.py reads", async () => {
  // Stands in for the kit's voice.py, so this needs no speech model.
  writeFileSync(join(root, "voice.py"), "def transcribe(path, hint): return [(' How', 0, .25), (f' {hint}', .25, .5)] if path.stem == 'ok' else __import__('sys').exit('no words heard')\n");
  const align = join(import.meta.dirname, "../python/align.py");
  const take = join(root, "ok.m4a");
  writeFileSync(join(root, "ok.words.json"), "left over from an earlier run");
  await runCommand("python3", [align, root, take, "DeepRed"], { signal });
  assert.deepEqual(await readWords(take), [{ word: "How", start: 0, end: 0.25 }, { word: "DeepRed", start: 0.25, end: 0.5 }]);
  assert.ok(readFileSync(join(root, "ok.words.json"), "utf8").length > 0);
  await assert.rejects(runCommand("python3", [align, root, join(root, "bad.m4a")], { signal }), /no words heard/);
});

test("the kit's voice.py stops instead of estimating when faster-whisper can't be used", async () => {
  const kit = join(REPO, ".claude/skills/3d-animated-video/assets/starter");
  const align = join(REPO, "bot/python/align.py");
  const take = join(root, "take.wav");
  writeFileSync(take, "not really audio");
  // PYTHONPATH puts this stand-in ahead of the installed faster_whisper.
  const runWith = (module: string) => {
    writeFileSync(join(root, "faster_whisper.py"), module);
    return runCommand("env", [`PYTHONPATH=${root}`, "PYTHONDONTWRITEBYTECODE=1", PYTHON, align, kit, take], { signal });
  };
  rmSync(join(root, "voice.py"), { force: true });
  await assert.rejects(runWith("raise ImportError('gone')"), /cannot load faster-whisper \(gone\)/);
  const model = (body: string) => `class WhisperModel:\n  def __init__(self, *a, **k): pass\n  def transcribe(self, *a, **k): ${body}\n`;
  await assert.rejects(runWith(model("raise TypeError('metadata_errors')")), /failed on take.wav \(TypeError: metadata_errors\)/);
  await assert.rejects(runWith(model("return [], None")), /heard no words/);
  assert.ok(!existsSync(join(root, "take.words.json")));
});
