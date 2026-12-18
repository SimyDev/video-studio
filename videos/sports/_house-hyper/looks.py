"""Looks for one video, so the owner can pick one before the film is made: two storyboards of three frames, or four stills.
Draws them, checks them, and puts them next to each other.

  python3 looks.py <folder>            all of them. <folder> is videos/sports/<video>/looks/<version>-<round>
  python3 looks.py <folder> b          only one, while you work on it. 'picked' is the chosen one with the owner's changes

STORYBOARDS. looks.json has three moments, and two looks with the places of the whole film and the three that are drawn:

  {"moments": [{"says": "Is this the best team ever?", "caption": "Is this the best", "lit": "best", "stats": []},
               {"says": "Marlow has 4,095 points.", "caption": "has 4,095 points.", "lit": "4,095", "stats": ["marlow", "okada"]}, {…}],
   "not_stats": {"2026-27": "a season, not a count"},
   "looks": {"a": {"name": "Storm chaser", "idea": "One line: the story, and what ties the places together.",
                   "places": ["Seattle docks in the rain", … 8 to 10 of them, in order], "frames": ["Seattle docks in the rain", "…", "…"]}, "b": …}}

and for each look a folder a/ and b/ with look.py and world.js, as below. There are three shots, called 'one', 'two' and 'three', of 4
seconds each. The frames are at 2, 6 and 10 seconds, when everything in them has arrived. It writes a-1.png, a-2.png, a-3.png and so on.

FOUR STILLS. looks.json has one moment, and four looks:

  {"moment": {"says": "Marlow has 4,095 points.", "caption": "has 4,095 points.", "lit": "4,095", "stats": ["marlow", "okada"]},
   "not_stats": {"2026-27": "a season, not a count"},
   "looks": {"a": {"name": "Neon alley", "idea": "One line: what the picture is, and what the data is in it."}, "b": …, "c": …, "d": …}}

and for each look a folder a/, b/, c/, d/ with
  look.py      NAME, COLORS, FONTS and CAPTION, as in the house film's look.py. The chosen one goes into the film just like that
  world.js     setup(k) and draw(k, t, s), as in a film: the top of kit.js says how. The still is the frame at 2 seconds, when everything
               in it has arrived. There is one shot, called 'still', from 0 to 4 seconds, and there are no cues. The chosen one is where the
               film starts from, so paint it as a place the camera can move through. More .js files and an assets/ folder are fine

If the video has no stats at all, "stats" is an empty list, and the stills have words in them and no numbers.

The captions and the source line are added here, the same way in all of them. It writes <letter>.png, <letter>-label.jpg and
sheet.jpg, and says what is wrong: a number that is not a stat, other stats than the moment has, text outside the safe zone or on top of
each other, and looks that are too much alike."""
import importlib.util, json, re, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
LETTERS = 'abcd'
FRAMES = ('one', 'two', 'three')
PLACES = (8, 10)

def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); module = importlib.util.module_from_spec(spec); sys.modules[name] = module; spec.loader.exec_module(module); return module

def one(folder, letter, plan):
    """Draws one look, in a process of its own, because the kit takes its colours and lettering when it is loaded."""
    mine = folder / letter; look = load('look', mine / 'look.py'); sys.path[:0] = [str(HERE), str(mine)]
    import numpy as np, kit, stats, check
    from PIL import Image
    from fonts import _file
    from hyper import Stage
    from voice import plain
    stats.ROOT = folder.parents[1]; stats.book.cache_clear(); stats.stat.cache_clear(); kit.film.NOT_STATS = plan.get('not_stats', {})     # the video's numbers, not the house film's
    board = 'moments' in plan; moments = plan['moments'] if board else [plan['moment']]; bad = kit.readable() + list(check.code(mine, ()))
    if bad: sys.exit('\n'.join(bad))
    rows = []
    for n, moment in enumerate(moments):
        words = moment['caption'].split(); lit = next((i for i, w in enumerate(words) if plain(w) == plain(moment.get('lit', ''))), len(words) - 1)
        rows.append((n * 4, n * 4 + 4, [(w, n * 4 if i <= lit else n * 4 + 9) for i, w in enumerate(words)]))
    film = Stage(dict(shots=[dict(name=name, start=n * 4, end=n * 4 + 4) for n, name in enumerate(FRAMES if board else ('still',))], duration=4 * len(moments), cues={}, rows=rows, stats=stats.book()['stats'], colors=kit.COLORS, caption=kit.CAPTION, safe=kit.SAFE, sponsor=None, end_card=None), mine)
    found = [judge(film, moment, n * 4 + 2, folder / (f'{letter}-{n + 1}.png' if board else f'{letter}.png'), f'frame {n + 1}: ' if board else '', bad) for n, moment in enumerate(moments)]
    print(json.dumps(dict(found[0], bad=bad, name=look.NAME, gists=[f['gist'] for f in found])))

