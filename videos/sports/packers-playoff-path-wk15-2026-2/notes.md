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

### v2 · 2026-12-16

The request was to start fresh and compare possible identities for the sports channel. I started from `videos/sports/_house` and built three complete designs. The default draft shows each on a different chapter so the bot can send them together without repeating a word. See `review/options.jpg` to compare matching frames and the README for full-film settings.

- **Lights** opens in a green stadium with falling snow. The NFC seed sits inside gold uprights. A ball crosses as the question turns into a statement. The last spot gets a moving cutoff and LA's win gets illustrated helmets.
- **Tickets** starts on “but here's the path.” Orange game stubs slide onto a perforated program. A football spins where the record will appear, and Chicago gets a snowflake on “Christmas.”
- **Orbit** starts on “Get help.” Ice-blue arcs and two circling footballs lead to the Seattle and LA matchup, a dashed projection, a comparison of current wins and a winter Chicago skyline.

All three keep the house captions, source tags, fonts, flat dark backgrounds and 1080×1920 at 30 fps. The palette, drawings, word cues, layouts and effects are local to this film. No host, logos, sponsor or end card. The voice track contains all 3,098,400 decoded samples in order. The 202 words and start and end times match the confirmed word file exactly. No cuts or fades between shots. The full recording lasts 64.55 seconds and the film runs 65.71 seconds with the final hold. The mix measured −14.1 LUFS.

**Scene decisions**

All 16 rows run in order as 19 shots. The house comparison bars are used for the tied records. The other charts use local Canvas components to support the new staging, actual seed numbers, cumulative schedule, projected line and scoreless matchup. The two extra stats are the spoken step numbers, both credited to Voiceover. No supplied value changed. Stats checking was off.

