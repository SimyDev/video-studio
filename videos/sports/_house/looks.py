"""Four looks for one video, as stills, so the owner can pick one before the film is made. Draws them, checks them, and puts
them next to each other.

  python3 looks.py <folder>            all of them. <folder> is videos/sports/<video>/looks/<version>-<round>
  python3 looks.py <folder> b          only one, while you work on it. 'picked' is the chosen one with the owner's changes

The folder has looks.json:

  {"moment": {"says": "Marlow has 4,095 points.", "caption": "has 4,095 points.", "lit": "4,095", "stats": ["marlow", "okada"]},
   "not_stats": {"2026-27": "a season, not a count"},
   "looks": {"a": {"name": "Neon alley", "idea": "One line: what the picture is, and what the data is in it."}, "b": …, "c": …, "d": …}}

and for each look a folder a/, b/, c/, d/ with
  look.py      NAME, COLORS, FONTS and CAPTION, as in the house film's look.py. The chosen one goes into the film just like that
  still.py     def draw(c): the finished picture of that moment on a Canvas, with stat('…') and say('…', stat('…')) from stats.py.
               More files next to it are fine

If the video has no stats at all, "stats" is an empty list, and the stills have words in them and no numbers.

The captions and the source line are added here, the same way in all of them. It writes <letter>.png, <letter>-label.jpg and
sheet.jpg, and says what is wrong: a number that is not a stat, other stats than the moment has, text outside the safe zone or on top of
each other, and looks that are too much alike."""
import importlib.util, json, re, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
LETTERS = 'abcd'

def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); module = importlib.util.module_from_spec(spec); sys.modules[name] = module; spec.loader.exec_module(module); return module

def one(folder, letter, plan):
    """Draws one look, in a process of its own, because the kit takes its colours and lettering when it is loaded."""
    mine = folder / letter; look = load('look', mine / 'look.py'); sys.path[:0] = [str(HERE), str(mine)]
    import numpy as np, kit, stats, check
    from PIL import Image
    from charts import SourceTag
    from draw import Canvas
    from fonts import _file
    from lettering import AT, card
    from voice import plain
    stats.ROOT = folder.parents[1]; stats.book.cache_clear(); stats.stat.cache_clear(); kit.film.NOT_STATS = plan.get('not_stats', {})     # the video's numbers, not the house film's
    moment = plan['moment']; bad = kit.readable()
    for f in sorted(mine.glob('*.py')):
        for hit in sorted(set(check.BANNED.findall(f.read_text()))): bad.append(f'{f.name} uses {hit}. Draw with the canvas and take numbers from stat(...)')
    c = Canvas(2160); load('still', mine / 'still.py').draw(c)
    if not c.drawn: sys.exit(f'{letter}: there are no words or numbers in it')
    hero = max(c.drawn, key=lambda d: d.size); shown = {}
    for d in c.drawn:
        if getattr(d.text, 'kind', '') == 'stat':
            for s in d.text.stats: shown.setdefault(s.id.partition('[')[0], s)
    if shown: SourceTag(tuple(shown.values())).draw(c, 1., None)
    words = moment['caption'].split(); lit = next((i for i, w in enumerate(words) if plain(w) == plain(moment.get('lit', ''))), len(words) - 1)
    cap = card(tuple(words), lit, c.k); c.im.paste(cap, (round(AT[0] * c.k - cap.width / 2), round(AT[1] * c.k - cap.height / 2)), cap); w, h = cap.width / c.k / 2, 40
    boxes = [(str(d.text), d.box) for d in c.drawn] + [(f'the caption "{moment["caption"]}"', (AT[0] - w, AT[1] - h, AT[0] + w, AT[1] + h))]
    for d in c.drawn:
        for n in check.loose(d.text): bad.append(f'"{n}" in "{d.text}" is not from stats.json')
        a, b, x, y = d.box
        if a < kit.SAFE[0] - 6 or b < kit.SAFE[1] - 6 or x > kit.SAFE[2] + 6 or y > kit.SAFE[3] + 6: bad.append(f'"{d.text}" is outside the safe zone')
    for i, (s, a) in enumerate(boxes):
        for t, b in boxes[i + 1:]:
            if min(a[2], b[2]) - max(a[0], b[0]) > 4 and min(a[3], b[3]) - max(a[1], b[1]) > 4: bad.append(f'"{s}" and "{t}" overlap')
    if set(shown) != set(moment['stats']): bad.append(f'shows {", ".join(sorted(shown)) or "no stats"}, but the moment has {", ".join(sorted(moment["stats"]))}. All looks show the same')
    im = c.im.resize((1080, 1920), Image.Resampling.LANCZOS); im.save(folder / f'{letter}.png')
    grey = np.asarray(im.convert('L').resize((18, 32), Image.Resampling.BOX), 'float32')
    print(json.dumps(dict(bad=bad, font=_file(hero.font)[0], hero=hero.box, gist=grey.ravel().tolist(), name=look.NAME)))

