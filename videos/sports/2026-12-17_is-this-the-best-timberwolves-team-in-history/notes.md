# Notes: 2026-12-17_is-this-the-best-timberwolves-team-in-history

**House film:** `videos/sports/_house-hyper` (kit: hyper) · **Look:** Wolf moon (`looks/v7-1/a`) · **Stats check:** off (`data/unchecked`)

## Where it comes from
The owner's hyper kit test of Dec 16: the bot rebuilt the Wolves video by itself in a copy of the repo, as `2026-12-16_is-this-the-best-timberwolves-team-in-history-4` v7 ("Wolf moon"), and sent it as `wolves-hyper-full-test.mp4` (720 wide). That copy was only in a Claude session's scratch folder, so the film was copied here as its own film: `-4` in the real repo is classic, and a film stays in its kit. The test render is kept as `out/preview-wolf-moon-test.mp4`.

## Versions

### v1 (2026-12-17)
Owner: make the Dec 17 changes on the Wolves HyperFrames video: the new recording (`best_minnesota_team_ever_dec_17_1.wav`, cleaned by the bot) and the new script file (`best-wolves-team-ever_dec_17_1.md`). "Just an audio swap and some text changes." The look, places and camera are the test's. 15 shots, 88.9 s, all of the cleaned take.

What changed from the test:
- `voice/` is the new cleaned take and its words. The script in `film.py` is the same as classic `-4` v7: the new words, with the transcriber's mishearings written as the script file spells them (Ayo, LaMelo, Jaden, "career high of", Gobert, "an elite", "Minnesota Timberwolves").
- Stats as in classic `-4` v7, from the script's Dec 17 check list (`data/sources/check-list-2026-12-17.txt`, through Dec 16), which the owner chose: 20-8, 71%, 59-win pace, 28 games, +8.3, defensive rating 107.7, rank 2, 17-7. Points for and against per game are calculated from the game-log totals.
- Cues moved to the new words: "20-8" and "17-7" are one word each now, so the losses come in .35 s and .4 s into them. 71%, 59, "top" (was "number"), 8.3, the second "2004" in the margin row (the first is "per game in 2004"), LaMelo, 28.
- `places.js`: the defense line under the backboard said "best in the NBA". It now says "top 2 in the NBA" from `wolves_2027_drtg_rank_plain`. The backboard shows "#2 DEFENSE".

Voice and screen: "in 2004" after "8.3 points per game" is in the transcript as said. Rows 12 and 13 show points per game that aren't said (Dec 16, 27 games).
Claims with no data behind them: Garnett's MVP season, back to back, "no Wolves team ever", knee injury, McDaniels' 34 (source "Voiceover"), Gobert.

### v2 (2026-12-17)
Owner: at 0:32, "back to back" is the Western Conference finals of 2024 and 2025, so the finals shot should say 2024 and 2025, not 2004 and 2024. And use the new recording `best_timberwolves_dec_17th_2.wav`, as it is ("the audio is completely clean").
- `voice/take.wav` is that recording, uncut and not cleaned (86.6 s). Transcribed with `bot/python/align.py`. Numbers the recognizer split in two ("20 -8", "8 .3", "71 %") were joined back in `take.words.json`. 87.6 s.
- `film.py`: the new words. "career half" is written "career high of". The margin row no longer says "in 2004", so `t04` is the first "2004" again. `NOT_STATS` has 2025 and 2024-25.
- `places.js`, finals: "2024" and "2025", with "2023-24" and "2024-25" under them, in place of 2004 / 2024 and their wins. 2024-25's wins aren't in `stats.json`, so no win totals are shown there. Fact checked: Minnesota lost the West finals in 2024 (Dallas) and 2025 (Oklahoma City).
- Everything else as v1. `out/preview-v2.mp4`.

## The look (from the test build)
**Idea:** one night with the pack under a basketball moon, where every number is something in that night you can count or measure. Every game of the season is a light in the sky over the lake. It wouldn't fit another team: the Timberwolves' own wolves, Minnesota's lakes and pines, aurora green.