- Rows 1–3 show “1 game back” since ninth is two seed positions below seventh. At 0:04 for Green Bay and 0:14 for the Rams the audio and captions say 6-7, while the graphics show the supplied 7-6. The one-game gap and the 11-6 projection use the graphic records.
- Rows 4–5 show the Week 12 final and LA's head-to-head win. There is no sourced Green Bay head-to-head zero in the allowed data.
- Rows 6–11 show four opponents in order, their records and venues. The voice and source files do not number the individual Green Bay weeks. The opponent names serve as week labels here and on row 14.
- Row 12 separates the step from the two games so the repeated “help” lines have their own beat. Row 13 qualifies “somebody has to lose” with “A tie is possible.” Row 14 plots only the remaining stretch with the supplied start and finish. Row 15 keeps a shared scale and says rival losses help. They do not add Green Bay wins. Row 16 splits the four games, Christmas and the prediction across three shots.
- The data do not establish that winning out is required or that 11-6 clinches a berth. The film presents a possible path. Supporting context came from the [Packers schedule](https://www.packers.com/schedule/2026/), [Seattle schedule](https://www.nfl.com/schedules/2026/by-team/seattle-seahawks), [championship recap](https://www.nfl.com/news/seven-biggest-super-bowl-windows-heading-into-2026-nfl-season), [wild-card rules](https://www.nfl.com/standings/tie-breaking-procedures) and [overtime rules](https://media.nfl.com/content/dam/communications/Official%20Playing%20Rules/2025%20Official%20Playing%20Rules.pdf#page=72). No numbers came from the web.

**Review**

I checked the stills, cuts, safe zones and motion strips. I moved the stands clear of the scores, moved the starting record above the projection, reduced the Detroit ticket travel, gave its record longer to read and kept the orbiting balls clear of the headline. I reopened the final sheets, including 13 strips, all three sets of alternate stills and the comparison sheet. The kit passed for all three options and the combined draft with no stillness notes. The bot handles the video render.

The house could reuse the seeded standings with a cutoff and the schedule with word-timed reveals. A continuous narration option would also preserve pre-edited recordings across shot changes.

### v3 · 2026-12-16

Started again from `videos/sports/_house` after the request for a new visual direction. A pass hangs just outside a glove on the opening question. The hands come together on “get help” and the ball lands between them on the viewer's prediction. One sports poster design carries through the whole film. The palette is hot pink, paper white and almost black. Halftone ink, slanted bars and cut shapes carry the motion. A jersey holds the team record, each schedule row changes the landscape above it and the football becomes a Christmas ornament in Chicago.

The local Canvas code in `press.py` and `reception.py` provides the art, cards and charts. The sports house supplies the typography, caption layout and timing, two-team comparison, automatic source lines, music and checks. The caption highlight follows the local accent. No host, sponsor, team marks or end card.

**Scene decisions**

All 16 rows appear in order across 17 shots. The numbers come from the existing stats file, with no edits. Stats verification was switched off.

- Rows 1–3 show the Packers in ninth, one game behind Seattle. “One spot out” would put them eighth. The standings highlight Seattle and then shift to the Rams. The voice and captions say 6–7 for Green Bay at 0:04 and the Rams at 0:14. Both records display as 7–6. The spoken one-game gap and 11–6 projection follow the graphic records.
- Rows 4–5 show the November final and tied records. The supplied data give one Rams head-to-head win. No separate Packers head-to-head zero is available, so the comparison labels LA's win.
- Rows 6–11 give the first step and build one continuous table on Miami, the Bears, Houston and Detroit. Their records, venues and Christmas appear in the table. The allowed sources and voice omit Green Bay's individual week numbers. Opponents identify the weeks here and in the projection. The home count comes up over moving pennants.
- Rows 12–13 split the call for help from the Seattle–LA schedule. A scoreless Week 16 matchup allows for a tie. Rows 14–15 draw the dashed win-out scenario using the supplied start and finish, then compare current wins on a common scale. A rival loss can help without giving Green Bay an actual win. The supplied numbers establish neither that winning out is essential nor that it guarantees a berth.
- Row 16 gives the games left, Christmas and the prediction their own beats.

The [Green Bay schedule](https://www.packers.com/schedule/2026/) supports the November result, venues and Christmas game. The [Seattle announcement](https://www.seahawks.com/news/seahawks-2026-schedule-announced-highlighted-by-christmas-night-game) supports the defending champion label and the two Rams matchups. The [NFL tiebreaking procedures](https://www.nfl.com/standings/tie-breaking-procedures) support LA's two-club advantage. The [regular season overtime rule](https://media.nfl.com/content/dam/communications/Official%20Playing%20Rules/2025%20Official%20Playing%20Rules.pdf#page=72) explains why “somebody has to lose” needs a qualification. No web numbers were added.

**Checks**

All 202 words and times match the confirmed file exactly. The local FullTake track preserves all 3,098,400 decoded samples of the 64.55-second recording in sequence without cuts or per-shot fades. The mix measured −14.2 LUFS. Total duration is 65.71 seconds at 1080 × 1920 and 30 fps.

Reviewed the stills, cuts, safe zones and 12 motion strips. Removed premature zeroes, gave the opening football more clearance, emphasized the spoken records and trimmed stray sleeve and flagpole ends around the lower text. Rechecked the revised images. The kit passed with no stillness notes. The bot handles the draft render.

The house could adopt the schedule with word-timed row reveals and a continuous take option to preserve pre-edited audio.

### v4 · 2026-12-16

Rebuilt from `videos/sports/_house` to try a different channel identity. The pink print poster and catch from v3 give way to a side-scrolling football game. A lime runner jumps a break in the field on “not dead.” The crowd does a wave, four stars light up for the games left and the road game turns the field into a snowy Christmas scene. A star tracks the projected record. The closing jump pauses before the landing so the viewer gets to call it.

The new Canvas art in `arcade.py` and layouts in `levels.py` use dark plum, white and lime with lavender for opponents. The film keeps the house fonts, caption placement and word highlighting, automatic source credits, two-team comparison bars and music. The click pitches rise on each schedule reveal. No host, logos, sponsor or end card.

**Scene plan and numbers**

All 16 rows play in order. Rows 7–10 form one continuous schedule, row 12 has separate help and matchup beats and row 16 has separate games-left, Christmas and prediction beats. That makes 16 shots. All 32 stats come from the existing unchecked file. No data changed.

- Rows 1–3 show “1 game back.” Ninth is two places below seventh, so the requested “1 spot out” conflicts with the seeds. The supplied standings show 7–6 for both Green Bay and LA. The recording and captions say 6–7 at 0:04 and 0:14 respectively. The one-game gap and projected 11–6 finish agree with the graphic records.
- Rows 4–5 give the Week 12 score, the tied wins and losses and LA's head-to-head win. The allowed material has no separate Green Bay head-to-head zero.
- Rows 6–11 give the four opponents, records and venues, then the home count. The schedule and row 14 identify weeks by opponent. The voice and data/sources do not give Green Bay's individual week numbers.
- Rows 12–13 show the two Seattle–LA weeks, then a scoreless matchup. A tie is possible. Rows 14–15 show a conditional dashed projection and compare current wins on the same scale. A rival loss can help without adding a win to Green Bay's record. The supplied data establish neither that Green Bay must win out nor that doing so guarantees a berth. Row 16 leaves the outcome open.

The [Packers schedule](https://www.packers.com/schedule/2026/) supports the November score, venues and Christmas game. Seattle's [season opener coverage](https://www.seahawks.com/news/seahawks-kick-off-2026-season-knowing-we-have-to-start-from-the-bottom-all-over-again) and [schedule announcement](https://www.seahawks.com/news/seahawks-2026-schedule-announced-highlighted-by-christmas-night-game) support the defending champion label and repeated Rams matchup. The NFL's [wild-card tiebreaker](https://www.nfl.com/standings/tie-breaking-procedures) supports LA's two-team edge. The [regular season overtime rule](https://media.nfl.com/content/dam/communications/Official%20Playing%20Rules/2026%20Official%20Playing%20Rules.pdf#page=72) allows a tie. No graphic numbers came from the web.

**Checks**

All 202 words and their times match the confirmed file. ContinuousVoice preserves all 3,098,400 decoded samples of the 64.55-second recording in sequence without trims or shot fades. The mixed track measured −14.1 LUFS. Film duration with the hold is 65.71 seconds at 1080 × 1920, 30 fps.

Reviewed the stills, cuts, safe areas, close-ups and 18 motion strips covering all 16 shots. Lowered the jump to clear the headline, shielded Chicago's label from the snow, brought the opponent clear of the right edge and showed all four games from the recap's first frame. Reopened the final sheets and checked all 32 keys against the shot list. The unmodified kit passed with no stillness notes. The bot renders the draft.

The sports house could reuse the schedule with word-timed opponent and record reveals, a seed table with a playoff cutoff and an option for continuous playback of edited takes.

### v5 · 2026-12-16

Rebuilt from `videos/sports/_house`. The feedback favored the arcade aesthetic and asked for new colors. Deep green, gold and white replace plum and lime, with ice blue for opponents. The caption highlight follows the gold accent. The channel fonts, caption layout, automatic source tags, music and two-team comparison bars stay in place. No host, sponsor, logos or end card.

A helmet and a heart that relights on “not dead” replace the side-scrolling jump. Four hearts illuminate under a spinning ball. The stadium lights come on at Lambeau. A heart traces the dashed projection, a gold bus passes through snowy Chicago and the viewer gets an IN or OUT choice. All art and chart layouts are local to `pixels.py` and `cabinet.py`.

**Scene decisions**

All 16 entries run in order across 17 shots. All 32 stats come from the unchanged file. Stats checking was off.

- Rows 1–3 use “1 game back” because ninth is two seed positions below seventh. The highlight moves from Seattle to Green Bay to LA. The voice and captions say 6–7 for Green Bay at 0:04 and the Rams at 0:14. Both graphic records are 7–6. The one-game gap and 11–6 projection follow the graphic records.
- Rows 4–5 show the November final, then tied wins and losses. Only LA’s head-to-head win is in the allowed material, so the card gives that win without a separate Green Bay zero.
- Rows 6–11 introduce the win-out scenario and build one schedule on four opponent cues, then highlight the home games. The voice and source files omit individual Green Bay week numbers. Opponents identify those weeks in the table and the projected line.
- Rows 12–13 separate the step from the Seattle and LA dates, then show the upcoming game without scores. A tie is possible. Rows 14–15 show the conditional finish and current wins on a common scale. Rival losses can help without adding wins to Green Bay's record. The supplied data do not establish that winning out is necessary or sufficient. Row 16 gives the remaining games, Christmas trip and prediction their own beats.

The [Packers schedule](https://www.packers.com/schedule/2026/) supports the November final and Christmas trip. The [Seattle schedule announcement](https://www.seahawks.com/news/seahawks-2026-schedule-announced-highlighted-by-christmas-night-game) identifies the defending champion and the two Rams games. The [wild-card rules](https://www.nfl.com/standings/tie-breaking-procedures) support LA’s edge. [Rule 16](https://media.nfl.com/content/dam/communications/Official%20Playing%20Rules/2026%20Official%20Playing%20Rules.pdf#page=72) allows a regular-season tie. No web figures were added.

**Checks**

All 202 words and start and end times match the confirmed word file. FullRecording preserves all 3,098,400 decoded samples of the 64.55-second take in sequence without trims or fades at cuts. The mix measured −14.1 LUFS. With the hold the film runs 65.71 seconds at 1080 × 1920 and 30 fps.

Opened the stills, cuts, safe areas and 17 motion strips. Moved sparkles off text, made the projection dashes clearer, separated the stadium lights from the opponent labels and corrected Chicago's record cue. Voice.said treats both 1-12 and 11-2 as 112, so Chicago uses the second match. Reopened the revised sheets and verified the timing. The unmodified kit passed without stillness notes. The bot handles the draft render.

The sports house could reuse the seed table with a playoff line and the schedule reveals. Preserving record separators in cue matching would prevent the Miami and Chicago collision. A continuous track option would protect pre-edited audio from per-shot fades.

### v6 · 2026-12-16

Started fresh from `videos/sports/_house` for the requested clean, sporty look. The arcade art is gone. The channel's navy, white and orange carry the film, with blue reserved for rivals. The first frame pairs an oversized ninth seed with a cutout of an anonymous ball carrier. The runner returns alongside the prediction. The two steps have their own drawn routes, first breaking away and then crossing. The schedule opens on a large Miami row and compacts as each opponent arrives. The same sequence of opponents underlines the home count and isolates Chicago at Christmas.

`field.py` supplies the original flat art and route animation. `playbook.py` supplies the stat and team cards, seed table, schedule, scoreless matchup, dashed projection and three-team comparison. The Week 12 final uses the house Scoreboard, and the tiebreaker uses ComparisonBars. House caption styling, music, automatic source tags and checks are unchanged. No host, logos, sponsor or end card.

**Scene and source decisions**

All 16 rows run in order across 16 shots. The 32 supplied stats are all used without edits. Stats checking was off.

- Rows 1–3 use the spoken “1 game back” because ninth is two places below seventh. Green Bay at 0:04 and the Rams at 0:14 are 6–7 in the voice and captions and 7–6 in the graphics. The one-game gap and projected 11–6 use the graphic records.
- Rows 4–5 show the November final and tied records, with the head-to-head advantage expressed as one win for LA. The allowed material has no separate head-to-head zero for Green Bay.
- Rows 6–11 show the first step and all four opponent reveals on their own words, followed by the home count. Opponents label the remaining weeks here and in row 14 because the recording and data/sources omit Green Bay's week numbers. The Chicago cue uses the second match because the house matcher reduces both 1–12 and 11–2 to the same digits.
- Rows 12–13 separate the call for help from the two dates. The scoreless Week 16 matchup qualifies “somebody has to lose” because a tie is possible. Rows 14–15 give a conditional projection and current wins on a common scale. The data don't establish that winning out is required or sufficient. A rival's loss can help without adding a win to Green Bay's record. Row 16 has separate cuts for the games left, the Christmas trip and the viewer's call.

The [Packers schedule](https://www.packers.com/schedule/2026/) supports the November final and remaining venues. The [Seattle announcement](https://www.seahawks.com/news/seahawks-2026-schedule-announced-highlighted-by-christmas-night-game) supports the defending champion label and two Rams games. The [NFL wild-card tiebreaker](https://www.nfl.com/standings/tie-breaking-procedures) supports LA's head-to-head edge. [Rule 16, section 1, article 3](https://media.nfl.com/content/dam/communications/Official%20Playing%20Rules/2026%20Official%20Playing%20Rules.pdf#page=72) allows regular-season ties. No web numbers were added.

**Review**

All 202 words and start and end times match the confirmed file. ContinuousTake preserves all 3,098,400 decoded samples of the 64.55-second recording in order, with no cuts or fades at picture changes. The mix measured −14.2 LUFS. The film lasts 65.71 seconds with the hold at 1080 × 1920, 30 fps.

Inspected all stills, cuts, safe areas and 13 motion strips. Moved the runner inside the safe area, increased contrast behind GB, separated the Chicago matchup text, filled the empty score panels before the reveal and compacted new rows during their entrance to keep them clear of the source. Reopened the revised sheets and checked every schedule frame for credit clearance. The unmodified kit passed with no stillness notes. The bot handles the draft render.

The house could reuse the standings cutoff and expanding schedule. A continuous take option would preserve edited voice tracks, and keeping hyphens in record cues would distinguish Miami from Chicago.
