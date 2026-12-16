# Notes: _house

**Brief.** House film in clay from the existing DoorDash take (`~/video-media/2026-12-15_doordash`). Test film, not for publishing. The words are exactly what was said; the long script in `videos/_scripts/doordash-dispatch.md` is for the first real video.

**Voiceover.** 32.5 s take, 31.6 s in the film.
- The line "along with the pay and distance" was started twice in the take. The film uses the second, clean try: `voice/pay.wav` is 21.85–23.25 s of the take, and the kit uses it for the `pay` shot because of its name. **Don't delete it.**
- Whisper heard "paying distance". Set to "pay and distance" from the sentence's meaning.
- `voice/` is not in git. To rebuild it: copy the take to `voice/take.wav`, transcribe with the hint "DoorDash, DeepRed", cut `pay.wav` again as above (`ffmpeg -ss 21.85 -to 23.25`), and write `pay.words.json` with (seconds in the clip): along 0.10–0.30, with 0.30–0.46, the 0.46–0.53, pay 0.53–0.71, and 0.71–0.79, distance 0.79–1.27.

**Invented, for illustration.** The $13 order, $8.50 pay and 3.2 miles (labelled "example" on screen), the drivers, and the ranking on the podium.

**Needs checking before any version is published.** The take says the order "goes to the next best driver" after a pass, and the film shows a 1-2-3 podium. No source was found for a ranked list; the long script says "someone else" instead (see its fact-check table).

## Versions
- **v1**, 2026-12-15. First full film. 17 shots. Approved as the house look.
- **v2**, 2026-12-15. Mitch, the channel's mascot, replaces the first host. He's in the hook from the first frame (looks at the city, then thinks), in the summary, and waves in the last 1.3 s. He nods and blinks on the voice. The captions now have one font and place in every look. Tried in Blueprint and Voxel: the whole film works in both. In Blueprint the die and the signs are weak, because their colours are close to the background.
- **v3**, 2026-12-15. Mitch rebuilt in Riviera and Deco, approved by the owner. He was too skinny there and didn't look like himself: those looks use the kit's slim adult and its own face. He now has his own broad, muscular, slightly soft body and a shorter neck there, with the same head and face as in Clay. In Riviera he's shaded smooth instead of in facets, which looked like stubble. Less edge light on his hair in Deco. The other six looks are unchanged, pixel for pixel. Not yet tried in a full Riviera or Deco film.
- **v4**, 2026-12-16. Mitch wears glasses, approved by the owner: slim browlines, a black bar on the top of the lens only and a gold wire round the rest. His part is now cut into the hair; it used to be a strip lying on top, which the owner didn't like. His brows sit a little higher in every look, so they stay clear of the bar. `render.hpp`: the glasses cast a shadow but no contact shading, which smudged his face. Checked in all looks and poses and in a draft of this film. When he looks down at the table in the first shot, the bar covers the very top of his eyes.
