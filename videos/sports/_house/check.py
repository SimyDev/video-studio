"""Checks a whole film before it may be rendered. kit.py and export.py run it, and the bot does too.

It draws every shot at many moments and looks at everything that was written on screen:
  - every number is a stat from data/stats.json, and that file agrees with its source files
  - every number said in the voiceover has its stat on screen while it is said, with the right value
  - every counter has reached its number before the cut, and no text overlaps or leaves the safe zone
  - a sponsored film shows the disclosure in every frame of the read and the end card
If the bot put a file called 'unchecked' in data/, the owner had the stats check switched off. Then the first two are skipped,
a typed number is only a note, and the list says that nothing was checked. Everything else still has to be right.

Then it writes out/stats.txt, the list of stats the owner gets with the video. Things worth a look are printed as notes."""
import re, sys
import numpy as np
from kit import CHANNEL, SAFE, duration, film, fps, root, shot_at, shots, voice
from shots import picture, raw, sources
from sponsor import current
from stats import Say, book, decimals, numbers, spoken, verify
HOUSE = {'art.py', 'charts.py', 'check.py', 'draw.py', 'export.py', 'fonts.py', 'host.py', 'kit.py', 'lettering.py', 'looks.py', 'review.py', 'score.py', 'shots.py', 'sponsor.py', 'stats.py', 'texture.py', 'validate.py', 'voice.py'}
BANNED = re.compile(r'\bPIL\b|\bImageDraw\b|\bImageFont\b|\bSay\b|\bStat\(|\btick\(|\brank\(|\.d\.|\.im\b|\.drawn\b')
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

def look():
    """Problems, notes, and which stats each shot shows with their value."""
    bad, notes, seen = [], [], []
    for i, s in enumerate(shots):
        times = [*np.arange(s.start, s.end - 1 / fps, 1 / 8), s.end - 1 / fps]; shown = {}; told = set(); promise = current() if s.name in ('sponsor', 'sponsor_card') else None
        def once(what, note=False):
            if what not in told: told.add(what); (notes if note else bad).append(f'shot {s.name}: {what}')
        for t in times:
            c = picture(t, 360)
            for d in c.drawn:
                for n in loose(d.text): once(f'"{n}" in "{d.text}" is not from stats.json', UNCHECKED)
                a, b, x, y = d.box
                if a < SAFE[0] - 6 or b < SAFE[1] - 6 or x > SAFE[2] + 6 or y > SAFE[3] + 6: once(f'"{d.text}" is outside the safe zone')
                if t == times[-1] and not getattr(d.text, 'final', True): once(f'"{d.text}" is still counting at the cut. Start it earlier')
                if getattr(d.text, 'final', False) and d.text.kind == 'stat':
                    for one in d.text.stats:
                        if one.text(one.value) in d.text: shown[one.id] = one
            if promise and promise['disclosure'] not in ' '.join(map(str, (d.text for d in c.drawn))): once('the disclosure is not on screen the whole time')
            if sources(i) and not any(getattr(d.text, 'kind', '') == 'source' for d in c.drawn): once('has stats, but no source')
        for k, d in enumerate(c.drawn):                  # on the last frame, when everything is in its place
            for e in c.drawn[k + 1:]:
                wide, high = min(d.box[2], e.box[2]) - max(d.box[0], e.box[0]), min(d.box[3], e.box[3]) - max(d.box[1], e.box[1])
                if wide > 4 and high > 4 and str(d.text) != str(e.text): once(f'"{d.text}" and "{e.text}" overlap')
        for t in np.arange(s.start, s.end - 2, .25):
            a, b = (np.asarray(raw(0, u, 162, push=False), 'int16') for u in (t, t + 2))
            if (np.abs(a - b).max(2) > 24).mean() < .0004: notes.append(f'shot {s.name} stands still for 2 seconds from {t:.1f}s'); break
        seen.append(shown)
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
        if f.name in HOUSE: continue
        for hit in sorted(set(BANNED.findall(f.read_text()))): bad.append(f'{f.name} uses {hit}. Draw with the canvas and take numbers from stat(...), so they can be checked')
    if not UNCHECKED: bad += verify(root / 'data')
    seen_bad, notes, seen = look(); voice_bad, pairs = ([], []) if UNCHECKED else voiceover(seen); bad += seen_bad + voice_bad
    for n in notes: print('note:', n)
    if bad: sys.exit('The film is not right yet:\n' + '\n'.join(f'- {b}' for b in bad))
    (root / 'out').mkdir(exist_ok=True); (root / 'out/stats.txt').write_text(listing(seen, pairs))
    print(f'{film.TITLE}: {len(shots)} shots, {duration}s. ' + ('The stats check is off, so no number was checked.' if UNCHECKED else 'Every number is in stats.json and agrees with its source.'))