def judge(film, moment, t, path, of, bad):
    """Draws one moment, and adds what's wrong with it to `bad`."""
    import numpy as np, kit, check
    from PIL import Image
    from fonts import _file
    drawn = [d for d in film.frame(t, path) if getattr(d.text, 'kind', '') != 'source']; wrong = []
    if not drawn: sys.exit(f'{of}there are no words or numbers in it')
    hero = max(drawn, key=lambda d: d.size); shown = {}
    for d in drawn:
        if getattr(d.text, 'kind', '') == 'stat':
            for s in d.text.stats: shown.setdefault(s.id.partition('[')[0], s)
    AT, w, h = (510, 1490), 430, 40
    boxes = [(str(d.text), d.box) for d in drawn] + [(f'the caption "{moment["caption"]}"', (AT[0] - w, AT[1] - h, AT[0] + w, AT[1] + h))]
    for d in drawn:
        for n in check.loose(d.text): wrong.append(f'"{n}" in "{d.text}" is not from stats.json')
        a, b, x, y = d.box
        if a < kit.SAFE[0] - 6 or b < kit.SAFE[1] - 6 or x > kit.SAFE[2] + 6 or y > kit.SAFE[3] + 6: wrong.append(f'"{d.text}" is outside the safe zone')
    for i, (s, a) in enumerate(boxes):
        for t, b in boxes[i + 1:]:
            if min(a[2], b[2]) - max(a[0], b[0]) > 4 and min(a[3], b[3]) - max(a[1], b[1]) > 4: wrong.append(f'"{s}" and "{t}" overlap')
    if set(shown) != set(moment['stats']): wrong.append(f'shows {", ".join(sorted(shown)) or "no stats"}, but the moment has {", ".join(sorted(moment["stats"])) or "none"}. All looks show the same')
    bad += [of + w for w in wrong]; im = Image.open(path).convert('RGB')
    grey = np.asarray(im.convert('L').resize((18, 32), Image.Resampling.BOX), 'float32')
    return dict(font=_file(hero.font)[0], hero=hero.box, gist=grey.ravel().tolist())

def alike(a, b, x, y):
    """Why two looks are too close to choose between."""
    import numpy as np
    if x['font'] == y['font']: yield f'{a} and {b} have the same lettering ({Path(x["font"]).stem}) for their largest text'
    p, q = x['hero'], y['hero']; inter = max(0, min(p[2], q[2]) - max(p[0], q[0])) * max(0, min(p[3], q[3]) - max(p[1], q[1])); area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    if inter / (area(p) + area(q) - inter) > .5: yield f'{a} and {b} have their largest text in the same place. Give them different layouts'
    r = float(np.corrcoef(x['gist'], y['gist'])[0, 1])
    if r > .88: yield f'{a} and {b} have light and dark in the same places ({r:.2f}). They need a different picture, not other colours'

def same(a, b):
    """Whether two pictures have light and dark in the same places."""
    import numpy as np
    return float(np.corrcoef(a, b)[0, 1]) > .88

def route(letter, about):
    """What's wrong with a storyboard's places."""
    places, frames = [[str(p).strip() for p in about.get(k) or []] for k in ('places', 'frames')]
    if not PLACES[0] <= len(places) <= PLACES[1]: yield f'{letter}: places has {len(places)} places, and the film needs {PLACES[0]} to {PLACES[1]}'
    if len({p.lower() for p in places}) < len(places): yield f'{letter}: places has the same one twice'
    if any(not p or len(p) > 40 or '\n' in p for p in places): yield f'{letter}: every place is one line, of at most 40 characters'
    if len(frames) != 3 or len(set(frames)) != 3 or not set(frames) <= set(places): yield f'{letter}: frames has to be three different ones of its places, written the same way'

def label(folder, letter, name):
    """The still with its letter on it, for Telegram. The top of the frame is where the apps put their own buttons."""
    from PIL import Image, ImageDraw
    from fonts import face
    im = Image.open(folder / f'{letter}.png').convert('RGB'); d = ImageDraw.Draw(im); f, g = face('caption', 64), face('caption', 40); w = g.getlength(name)
    d.rounded_rectangle((36, 32, 172 + w, 122), 45, fill='#FFFFFF'); d.ellipse((40, 36, 122, 118), fill='#111111'); d.text((81, 77), letter[0].upper() + letter[2:], font=f if len(letter) == 1 else face('caption', 46), fill='#FFFFFF', anchor='mm'); d.text((142, 77), name, font=g, fill='#111111', anchor='lm')
    im.save(folder / f'{letter}-label.jpg', quality=92); return im

