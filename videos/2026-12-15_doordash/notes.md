# Notes: 2026-12-15_doordash

**House film:** `videos/_house` (clay, the default; the caption asked for no other look). It was made from this same recording, so most shots carry over.

**Voiceover.** 32.5 s take, 31.6 s in the film.
- Cut: "along with the pay and…" was started, then said again in full. The film uses the second try: `voice/pay.wav` is 21.85–23.25 s of the take, with its times in `voice/pay.words.json`. **Don't delete either.** `voice/` is not in git.
- The subtitle says "paying distance", as in the confirmed transcript. The owner probably said "pay and distance", and the picture shows a pay card and a distance card. To change it: the `pay` line and the `pay` cue in `film.py`, and `pay.words.json`.

**Different from the house film**
- `next`: no 1-2-3 podium. Three drivers stand level, each with a car, because no source was found for a ranked list.
- `system`: the order starts in the middle and moves aside for the machine. The machine sits higher, clear of the subtitles.
- `ping`: buzz lines only on the outer side, in yellow. They crossed the face, and were red on a red box.
- `bundle`: one bag in the middle until the second arrives.
- `fast`: the clock is fully in frame. `follow`: the host's hair clears the caption.

**Invented, for illustration.** The $13 order, $8.50 pay and 3.2 miles (labelled "example" on the two phone screens), and the drivers.

**Claims.** From search summaries and the table in `videos/_scripts/doordash-dispatch.md`; no source page was opened in this run.
- Supported: DeepRed is the dispatch system's name (2021 post), closeness to the store, travel time, bundling, pay and distance in the offer, drivers can decline.
- Not backed up: "the moment you hit place order" (DoorDash's 2023 post says matching starts once the restaurant confirms), "next best driver" (only that another driver is offered it), "before it's even cooked" as a general rule.
- Weak: "weather" (a 2018 talk lists it as a source of variation, not as a factor in choosing the driver), "in a few seconds" (runs are described as about every 20 seconds).

## Versions
- **v1**, 2026-12-15. First version. 17 shots, 31.6 s. Review sheets checked; the bot renders the draft.
- **v2**, 2026-12-15. Asked: "make the man's shirt go from yellow to blue in the first scene". Read as: blue overshirt in the first shot (`hook`, 0–2.76 s) only. Done in `scene.hpp` (`hostShots`, the `SHOT_HOOK` branch) with two new colours in `film.py` (`HOSTBLUE`, `HOSTBLUE2`), not the house film's `MUSTARD`. Nothing else changed. Still yellow: the host in `matched` and `follow`, and the sleeve in `place`. If the blue should carry through, set the coat and trim colours in all of them (or change `host()` in `toybox.hpp`). Timing, voice and sound are the same as v1.
