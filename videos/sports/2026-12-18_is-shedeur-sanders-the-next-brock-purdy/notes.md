# Notes: 2026-12-18_is-shedeur-sanders-the-next-brock-purdy

**House film:** `videos/sports/_house-hyper`

**Look:** A, "Prime time in oils", from `looks/v1-2`. Frames a-1 (carpet), a-2 (bamboo) and a-3 (cliff) decide how everything is drawn. Since v2 it's the same look without the oil paint: clean shapes, sharp edges, smooth light and smooth gold.

**The idea in one sentence:** the most famous player of his draft is the star of every film on TV, so one small hero in an orange helmet gets zapped from poster to poster, and the light is always on him.

## Motion direction
Kinetic and sharp, the sports cell. v1 had paint over everything, also over the moves. In v2 the moves are the same, with clean motion blur.

| | |
|---|---|
| Easing | quartic in and out for the camera, a fast start with a soft landing (`k.out`) for what arrives. No third curve |
| Base unit | .36 s. Letters take 1, a camera move takes 2 (.72 to .88 s), the last pull-out takes 3 (1.1 s) |
| Transitions | the camera always travels: past something near (a column, a sail, a cable car, a stalk), down or up through something (a wave, leaves, a cloud), or into an opening (the theatre door, the mansion's door, the last cell, the earth, the gate). No cuts and no fades |
| Letters | always arrive from left to right, behind one straight, slanted edge (in v1 one ragged brush stroke), in gold or cream. Silver only in the silent film. Once they are there, they stay still |
| What moves first | the thing that is the number (lamps on the wheel, bats, cable cars, peach stands), then the letters on the word |
| What stays still | the ground, the horizon and the big shapes. Only weather, light and a slow push keep them alive |
| The one surprise | the volcano film turns out to be on a TV in a snowy street, and every house is watching him |

## Versions

### v1, 2026-12-18
20 shots, 68.3 s, 20 places. The whole recording is used and nothing was cut.

| Shot | Place | The data in it |
|---|---|---|
| hook | red carpet | SHEDEUR, THE NEXT PURDY?, 144TH PICK, from the first frame. Everyone picked before him stands in line on the carpet |
| now | rain musical from above | 100 people, and 81 of them open a gold umbrella |
| slide | skyscraper that tips over | TOP 5 PICK on the roof, 5TH ROUND at the bottom |
| rough | haunted mansion | a lit pane for each of the 7 touchdowns, a bat with a football for each of the 10 interceptions |
| before | painted tomb | a silver and a gold helmet on the wall: it has been seen before |
| brady | silent film | the redcoats who went before him, and Brady last, in blue |
| fleet | tall ships at sunrise | 14 ships: 11 in the sun and 3 that go down |
| purdy | prison island | 262 cells, and only the last one is lit |
| five | street with cable cars | a car for each of the 5 wins |
| ring | boxing ring | his turn under the lamp, and an empty stool |
| wins | bamboo forest | 2 opponents, 3 footballs |
| peach | red dirt road | 16 peach stands, and a pass to each |
| nowhere | the moon | PICK 199 and PICK 262 on two flags, and rows of empty cinema seats |
| biggest | safari | one lion, all the jeeps, PICK 144 |
| doubted | Roman arena | a full house, and every thumb goes down |
| tiny | mad scientist's lab | 2 test tubes, and he shrinks in the flask |
| cliff | bus over the edge | 8 lit panes and 5 broken ones, and 4 piers for the 4 games left |
| real | western at noon | the 4 opponents at the end of the street |
| ask | volcano | it goes off on "hot" |
| tell | snowy street | he is on the TV in every house |

**The route:** all 10 approved places are in it, in their order. Ten were added so that nearly every line has a place of its own: the rain musical, the tomb, the tall ships, the cable cars, the boxing ring, the moon, the arena, the lab, the western and the volcano. No place comes back.

**Where it leaves the scene list**
- No cards, bars or ranking table: the numbers are things in the places.
- Row 10 shows UP BY 1 GAME, without a table of the other teams.
- Row 11's "Next: @ Giants, Dec 20" isn't shown. It isn't said, and there's no stat for it.
- The 81% says "last 2 starts", without the week numbers.
- The transcript's "Brown's record" stays like that in the captions. The painted letters say BROWNS RECORD.

**Timing:** five shots start a word late (rough, purdy, ring, tiny, ask), so that the last words of the line before them can be read.

**Stats:** the check is off. Added `shedeur_projected_high` (from the label in the script's own stats, AP) and `purdy_took_over_week` (only said, source "Voiceover"). Voice and screen agree on every number.
**Only said, no source file:** week 13 for both players, "most famous player" and "biggest name", and the injuries of Brady's starter and of Watson.

**Voice timing:** three words that the recognizer had split ("Shedeur-sanders", "11-3." and "5-0.") were joined in `voice/take.words.json`, with their recorded times.

**Fixed after the review sheets:** his head was behind the letters on the tower, a branch covered him at the mansion, 11-3 had the same layout as 199TH, the flag with PICK 262 stood outside the safe area, the lion's mane looked like a scarf, he couldn't be seen in the flask, REAL? came too late to read, and wide brush strokes left bits of gold around the letters.

**For the house film:** `ROUTE` and `MOVE` in `world.js` (a camera that travels from any place to the next), and painting a place only when the camera gets there.

### v2, 2026-12-18
**Asked for:** "Can we do that same exact video, but not in "oil"?"

**The same:** the words, the timing, the 20 shots and places and their order, every camera move, the layouts, the colours, the numbers and their sources, the captions and the sounds. `film.py` only has another description at the top.

**Changed**
- The oil paint over every frame is gone. `oil()` in `oil.js` became `clean()`, which only makes the edges a little crisper. It isn't an ink look, because "Prime time in ink" was turned down.
- The gold letters are smooth, with a thin bevel of light and a soft shadow, instead of brushed. They arrive in the same .36 s, behind a straight edge instead of a ragged stroke.
- The camera moves have twice as many samples, because the paint used to hide the grain in them.

**Drawings that only worked with a brush over them, redrawn in the same spot**
- carpet: the photographers have real arms and a camera with a lit screen
- prison and volcano: facets of rock instead of square patches
- volcano: a dark peak behind his head instead of a smudge of smoke, and an eruption of several flames instead of one cone
- fleet, lab, road and safari: soft smoke, steam and dust instead of see-through circles. The bubbles in the flask no longer stand in rows
- road, safari and mansion: grass in blades instead of blunt strokes. Sand, snow and street marks run out thin
- western: he holds the ball now, his shadow starts at his feet, the rail that stuck into the frame is gone, and the porch post is whole

### v3, 2026-12-18
**Asked for:** the text "Shedeur, the next Purdy?" in the very first scene a little lower, for the thumbnails of TikTok and Instagram.

**Changed, only in the first shot (`carpet.js`)**
- SHEDEUR and THE NEXT PURDY? are 155 px lower, at the same size. SHEDEUR used to start around y 155 and now starts around y 310.
- The palace, the skyline and the far end of the carpet came down 92 px (`LOW` and `DOWN`), because the title would have covered the lit door. The line of guests is a little closer together. He, 144TH PICK, the photographers, the source and the caption are where they were.
- The two upper ledges of the palace lost their gold edge and the small pillars between them. They're behind THE NEXT PURDY? now, and looked like a line through it.
- The camera flies into the same door, at its new height (`DOORS`).

**The crop:** Instagram's grid shows the middle of the video at 3:4. Sources differ on the size: 1080 x 1440 (y 240 to 1680) or 1012 x 1350 (y 285 to 1635). The title fits both. For TikTok's grid no size was found, so it's assumed to be about the same. The sizes are from the summary of a web search, and nobody checked them in the apps or page by page. Some of the pages it found: [Hopper HQ](https://www.hopperhq.com/blog/instagram-reel-size/), [Buffer](https://buffer.com/resources/instagram-image-size/), [Planoly](https://planoly.com/blog/guide-to-instagrams-new-vertical-grid).

**For the house film:** a line at y 285 in `review.py safe`, so that the title of a first shot always stays inside the thumbnail.

### v4, 2026-12-18
**Asked for:** "I'm not a fan of the scene at the six second mark can we replace that with something else?"

**Changed, only the shot `now` (4.2 to 8.5 s)**
- The rain musical from above is gone. The new place is a fairground at blue hour, under a giant wheel (`wheel.js`). No reason was given, so this is a guess at why it didn't work: from straight above he was hard to recognise, and umbrellas have nothing to do with passing.
- **The data in it:** the rim has 100 lamps. He throws, and 81 of them come on, clockwise from the top, until the voice says "81". The other 19 stay dark. One ball is drawn for every three lamps, because 81 balls looked like a swarm.
- 81% comes on the sign in the middle of the wheel, on the word, where a painted football was. OF PASSES and LAST 2 STARTS come below it. He jumps when the number lands.
- He is seen from the side, with the orange helmet, in a striped blazer.
- The camera still flies in through the theatre door. On its way up to the skyscraper it now passes balloons instead of an umbrella (`NEAR.balloons` in `world.js`).

**The same:** the other 19 shots, the words, the timing, the stats, the captions and all the sounds. The run of pops now goes with the lamps.

**Left in the folder:** `umbrellas.js`, which nothing uses any more.

### Look picked for v1
- **Picked:** A (Prime time in oils). One small hero in an orange helmet gets zapped from film to film, each one a hand-painted cinema poster in thick oil paint, with the light always on him.
- **The owner's words:** none, only the letter
- **The places:** Red carpet, searchlights, flashing bulbs → Disaster film, a skyscraper tipping over → Haunted mansion on a hill, lightning → Silent film, redcoats marching in snow → Prison island in fog, a lone swimmer → Kung fu film, sunlit bamboo forest → Road movie, red dirt road, peach stands → Safari film, jeeps all around one lion → Cliffhanger, a bus half over the edge → Snowy street, a TV glowing in each house
- **The storyboards were:** A Prime time in oils, B Prime time in ink. They're in `looks/v1-2/`
- **Picked from these ideas:** A Fool's gold, B Prime time, C Wind-up toy, D The big drop, E The last planet, F Cape in public. The owner chose B
- **Ideas turned down before:** Left at the pound, Check the watch, The last berth, Waiting for the call, The deepest pick, Bottom of the bill. No reason given
- **Turned down before:** A Left at the pound, B Waiting for the call (`looks/v1-1/`). No reason given
