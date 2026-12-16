# Notes: packers-playoff-path-wk15-2026-2

**House film:** `videos/sports/_house`

## Versions

### v1 · 2026-12-16

Built all 16 scene-list rows in order as 19 shots, 65.71 seconds at 1080×1920 and 30 fps. Used the sports house palette, typography, captions, source tags, score and effects. No host or sponsor. All 202 words match the confirmed word file. The local ContinuousTake uses the full 64.55-second WAV without shot fades or the usual end trim. No cuts.

The house PlayerCard, Scoreboard and ComparisonBars handle the team, final score and tied records. New Canvas components in playoff.py add a moving field marker, a cut line, cards with multiple stats and a schedule that builds as the voice names each opponent. The opponent bars show the fraction of games won. The four opponent tiles return for Lambeau and Christmas so the road game is easy to pick out.

**Numbers and scene choices**

- The voice and captions say 6-7 for Green Bay at 0:04 and the Rams at 0:14. The charts use the supplied 7-6 for both. The gap to Seattle and an 11-6 finish after four wins agree with the charts. Stats checking was off.
- Row 1 says “1 game back” because ninth is two places below seventh. Row 3 uses actual seeds and a playoff line, which the house ranking table cannot show.
- Row 5 shows the Rams' one head-to-head win. The supplied material has no Green Bay head-to-head zero. The spoken “zero room” is a figure of speech.
- Rows 7–10 use opponents and venues. The voice and source files do not number Green Bay's remaining weeks. Row 14 therefore plots a dashed projection by opponent with only the supplied endpoints labelled.
- Row 12 splits at the twist to show the two matchups on their own. Row 13 uses a matchup board because the house scoreboard requires scores. “Unless they tie” qualifies the narration. Row 15 compares three teams on one scale because the house bars accept two. Row 16 gives the four games, Christmas in Chicago and the prediction separate beats.
- No existing stat value changed. Added Seattle and LA ranks, Week 12, and Weeks 16 and 18 from the corresponding labels in data/sources/script-stats.json. Added the one-game gap and three-week span from the voice. Shortened the projection and standings credits for readability, keeping the derivation and corroboration in the entries.

**Context checks**

The [Packers schedule](https://www.packers.com/schedule/2026/) confirms the November result and Christmas at Chicago. The [Seattle schedule](https://www.nfl.com/schedules/2026/by-team/seattle-seahawks) confirms the venues, and the [NFL's championship recap](https://amp.nfl.com/news/social-media-reacts-to-seahawks-win-over-patriots-in-super-bowl-lx) confirms the defending champion. The [wild-card rules](https://amp.nfl.com/standings/tie-breaking-procedures) support LA's two-team advantage. The [NFL overtime rule](https://media.nfl.com/content/dam/communications/Official%20Playing%20Rules/2025%20Official%20Playing%20Rules.pdf#page=72) allows a regular-season tie. Winning out is a scenario. The supplied data don't establish that every game is a must-win or that 11-6 guarantees a berth. A rival's loss helps the chase without adding a Packers win.

**Review**

Opened the stills, cuts, safe-zone sheets and motion strips. Improved the first frames of the standings and Rams comparison, separated the moving point from the initial record, and shortened crowded source lines. Regenerated and inspected all final sheets, including nine motion strips. kit.py passed without notes. The mix measured −14.1 LUFS. Draft rendering stays with the bot.

The house could reuse SeedTable for standings with a cutoff and Schedule for opponent reveals. A continuous audio option would preserve pre-edited takes across shot changes.
