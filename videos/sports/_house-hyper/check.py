"""Checks a whole film before it may be rendered. kit.py and export.py run it, and the bot does too.

It asks the page what is written on screen, eight times a second, and looks at all of it:
  - every number is a stat from data/stats.json, and that file agrees with its source files
  - every number said in the voiceover has its stat on screen while it is said, with the right value
  - every counter has reached its number before the cut, and no text overlaps or leaves the safe zone
  - a sponsored film shows the disclosure in every frame of the read and the end card
  - a frame comes out the same whichever frame was drawn before it, and nothing stands still for long
If the bot put a file called 'unchecked' in data/, the owner had the stats check switched off. Then the first two are skipped,
a typed number is only a note, and the list says that nothing was checked. Everything else still has to be right.

Then it writes out/stats.txt, the list of stats the owner gets with the video. Things worth a look are printed as notes."""
import re, sys
import numpy as np
from hyper import stage
from kit import CHANNEL, SAFE, duration, film, fps, root, shots, voice
from shots import sources
from sponsor import current
from stats import Say, book, decimals, numbers, spoken, verify
HOUSE = {'check.py', 'export.py', 'fonts.py', 'hyper.py', 'kit.py', 'lettering.py', 'looks.py', 'review.py', 'score.py', 'shots.py', 'sponsor.py', 'stats.py', 'validate.py', 'voice.py', 'boot.js', 'kit.js', 'paint.js'}
BANNED = {  # in the film's own .js files: what gets around the checks, and what makes a frame come out different every time
    'writes without k.text()': r'\b(?:fill|stroke)Text\b|\.innerHTML\b|\.textContent\b|\.innerText\b|\bcreateElement|\bcreateImageBitmap\b|\bImageData\b|\bFontFace\b',
    'leaves the kit': r'\b(?:document|window|globalThis|self|eval|Function|XMLHttpRequest|WebSocket|Worker|fetch|postMessage|localStorage)\b|\bimport\s*\(|\bisLayer\b|\bconstructor\b|\b__proto__\b',
    'is different every time': r'\bMath\.random\b|\bDate\b|\bperformance\b|\bset(?:Timeout|Interval)\b|\brequestAnimationFrame\b',
}
UNCHECKED = (root / 'data/unchecked').is_file()
DIGITS = re.compile(r'\d[\d,.]*\d|\d')

def settings(node):
    return ' | '.join(settings(v) for v in (node.values() if isinstance(node, dict) else node)) if isinstance(node, (dict, list)) else str(node or '')
SETTINGS = settings([CHANNEL['sponsor'], CHANNEL['end_card']]).casefold()

def loose(text):
    """What is left of a text's numbers once the ones with a stat behind them are taken out."""
    if isinstance(text, Say):
        if text.kind in ('axis', 'source') or not text.final: return []
        if text.kind == 'settings': return [] if text.casefold() in SETTINGS else [str(text)]
        if text.kind == 'rank': return [] if 1 <= int(text) <= 10 else [str(text)]
        known = {d for s in text.stats for part in (s.text(s.value), str(s.x or ''), s.entry['label'], s.as_of) for d in DIGITS.findall(part)}
        rest = DIGITS.sub(lambda m: ' ' if m.group() in known else m.group(), str(text))
        for s in text.stats: rest = ' '.join(w for w in rest.split() if w.casefold() not in s.entry['label'].casefold().split())
    else: rest = str(text)
    for name in getattr(film, 'NOT_STATS', {}): rest = re.sub(re.escape(name), ' ', rest, flags=re.I)
    return [n.said for n in numbers(rest)]

