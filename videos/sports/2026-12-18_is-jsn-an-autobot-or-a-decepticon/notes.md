# Notes: 2026-12-18_is-jsn-an-autobot-or-a-decepticon

**House film:** `videos/sports/_house-hyper`
**Look:** A, Climbing Megatron (`looks/v1-1/a`), picked with no changes. `look.py` is the still's, and `world.js` started from the still's.
**Kit:** hyper. Stats check off (`data/unchecked`).

## The idea
A giant robot in Lions blue has stood knee-deep in a misty river since 2012, and from the water to the top of its head is Calvin Johnson's 1,964. JSN, a small climber in Seahawks green, is as high up it as his yards. Every number is a height on that robot or a mark on his rope.

## Motion direction (motion-art-direction skill)
- **Tone:** calm and monumental (calm-soft, the "Premium" personality). The robot is a landmark, not a character.
- **Easing:** `k.out` for every entrance and landing, `k.leave` for exits. No overshoot anywhere.
- **Timing unit:** 0.6 s. Entrances 0.6 s with a 24 px rise, exits 0.4 s with a 16 px lift, camera moves 1.1 to 2.4 s.
- **Stagger:** 0.3 s. The hero number lands on its word first, then its labels, then lines and marks.
- **Transitions:** camera moves only. There are no hard cuts: every shot is another place on the robot, reached by a move blended with `k.move` and zoomed in log space. Parallax planes: sky and title 0.12, far shore 0.6, the robot 1, near trees and reeds 1.3, front mist 1.5.
- **What stays still:** the robot. It never moves. The life is texture: rolling fog, water, gulls, the visor's slow breath and the climber's lamp.
- **One "wow":** the visor flares red on "Megatron". It echoes, smaller, on "decepticon" (twice), and nowhere else.
- **Hierarchy:** the hero is the number or the height being talked about. Support is its label and a line. Texture is fog, water and birds.

## Shot by shot (17 shots, 89.5 s)
1. **hook** (row 1): the thumbnail. "AUTOBOT OR DECEPTICON?" and a big stencilled "JSN" over the robot's head from frame 1, the climber on the shoulder. "113" + "YDS A GAME · TO HIT 2,000", and the green 2,000 line draws just over the crown on "hit".
2. **never** (row 2): close on the crown. "2,000 / RECEIVING YARDS IN A SEASON" above the 2,000 line, "RECORD: 1,964" on the record line under it, "NEVER DONE" in rust.
3. **jsn** (row 3): close on the climber. Name, team, "1,548 YDS" counting, "13 GAMES · 14 TD", "4 GAMES LEFT".
4. **megatron** (row 4): the still. The camera pulls back to the whole robot in the river, which lands just before "Megatron": 1,964 at the crown, 1,548 at the climber. The visor flare.
5. **record** (row 5): "1,964" stencilled across the chest plate, "SINGLE-SEASON RECORD / CALVIN JOHNSON · DETROIT · 2012".
6. **years** (row 6): down at the waterline. Fourteen faint tide marks rise on the legs on "Remember", then "14 / YEARS / 2012 TO 2026".
7. **gangnam** (row 7): holds row 6 as asked, as the camera drifts up the legs.
8. **which** (row 8): back on the head. "AUTOBOT?" in green by the climber, "OR THE NEXT / DECEPTICON?" in rust by the visor, the record line between them. The climber's lamp turns red on "decepticon".
9. **average** (row 9): the camera follows the rope from the boat up. The rope lights up from the water to him. "119 / YDS PER GAME / 13 GAMES · 1,548 YDS".
10. **giants** (row 10): the last pitch of rope, 171 yards long, with a bracket, three pennants for the touchdowns and "LAST WEEK / 171 YDS / VS GIANTS / 3 TOUCHDOWNS · DEC 13".
11. **pace** (row 11): a dashed ghost rope goes on up from him, 4 ticks for the games left, to a ghost climber at 2,024, just over the 2,000 and 1,964 lines.
12. **need** (row 12): "417 / YARDS TO BREAK IT / 105 PER GAME" with a bracket from him to the crown and four anchors.
13. **catch** (row 13): the camera pulls far back. Two gauges: 16 ticks down the robot's middle for Johnson, 17 up JSN's rope (13 solid, 4 dashed). "SMITH-NJIGBA / 17 GAMES / 119 A GAME" and "CALVIN JOHNSON / 16 GAMES / 123 A GAME".
14. **kupp** (row 14): on the helmet. Ranked rings: 1, 1,964, Calvin Johnson; 2, 1,947, Cooper Kupp, with Kupp's gold piton and ribbon 17 yards under the crown, and "17 YARDS SHORT".
15. **dallas** (row 15): "EARLIER THIS MONTH / 32 / YDS VS DALLAS · DEC 7" in rust, with a leader line to that short pitch on his rope. On "One" a rust 32-yard stub shows above him, the 2,000 line greys and "IN TROUBLE" appears. The fog thickens on "trouble".
16. **philly** (row 16): the next four anchors above him: "SATURDAY / AT PHILADELPHIA" on the first, then LAR, CAR, LAR.
17. **closer** (row 17): the camera pulls back to the whole river. A ghost rope to game 16, game 17 glowing, "GAME 17?", the title back as "JSN / AUTOBOT / OR DECEPTICON?", "TELL ME IN THE COMMENTS". The visor flares again on "decepticon".