Files: `look.py` is the still's. `world.js` has the still's sky and lake shader, extended with flat-topped beams and dawn, plus the camera moves between places (whip pans past a near pine or a bank of mist, and pushes in), and the print finish. `places.js` holds the places, starting with the still's own `draw` as the first one. `brush.js` has the still's brushes (pines, snow, wolves, the ball moon) plus new ones: a pine with a bough per win, a front-facing wolf with eyes, a pine from above and paw prints. The wolves are the still's PhyloPic shapes (CC0), read from `looks/v7-1/a/assets/`.

The camera's path, one place per row:
1-3 the still's ridge, where the lead wolf blows away as snow on "without" ("NO EDWARDS"). Then the lake, where 20 green and 7 grey lights become 61 of 82. The frame at "a 74% win rate" (10.3 s) matches the still.
4 a clearing with a pine per season and a bough per win: 2026-27 has 20 lit boughs plus outlines up to the 61 pace, then 2003-04 grows to 58 and 2023-24 to 56, under a dashed line at "58 to beat".
5 two wolves sit back to back in front of the moon, which spins on "Jordan". The text is "West finals", 2004 and 2024.
6 a hoop nailed to a pine, with the pack pacing under it. "NOT LUCK", then "#1 DEFENSE" on the backboard and defensive rating 107.2.
7 a canyon whose gaps are as wide as the margins: a wolf leaps 8.8, another 5.4, with a tick per point.
8 a cave mouth with an icicle per point: 6.5 icicles, "#1 DEFENSE 2023-24".
9 the snow from above, with a paw print per point in three trails (5.4, 6.5, 8.8): "Bigger than both".
10 one wolf on a knoll under 27 moons, one per game: 4 lit, 23 dark, "Last game Oct 26".
11 three ridges with a wolf per game since: 17 on two ridges, 6 on the third.
12 a push through the deep forest ("HELLA DEEP"). Ayo Dosunmu and LaMelo Ball step out, 18 points a game each.
13 six wolves under beams as high as their points. McDaniels' beam jumps to his career high of 34 on "34", then a giant front-facing wolf rises on "Rudy Gobert".
14 the season as a trail up a mountain with a lantern per game: 27 of 82 lit. Then the pack faces you under the moon, the lead wolf comes back together out of snow on "Anthony Edwards comes back", and their eyes light on "scary".
15 first light over the lake: "Best ever? / Or too early? / Tell me in the comments", while the 27 lights fade into the dawn.

Departures from the plan:
- Rows 4, 7, 9: three seasons, so not `ComparisonBars`. They're pines with a bough per win, canyon gaps, and paw trails.
- Row 5: no stat. It shows "West finals" with 2004, 2024 and their wins. "Back to back" isn't written on screen (2004 and 2024 aren't consecutive seasons); the two wolves sit back to back instead.
- Row 6: no data for a top 5, so it shows the #1 rank and the defensive rating.
- Row 7 shows 8.8 and 5.4; the 6.5 comes in row 8, as in earlier versions.
- Row 9's headline is "Bigger than both", not "no Wolves team ever": only three seasons are in the data.
- Rows 1 and 15: no StatCard. The question is written in the sky.
- Row 12: "about 18 a game" isn't said, but 18 and 18 are on screen. Row 13: six beams with PPG, which aren't said.
- `kit.py` notes "DOUBLE" as a number. It isn't one.


For the house film (v7): `kit.js` could give each frame's places their own layers, so two places can be drawn during a move (this film does it with slots `b0`/`b1` and a final pass). Also, the shader's light row (a `Float32Array` in `s`) must be zeroed every frame: a place that doesn't write it otherwise keeps the last frame's lights and fails the redraw check. `tally`, `facing` + `eyes`, `paw` and `above` in `brush.js` could be shared.