def code(folder, skip=HOUSE):
    """What the film's own .js files do that the kit cannot check."""
    for f in sorted(folder.rglob('*.js')):
        if f.name in skip and f.parent == folder or any(p in ('looks', 'out', 'review') for p in f.relative_to(folder).parts): continue
        text = re.sub(r'/\*.*?\*/|(?<![:"\'`])//[^\n]*', ' ', f.read_text(), flags=re.S)
        for what, pattern in BANNED.items():
            for hit in sorted(set(re.findall(pattern, text))): yield f'{f.relative_to(folder)} {what}: {hit.strip()}. Use what the kit has (k.text, k.canvas, k.rng, t)'
        for hit in sorted(set(re.findall(r'\bfrom\s*["\']([^"\']+)|\bimport\s*["\']([^"\']+)', text))):
            path = ''.join(hit)
            if not path.startswith('./') or '..' in path: yield f'{f.relative_to(folder)} imports {path}. Only files from its own folder, like ./trees.js'

def stands(d, before):
    """Whether a text is where it was an eighth of a second ago. What the camera moves past may cross the edge."""
    return any(str(e.text) == str(d.text) and max(abs(p - q) for p, q in zip(d.box, e.box)) < 5 for e in before)

def look():
    """Problems, notes, and which stats each shot shows with their value."""
    bad, notes, seen = [], [], []
    plan = [[*np.arange(s.start, s.end - 1 / fps, 1 / 8), s.end - 1 / fps] for s in shots]; written = iter(stage().words([t for times in plan for t in times]))
    plan = [[next(written) for _ in times] for times in plan]
    for i, s in enumerate(shots):
        shown = {}; told = set(); promise = current() if s.name in ('sponsor', 'sponsor_card') else None; before = ()
        def once(what, note=False):
            if what not in told: told.add(what); (notes if note else bad).append(f'shot {s.name}: {what}')
        for drawn in plan[i]:
            for d in drawn:
                for n in loose(d.text): once(f'"{n}" in "{d.text}" is not from stats.json', UNCHECKED)
                a, b, x, y = d.box
                if (a < SAFE[0] - 6 or b < SAFE[1] - 6 or x > SAFE[2] + 6 or y > SAFE[3] + 6) and d.seen > .3 and stands(d, before): once(f'"{d.text}" is outside the safe zone')
                if getattr(d.text, 'final', False) and d.text.kind == 'stat' and d.seen > .5:
                    for one in d.text.stats:
                        if one.text(one.value) in d.text: shown[one.id] = one
            if promise and promise['disclosure'] not in ' '.join(map(str, (d.text for d in drawn))): once('the disclosure is not on screen the whole time')
            if sources(i) and not any(getattr(d.text, 'kind', '') == 'source' for d in drawn): once('has stats, but no source')
            before, last = drawn, before
        going = {one.id for d in (plan[i + 1][1] if i + 1 < len(shots) else ()) for one in getattr(d.text, 'stats', ())}
        for d in before:                                 # on the last frame. A number may go on counting in the next shot, if it is still there
            if not getattr(d.text, 'final', True) and not all(one.id in going for one in d.text.stats): once(f'"{d.text}" is still counting at the cut. Start it earlier')
        for k, d in enumerate(before):                   # and when everything is in its place
            for e in before[k + 1:]:
                wide, high = min(d.box[2], e.box[2]) - max(d.box[0], e.box[0]), min(d.box[3], e.box[3]) - max(d.box[1], e.box[1])
                if wide > 4 and high > 4 and str(d.text) != str(e.text) and min(d.seen, e.seen) > .3 and stands(d, last) and stands(e, last): once(f'"{d.text}" and "{e.text}" overlap')
        seen.append(shown)
    grid = list(np.arange(0, duration - 1 / fps, .25)); small = [f.astype('int16') for f in stage().small(grid)]; moves = lambda a, b: (np.abs(a - b).max(2) > 24).mean()
    for s in shots:
        for k, t in enumerate(grid):
            if s.start <= t and t + 2 < s.end and moves(small[k], small[k + 8]) < .0012: notes.append(f'shot {s.name} stands still for 2 seconds from {t:.1f}s'); break
    again = [len(grid) * k // 7 for k in (5, 2, 6, 1, 3)]      # in another order than before, so a frame that depends on the last one shows
    for k, f in zip(again, stage().small([grid[k] for k in again])):
        if np.abs(f.astype('int16') - small[k]).max(2).mean() > .6: bad.append(f'the frame at {grid[k]:.2f}s comes out different when it is drawn again. draw() may only use t and what setup() made: nothing may be kept from frame to frame'); break
    return bad, notes, seen

def voiceover(seen):
    """Whether what is said is also what is shown, in the same shot or the one next to it."""
    if not voice: return [], []
    script = [(n, t) for n, t in voice.script if isinstance(t, str)]; bad, pairs = spoken(root / 'data', ' . '.join(t for _, t in script))
    where = [n for n, t in script for _ in numbers(t)]; names = [s.name for s in shots]
    if bad: return bad, pairs
    for name, (n, e, _) in zip(where, pairs):
        i = names.index(name) if name in names else -1
        if i < 0: bad.append(f'{name} is in the script, but there is no shot for it'); continue
        if e.get('stat') and not any(e['stat'] in shown for shown in seen[max(0, i - 1):i + 2]): bad.append(f'you say "{n.said}" in shot {name}, but {e["stat"]} is not on screen there')
    return bad, pairs

def listing(seen, pairs):
    """The stats used, for the owner. Short enough to read in Telegram."""
    used = {}
    for i in range(len(shots)):
        for s in sources(i): used.setdefault(s.id.partition('[')[0], []).append(s)
    groups = {}
    for id, all_ in used.items():
        e = all_[0].entry; many = isinstance(e['value'], list)
        value = f'{len(e["value"])} values, {e["x"][0]} to {e["x"][-1]}, last {all_[0].text(e["value"][-1])}' if many else all_[0].text(e['value'])
        groups.setdefault((e['source'], e['as_of']), []).append(f'- {named(e)}: {value}' + (f' (calculated: {e["calc"]})' if 'calc' in e else ''))
    lines = [f'Stats in this video: {len(used)}', *(['⚠️ Not checked: the stats check was off for this version.'] if UNCHECKED else [])]
    for (source, as_of), rows in groups.items(): lines += ['', f'{source}, as of {as_of}', *rows]
    rounded = [f'- {note}' for _, _, note in pairs if note]; other = [f'- "{n.said}": {e["not_a_stat"]}' for n, e, _ in pairs if e.get('not_a_stat')]
    other += [f'- "{k}" on screen: {why}' for k, why in getattr(film, 'NOT_STATS', {}).items()]
    if rounded: lines += ['', 'Rounded in the voiceover', *rounded]
    if other: lines += ['', 'Numbers I did not treat as stats', *other]
    s = current()
    if s: lines += ['', f'Sponsor: {s["name"]}', f'Disclosure: {s["disclosure"]}']
    return '\n'.join(lines) + '\n'

def named(e):
    """The label, with whose number it is if the label doesn't say: the row it's from in the source file."""
    at = e.get('at') if isinstance(e.get('at'), dict) else {}; row = at.get('row') if isinstance(at.get('row'), dict) else {}
    return ', '.join([*(str(v) for v in row.values() if str(v).casefold() not in e['label'].casefold()), e['label']])

def main():
    bad = []
    for f in sorted(root.glob('*.py')):
        if f.name not in HOUSE | {'film.py', 'look.py'} and re.search(r'\bSay\b|\bStat\(', f.read_text()): bad.append(f'{f.name} makes numbers of its own. Take them from stat(...)')
    bad += code(root)
    if bad: sys.exit('The film is not right yet:\n' + '\n'.join(f'- {b}' for b in bad))
    if not UNCHECKED: bad += verify(root / 'data')
    seen_bad, notes, seen = look(); voice_bad, pairs = ([], []) if UNCHECKED else voiceover(seen); bad += seen_bad + voice_bad
    for n in notes: print('note:', n)
    if bad: sys.exit('The film is not right yet:\n' + '\n'.join(f'- {b}' for b in bad))
    (root / 'out').mkdir(exist_ok=True); (root / 'out/stats.txt').write_text(listing(seen, pairs))
    print(f'{film.TITLE}: {len(shots)} shots, {duration}s. ' + ('The stats check is off, so no number was checked.' if UNCHECKED else 'Every number is in stats.json and agrees with its source.'))
