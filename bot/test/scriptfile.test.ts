// Reading script files, in the different ways people (and AIs) lay them out.
import assert from "node:assert/strict";
import { test } from "node:test";
import { REPO } from "../src/command.ts";
import { compareScript, folderName, isoDay, isUsable, parseScriptFile } from "../src/scriptfile.ts";

const TODAY = "2026-12-16";
const read = (text: string) => parseScriptFile(text, TODAY);

const FULL = `# Who is the best scorer?

**Video ID:** \`nba-001\`
**Title:** Who is the best scorer in the league?

## Voiceover script

**[0:00–0:03] Hook:** Who is the *best* scorer? [pause] It's not who you think.

Dre Holt won the title with 29.3 points a game.

(beat)

## Scene list

| # | VO line | Component | Data keys | Notes |
|---|:---|---|---|---|
| 1 | Who is the best scorer? | StatCard | \`holt_points\` | Orange \\| bold |
| 2 | Dre Holt won the title | RankingTable + SourceTag | holt_points, marlow_by_season[2025] | |
| 3 | Closing | Headline | — | |

## stats.json

\`\`\`json
{"video_id": "nba-001", "stats": [
  {"key": "holt_points", "value": 29.3, "label": "Dre Holt, points per game", "source": "League site", "as_of": "2026-12-10"},
  {"key": "marlow_by_season", "value": [{"season": "2024", "points": 25.1}, {"season": "2025", "points": 28.4}], "label": "Marlow", "source": "League site", "as_of": "Dec 10, 2026"},
  {"key": "shooting", "value": "47.3%", "label": "Shooting", "source": "League site", "as_of": "12/10/2026"},
  {"key": "team", "value": "Bay Harbor", "label": "Team", "source": "League site", "as_of": "2026-12-10"}
]}
\`\`\`

## Check list

**Verified:**
- [x] Holt's average

**Not 100% sure:**
- [ ] Marlow's 2024 average, two sites differ
- [ ] Whether Holt still plays for Bay Harbor
  as of this week

**To do:**
- Thumbnail
`;

test("a complete script file", () => {
  const s = read(FULL);
  assert.deepEqual([s.videoId, s.title, s.problems, s.hasCheckList], ["nba-001", "Who is the best scorer in the league?", [], true]);
  assert.deepEqual(s.lines, ["Who is the best scorer?", "It's not who you think.", "Dre Holt won the title with 29.3 points a game."]);
  assert.deepEqual(s.scenes.map(({ component, keys }) => [component, keys]), [
    ["StatCard", ["holt_points"]], ["RankingTable + SourceTag", ["holt_points", "marlow_by_season"]], ["Headline", []],
  ]);
  assert.deepEqual(s.scenes[0]!.other, { "#": "1", Notes: "Orange | bold" });
  assert.deepEqual(s.stats!.map(({ key, value, x, as_of, suffix }) => ({ key, value, x, as_of, suffix })), [
    { key: "holt_points", value: 29.3, x: undefined, as_of: "2026-12-10", suffix: undefined },
    { key: "marlow_by_season", value: [25.1, 28.4], x: ["2024", "2025"], as_of: "2026-12-10", suffix: undefined },
    { key: "shooting", value: 47.3, x: undefined, as_of: "2026-12-10", suffix: "%" },
    { key: "team", value: "Bay Harbor", x: undefined, as_of: "2026-12-10", suffix: undefined },
  ]);
  assert.deepEqual(s.unsure, ["Marlow's 2024 average, two sites differ", "Whether Holt still plays for Bay Harbor as of this week"]);
});

test("other layouts of the same parts", () => {
  const s = read(`---
video_id: "NFL 2026/07"
title: "Chiefs by the numbers"
---
# Script: something else

### VO Script
> 1. First line here.
> 2. Second line here.

### Scenes
| Voiceover | Visual | Stats used |
| --- | --- | --- |
| First | LineChart | stats.a-b and c |

### Stats
\`\`\`
{"a-b": {"value": "1,200", "label": "A", "source": "S", "as_of": "10 Dec 2026"}, "c": {"value": {"2024": 1, "2025": 2}, "label": "C", "source": "S", "as_of": "2026-12-10"}}
\`\`\`

### Check list
- Spelling: done
- Not 100% sure: the 1,200 is from last week
- The second line (not 100% sure)
`);
  assert.deepEqual([s.videoId, folderName(s.videoId), s.title, s.problems], ["NFL 2026/07", "NFL-2026-07", "Chiefs by the numbers", []]);
  assert.deepEqual(s.lines, ["First line here.", "Second line here."]);
  assert.deepEqual(s.scenes[0]!.keys, ["a_b", "c"]);
  assert.deepEqual(s.stats!.map(({ key, value }) => [key, value]), [["a_b", 1200], ["c", [1, 2]]]);
  assert.deepEqual(s.unsure, ["the 1,200 is from last week", "The second line"]);

  const heading = read("## Video ID\nabc\n## Script\nHi there you.\n## Check list\n### Sure\n- a\n### Not 100% sure\n- b\n1. c\n### Later\n- d");
  assert.deepEqual([heading.videoId, heading.unsure], ["abc", ["b", "c"]]);
  assert.deepEqual(read("## Script\nHi.\n## Not 100% sure\n- x\n## Notes\n- y").unsure, ["x"]);
  assert.deepEqual(read("| Video ID | Title |\n|---|---|\n| q-1 | Big one |\n\n## Script\nHi.").videoId, "q-1");
  assert.deepEqual(read("## Script\nHi.\n## Check list\n| Item | Status |\n|---|---|\n| Points | OK |\n| Team | Not 100% sure |").unsure, ["Team"]);
  assert.deepEqual(read("## Script\nHi.\n## Check list\nNot 100% sure:\n- None").unsure, []);
  assert.deepEqual(read("## Script\nHi.\n## Check list\nNot 100% sure:\n- a\n\nSome remark.\n\n- b").unsure, ["a", "b"]);
  assert.deepEqual(read("## Script\nHi.\n## Not 100% sure\nThe total of 12.").unsure, ["The total of 12."]);
});