## Where I left the script's plan
- **Row 9:** a line chart of yards by game wasn't possible. `jsn_cumulative_by_game` has no values in the source file, so it isn't in `stats.json`. The rope lights up instead, with 119 a game.
- **Rows 10 and 11** ("same line chart"): drawn as the last pitch of the rope and a dashed pace rope, since there is no line chart to come back to.
- **Rows 4, 8, 13 and 14:** the bars and the ranking table are heights and marks on the robot, because the owner asked for the idea to carry through the film, not for cards or plain charts. The same holds for the stat cards in the other rows.
- **Row 16:** no date. "Sat, Dec 19" isn't in `stats.json`, so the shot says "SATURDAY / AT PHILADELPHIA". The opponents come from the label of `jsn_games_left`.

## Voice against screen (stats check off)
- "over 1500 yards": the screen shows 1,548.
- "a little higher than 2,000 yards": the screen shows a pace of 2,024.
- "about 105 per game" and "123 a game": shown as 105 and 123, as in `stats.json`.
- "over 3 defenders" isn't shown (no stat).
- Since v2 the captions follow the owner's corrected script: "Jaxon Smith-Njigba" (twice), "Gangnam Style", "Megatron did it", "Cooper Kupp". "2 ,000" (twice) is kept as the owner wrote it. In v1 they had the transcript's "Jackson Smith and Jigma", "Gundam style", "Megatron John", "Cooper Cup" and "Jackson Smith the jig butt".
- Nothing was cut from the recording.

## Files
- All drawing is in `world.js` (no new files). `look.py` is the still's.
- For the house film to consider: the camera-keyframe and parallax helpers at the top of `world.js` (`plane()`, keys blended with `k.move`, zoom in log space), and the leader-line pattern for pointing a label at a spot without boxing it.

## Versions
- **v1** (2026-12-18): first build from look A. 17 shots, 89.5 s, nothing cut. kit.py passed with no notes. Review sheets (stills, cuts, safe, strips of megatron, which, catch and years) checked. Fixes made during review: "NEVER DONE" moved under the 2,000 line, the pace labels right-aligned clear of the ghost climber, the Kupp shot reframed so nothing runs into the head, tide marks toned down, the red lamp given a solid core so it reads in the fog, the Dallas bracket replaced by a leader line, the visor flare made stronger, and the "14" and "32" now land before their labels.
- **v2** (2026-12-18): the owner corrected the script ("some misspelled words I missed") and sent it whole. Only the words changed. `film.py` now has "Jaxon Smith-Njigba" in jsn and need, "Gangnam Style" in gangnam, "Megatron did it" in catch (no "John") and "Cooper Kupp" in kupp. The rest of the script was already word for word the same, "2 ,000" included. The cues on "Jackson" and "Gundam" now hang on "Jaxon" and "Gangnam". In `voice/take.words.json` (git-ignored) the misheard words were renamed to the owner's spelling, keeping the recorded times: "Jackson" became "Jaxon", the words after it up to "has"/"needs" became one "Smith-Njigba" spanning their times, "Gundam style" became "Gangnam Style", "Cup" became "Kupp", and the 0.08 s "John" entry was removed (the sound stays in the take, nothing cut). voice.py matches every word, shot starts are the same as v1 (89.5 s), picture, look and sounds unchanged. kit.py passed with no notes. Stills and cuts sheets and frames at 24.6, 50.2 and 56.3 checked.

### Look picked for v1
- **Picked:** A (Climbing Megatron). A giant robot in Lions blue has stood in the fog since 2012: its height is the record. JSN, in Seahawks green, has climbed it as high as his yards.
- **The owner's words:** "Make sure to use the art direction claude skill"
- **The four were:** A Climbing Megatron, B Boss level, C Redline, D Big shoes to fill. They're in `looks/v1-1/`
