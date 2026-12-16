# sports-pixel-arcade

A side-scrolling pixel football game: a blocky player runs past a waving crowd, and scores and charts look like game screens.

- **Best use:** sports stats, standings, playoff paths, schedules, head-to-heads
- **Channel:** sports
- **Colors:** open

## Colors
Pick new ones for every video: the ones I name, or else ones that fit the topic, like the team's colors. They're all in `COLORS.update(…)` at the top of `film.py`, and every drawing follows them. Don't type colors anywhere else.

- `accent`: the main team, the turf line, the spoken word in the captions. Bright, and clear on the background.
- `second`: the other team. It has to differ from `accent` at a glance.
- `background`, `panel`, `line`, `quiet`, `muted`: one dark hue, from darkest to lightest. `ink` stays white.

Only as an example, the first video had: background #120E24, panel #2A2144, line #483B68, quiet #74658F, muted #C4BBDB, accent #CDFF45, second #B397FF.

## Fonts
Bebas Neue for headlines and numbers, Inter for labels and captions. Only the pictures are pixel art, the text never is.

## Layout
- A small label between two glints at the top, a big headline under it, and the picture or chart below. Everything is centered on x = 510, between 90 and 930.
- The field is one strip across the frame: crowd behind, turf line, dashed yard marks. The player stands on it.
- Charts are made of blocks: rows as flat cards with a pointer at the one being talked about, wins as bars cut into one block per win, a dashed cut line, a dashed projection with a star at its end.
- The night sky with small twinkling stars is behind every shot.

## Animation and transitions
- The field and the crowd scroll to the left all the time, and the crowd does a wave. The player has an eight-step run and jumps in an arc.
- Headlines and numbers slide up a little and settle, on the word they belong to. Rows open from the left. Numbers count up.
- Stars light up one by one for things that are counted. A star, a box or a hit ends in a burst of square sparks.
- Hard cuts between shots, no fades. Shots that go on in the same place share one field, without a cut.
- Christmas or winter turns the field into snow and pixel pines.
- Short game sounds (`step`, `pop`, `click`, `tap`, `chime`), with clicks that go up in pitch along a list.

## Reuse these files
- `arcade.py`: the pixel art and the field. Use it as it is: `player`, `track`, `stands`, `turf`, `night`, `snow`, `pine`, `token` (star or question box), `stamp` with `HELMET`, `glint`, `burst`. For a new thing, draw it on the same pixel grid, with `stamp`.
- `levels.py`: the shots. Keep `title`, `label`, `heading`, `rule`, `pointer`, `platform_jump`, and use the shots in `Level` as patterns for new ones.
- `film.py`: the palette, the voice and the way shots and sounds hang on words.
- The rest comes from the sports house film, and stays as it is.

## Change per video
- In `film.py`: the title, the words, the colors, the shots and the sounds.
- In `levels.py`: the text, the teams, the stat keys, and which shots there are. What's in there now is the Packers video, so nothing of its text or numbers may stay.
- `data/stats.json` and `voice/` are the new video's own.
- `ContinuousVoice` in `film.py` plays a cleaned-up recording in one piece. It reads `voice/take.wav`, so use the plain `Voice` if the recording is another kind of file.
