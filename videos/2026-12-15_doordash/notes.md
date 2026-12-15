# Notes: 2026-12-15_doordash

**House film:** `videos/_house` (clay, the default; the caption asked for no other look). v3 keeps its look, host, drivers, car, burger and bag. All staging in `scene.hpp` is new.

**The idea (v3): follow the ticket.** The order is a paper slip. A giant phone prints it, a red crane called DeepRed carries it, it drops into a driver's phone, and it hangs in the kitchen. At the end it is a bag at the door.

**Departs from the house film**
- The host wears blue, not mustard, in all of his scenes. v2 asked for blue in the first scene; here it carries through so he doesn't change clothes. Done with `hostBlue()` in `scene.hpp`.
- The host is also in `place` and `system`, not only in the first and last shots.
- Rooms and streets have walls, floors and lawns. No toy city, red machine, balance, die or yellow tile.

**Voiceover.** 32.5 s take, 31.6 s in the film.
- Cut: "along with the pay and…" was started, then said again in full. The film uses the second try: `voice/pay.wav` is 21.85–23.25 s of the take, with its times in `voice/pay.words.json`. **Don't delete either.** `voice/` is not in git.
- The subtitle says "paying distance", as in the confirmed transcript. The owner probably said "pay and distance", and the picture shows a pay card and a distance card. To change it: the `pay` line and the `pay` cue in `film.py`, and `pay.words.json`.

**Invented, for illustration.** The $13 order, $8.50 pay and 3.2 miles (labelled "example" on the phone screens), the drivers, the chef, and DeepRed as a crane.

**Claims.** From the table in `videos/_scripts/doordash-dispatch.md` and the v1 notes; nothing new was looked up for v3.
- Supported: DeepRed is the dispatch system's name (2021 post), closeness to the store, travel time, bundling, pay and distance in the offer, drivers can decline.
- Not backed up: "the moment you hit place order" (DoorDash's 2023 post says matching starts once the restaurant confirms), "next best driver" (only that another driver is offered it), "before it's even cooked" as a general rule.
- Weak: "weather" (a 2018 talk lists it as a source of variation, not as a factor in choosing the driver), "in a few seconds" (runs are described as about every 20 seconds).

**Seen and left.** In `bundle` the clip covers part of both ticket titles once they are joined. In `next` the blue car is partly out of frame.

## Versions
- **v1**, 2026-12-15. First version. 17 shots, 31.6 s. Table-top toy city, red machine with gauges, balance, driver beside a car. Review sheets checked; the bot renders the draft.
- **v2**, 2026-12-15. Asked: "make the man's shirt go from yellow to blue in the first scene". Done in the first shot only (0–2.76 s); he stayed yellow in the later ones.
- **v3**, 2026-12-15. Redo from scratch. v2 wasn't liked enough to fix, and no reason was given. New pictures for all 17 shots, same words and timing. Review sheets checked; the bot renders the draft.