test("what's wrong with the stats is said, and nothing is filled in", () => {
  const stats = (block: string, table = "") => read(`## Script\nHi.\n${table}\n## stats.json\n\`\`\`json\n${block}\n\`\`\`\n`).problems;
  const entry = { key: "a", value: 1, label: "A", source: "S", as_of: "2026-12-10" };
  for (const field of ["key", "value", "label", "source", "as_of"]) assert.match(stats(JSON.stringify([{ ...entry, [field]: undefined }])).join(), new RegExp(`has no ${field}`));
  assert.deepEqual(stats(JSON.stringify([{ ...entry, value: 0 }])), []);
  assert.match(stats(JSON.stringify([{ ...entry, as_of: "2025-26 season" }])).join(), /I need one day/);
  assert.match(stats(JSON.stringify([{ ...entry, as_of: "2027-01-01" }])).join(), /in the future/);
  assert.match(stats(JSON.stringify([{ ...entry, value: [{ a: 1 }, null] }])).join(), /can't read its list/);
  assert.match(stats(JSON.stringify([{ ...entry, value: [1, 2] }])).join(), /can't read its list/);
  assert.match(stats(JSON.stringify([entry, entry])).join(), /there twice/);
  assert.match(stats("{oops").join(), /isn't valid JSON/);
  assert.match(stats("[]").join(), /no stats in it/);
  assert.match(stats(JSON.stringify({ a: 5 })).join(), /a has no label, source and as_of/);
  const table = "## Scene list\n| VO line | Component | Data keys |\n|---|---|---|\n| Hi | StatCard | a, b |\n";
  assert.deepEqual(stats(JSON.stringify([entry]), table), ['Scene 1 ("Hi") uses b, which isn\'t in stats.json.']);
  assert.equal(read(`## Script\nHi.\n${table}`).problems.length, 1, "keys without any stats block");
  assert.match(read("## Scene list\n| A | B |\n|---|---|\n| 1 | 2 |").problems.join(), /needs a column/);
  assert.match(read("## Script\nHi.\n## Check list\nI'm not 100% sure about").problems.join(), /which items/);
  assert.equal(isUsable(read("# Shopping\n- milk")), false);
  assert.deepEqual(["2026-02-30", "Dec 2026", "December 10th, 2026", "1/2/2026"].map(isoDay), [null, null, "2026-12-10", "2026-01-02"]);
});

test("records, names, lists of games and tables are stats too", () => {
  const value = (v: unknown) => {
    const s = read("## Script\nHi.\n## stats.json\n```json\n" + JSON.stringify([{ key: "a", value: v, label: "Games", source: "S", as_of: "2026-12-10" }]) + "\n```");
    assert.deepEqual(s.problems, []);
    return s.stats!.map(({ key, value, x }) => [key, value, ...(x ? [x.join()] : [])]);
  };
  assert.deepEqual(value("9-4-1"), [["a", "9-4-1"]]);
  assert.deepEqual(value(["at Bears", "vs Ravens"]), [["a", ["at Bears", "vs Ravens"], "1,2"]]);
  assert.deepEqual(value([{ team: "Bears", wins: 10 }, { team: "Lions", wins: 8 }]), [["a", [10, 8], "Bears,Lions"]]);
  assert.deepEqual(value({ Bears: "10-4", Lions: "8-6" }), [["a", ["10-4", "8-6"], "Bears,Lions"]]);
  assert.deepEqual(value([{ week: 16, opponent: "Bears", date: "Dec 20" }, { week: 17, opponent: "Ravens", date: "Dec 27" }]), [
    ["a", ["16 · Bears · Dec 20", "17 · Ravens · Dec 27"], "1,2"], ["a_week", [16, 17], "1,2"], ["a_opponent", ["Bears", "Ravens"], "1,2"], ["a_date", ["Dec 20", "Dec 27"], "1,2"],
  ]);
});

test("folder names can't leave their folder", () => {
  assert.deepEqual(["../../etc/passwd", "_house", "a.new", "a b", "$(rm -rf ~)", "..", "`x`"].map(folderName), ["etc-passwd", "house", "a-new", "a-b", "rm--rf", "", "x"]);
});

test("the recording against the script", async () => {
  const lines = ["Holt won with 29.3 points a game.", "He hit fifty-one percent.", "It cost $5 million.", "The runner-up was better."];
  const differ = async (said: string) => (await compareScript(REPO, lines, said, AbortSignal.timeout(20_000))).differences.map(({ line, numbers }) => [line, numbers]);
  assert.deepEqual(await differ("Holt won with 29.3 points a game. He hit 51%. It cost 5 million dollars. The runner up was better."), []);
  assert.deepEqual(await differ("Holt won with 30.1 points a game. He hit 51%. It cost 5 million dollars. The runner up was much better."), [[1, true], [4, false]]);
  assert.deepEqual(await differ("Holt won with 29.3 points a game. It cost 5 million dollars. The runner up was better."), [[2, true]]);
  assert.ok((await compareScript(REPO, lines, "Something about pizza and nothing else.", AbortSignal.timeout(20_000))).same < 0.4);
  assert.deepEqual((await compareScript(REPO, lines, "", AbortSignal.timeout(20_000))).same, 0);
});