def main(argv):
    if not argv: sys.exit(__doc__)
    folder = Path(argv[0]).resolve(); plan = json.loads((folder / 'looks.json').read_text())
    if argv[1:2] == ['--one']: return one(folder, argv[2], plan)
    board = 'moments' in plan; letters = list(LETTERS[:2] if board else LETTERS); chosen = argv[1:] or letters; bad = []; found = {}
    if board and len(plan['moments']) != 3: sys.exit(f'looks.json has {len(plan["moments"])} moments, and a storyboard has three')
    if not argv[1:] and sorted(k for k in plan['looks'] if k != 'picked') != letters: bad.append(f'looks.json needs the looks {", ".join(letters[:-1])} and {letters[-1]}, and has {", ".join(plan["looks"])}')
    data = folder.parents[1] / 'data/stats.json'; any_stats = data.is_file() and json.loads(data.read_text()).get('stats')      # with the stats check off, a video can have none
    if any_stats and not any(m.get('stats') for m in (plan['moments'] if board else [plan['moment']])): bad.append('no moment has stats. Take one with a number in it, so the looks show what data is like in them')
    for letter in chosen:
        if letter not in plan['looks']: bad.append(f'{letter} is not in looks.json'); continue
        got = subprocess.run([sys.executable, __file__, str(folder), '--one', letter], capture_output=True, text=True)
        if got.returncode: bad.append(f'{letter} cannot be drawn:\n{(got.stderr or got.stdout).strip()[-1500:]}'); continue
        about = plan['looks'][letter]; found[letter] = r = json.loads(got.stdout.strip().splitlines()[-1]); bad += [f'{letter}: {b}' for b in r['bad']]
        name, idea = str(about.get('name', '')).strip(), str(about.get('idea', '')).strip()
        if not 2 <= len(name) <= 28: bad.append(f'{letter}: its name needs 2 to 28 characters')
        if not idea or '\n' in idea or len(idea) > 160: bad.append(f'{letter}: its idea has to be one line, of at most 160 characters')
        if not re.fullmatch(r'[a-z]+(-[a-z]+)*', r['name']): bad.append(f'{letter}: NAME in look.py is {r["name"]!r}. It has to be lowercase words with dashes, like neon-alley')
        if board:
            bad += route(letter, about)
            for i, j in ((0, 1), (0, 2), (1, 2)):
                if same(r['gists'][i], r['gists'][j]): bad.append(f'{letter}: frames {i + 1} and {j + 1} have light and dark in the same places. They have to be different places, with another layout and horizon')
        print('wrote', folder / (f'{letter}-1.png, -2 and -3' if board else f'{letter}.png'))
    names = [plan['looks'][k].get('name') for k in found]
    if len(set(names)) < len(names): bad.append('two looks have the same name')
    for i, a in enumerate(found):
        for b in list(found)[i + 1:]: bad += alike(a, b, found[a], found[b])
    if board and not argv[1:] and len(found) == 2:
        from PIL import Image
        sheet = Image.new('RGB', (3 * 540, 2 * 960))
        for y, k in enumerate(letters):
            for x in range(3): sheet.paste(label(folder, f'{k}-{x + 1}', (plan['looks'][k].get('frames') or ['', '', ''])[x]).resize((540, 960), Image.Resampling.LANCZOS), (x * 540, y * 960))
        sheet.save(folder / 'sheet.jpg', quality=90); print('wrote', folder / 'sheet.jpg')
    if not board and not argv[1:] and len(found) == 4:
        from PIL import Image
        sheet = Image.new('RGB', (4 * 540, 960))
        for i, k in enumerate(LETTERS): sheet.paste(label(folder, k, plan['looks'][k]['name']).resize((540, 960), Image.Resampling.LANCZOS), (i * 540, 0))
        sheet.save(folder / 'sheet.jpg', quality=90); print('wrote', folder / 'sheet.jpg')
    if bad: sys.exit('The looks are not right yet:\n' + '\n'.join(f'- {b}' for b in bad))
    print('It passes.' if argv[1:] else 'Two storyboards, with the same moments and the same stats.' if board else 'Four looks, with the same moment and the same stats.')

if __name__ == '__main__': main(sys.argv[1:])