def alike(a, b, x, y):
    """Why two looks are too close to choose between."""
    import numpy as np
    if x['font'] == y['font']: yield f'{a} and {b} have the same lettering ({Path(x["font"]).stem}) for their largest text'
    p, q = x['hero'], y['hero']; inter = max(0, min(p[2], q[2]) - max(p[0], q[0])) * max(0, min(p[3], q[3]) - max(p[1], q[1])); area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    if inter / (area(p) + area(q) - inter) > .5: yield f'{a} and {b} have their largest text in the same place. Give them different layouts'
    r = float(np.corrcoef(x['gist'], y['gist'])[0, 1])
    if r > .88: yield f'{a} and {b} have light and dark in the same places ({r:.2f}). They need a different picture, not other colours'

def label(folder, letter, name):
    """The still with its letter on it, for Telegram. The top of the frame is where the apps put their own buttons."""
    from PIL import Image, ImageDraw
    from fonts import face
    im = Image.open(folder / f'{letter}.png').convert('RGB'); d = ImageDraw.Draw(im); f, g = face('caption', 64), face('caption', 40); w = g.getlength(name)
    d.rounded_rectangle((36, 32, 172 + w, 122), 45, fill='#FFFFFF'); d.ellipse((40, 36, 122, 118), fill='#111111'); d.text((81, 77), letter.upper(), font=f, fill='#FFFFFF', anchor='mm'); d.text((142, 77), name, font=g, fill='#111111', anchor='lm')
    im.save(folder / f'{letter}-label.jpg', quality=92); return im

def main(argv):
    if not argv: sys.exit(__doc__)
    folder = Path(argv[0]).resolve(); plan = json.loads((folder / 'looks.json').read_text())
    if argv[1:2] == ['--one']: return one(folder, argv[2], plan)
    chosen = argv[1:] or list(LETTERS); bad = []; found = {}
    if not argv[1:] and sorted(k for k in plan['looks'] if k != 'picked') != list(LETTERS): bad.append(f'looks.json needs the looks a, b, c and d, and has {", ".join(plan["looks"])}')
    data = folder.parents[1] / 'data/stats.json'; any_stats = data.is_file() and json.loads(data.read_text()).get('stats')      # with the stats check off, a video can have none
    if any_stats and not plan['moment'].get('stats'): bad.append('the moment has no stats. Take one with a number in it, so the looks show what data is like in them')
    for letter in chosen:
        if letter not in plan['looks']: bad.append(f'{letter} is not in looks.json'); continue
        got = subprocess.run([sys.executable, __file__, str(folder), '--one', letter], capture_output=True, text=True)
        if got.returncode: bad.append(f'{letter} cannot be drawn:\n{(got.stderr or got.stdout).strip()[-1500:]}'); continue
        about = plan['looks'][letter]; found[letter] = r = json.loads(got.stdout.strip().splitlines()[-1]); bad += [f'{letter}: {b}' for b in r['bad']]
        name, idea = str(about.get('name', '')).strip(), str(about.get('idea', '')).strip()
        if not 2 <= len(name) <= 28: bad.append(f'{letter}: its name needs 2 to 28 characters')
        if not idea or '\n' in idea or len(idea) > 160: bad.append(f'{letter}: its idea has to be one line, of at most 160 characters')
        if not re.fullmatch(r'[a-z]+(-[a-z]+)*', r['name']): bad.append(f'{letter}: NAME in look.py is {r["name"]!r}. It has to be lowercase words with dashes, like neon-alley')
        print('wrote', folder / f'{letter}.png')
    names = [plan['looks'][k].get('name') for k in found]
    if len(set(names)) < len(names): bad.append('two looks have the same name')
    for i, a in enumerate(found):
        for b in list(found)[i + 1:]: bad += alike(a, b, found[a], found[b])
    if not argv[1:] and len(found) == 4:
        from PIL import Image
        sheet = Image.new('RGB', (4 * 540, 960))
        for i, k in enumerate(LETTERS): sheet.paste(label(folder, k, plan['looks'][k]['name']).resize((540, 960), Image.Resampling.LANCZOS), (i * 540, 0))
        sheet.save(folder / 'sheet.jpg', quality=90); print('wrote', folder / 'sheet.jpg')
    if bad: sys.exit('The looks are not right yet:\n' + '\n'.join(f'- {b}' for b in bad))
    print('Four looks, with the same moment and the same stats.' if len(found) == 4 else 'It passes.')

if __name__ == '__main__': main(sys.argv[1:])
