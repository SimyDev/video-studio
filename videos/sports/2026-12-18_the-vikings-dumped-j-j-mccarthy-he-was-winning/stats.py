"""The only way a number gets on screen. Every stat comes from data/stats.json, and every entry there has to
point at the place in a source file where the number can be found again.

    from stats import stat, say
    stat('marlow_points')                 one number: .value .label .source .as_of, and .show(q) while it counts up
    stat('marlow_by_season')              a series: a list of numbers, each with its .x
    say('{} in one season', stat('best')) a sentence with numbers in it

data/sources/ holds the files as they came in (the owner's CSV, JSON or text, or the sports data API's answers), and
index.json there says where each is from. data/stats.json:

  {"stats": {
     "marlow_points": {"value": 2143, "label": "Career points", "source": "League site", "as_of": "2026-12-10",
                       "file": "leaders.csv", "at": {"row": {"player": "Ace Marlow"}, "column": "points"}},
     "marlow_by_season": {"value": [310, 655], "x": ["2019", "2020"], "label": "Career points", "source": "…", "as_of": "…",
                       "file": "race.csv", "at": {"row": {"player": "Ace Marlow"}, "x": "season", "column": "points"}},
     "best": {…, "file": "answer.json", "at": {"path": "/data/0/points"}},
     "lead": {"value": 88, "label": "Lead", "source": "…", "as_of": "…", "calc": "marlow_points - holt_points"}},
   "spoken": [{"said": "2,143", "stat": "marlow_points"}, {"said": "2020", "x_of": "marlow_by_season"},
              {"said": "one", "not_a_stat": "'one of the best', not a count"}],
   "missing": []}

In a text file there is no "at": the number has to be in the text. A JSON series is {"path": "/seasons", "x": "season",
"column": "points"}. A value can also be a text that isn't one number, like a 9-4-1 record or an opponent's name. It has to
be in the source just like that, and only StatCard, PlayerCard, RankingTable and say() can show it. Optional: "prefix", "suffix" and "plain": true, for a year or a jersey, which gets no comma.

  python3 stats.py numbers <text file>              the numbers said in a text
  python3 stats.py check <data folder> <text file>  checks all of this, as JSON. Exit code 1 if something is wrong"""
import ast, csv, datetime as dt, io, json, math, re, sys
from functools import lru_cache
from pathlib import Path
ROOT = Path(__file__).resolve().parent

# --- What goes on screen ---

class Say(str):
    """A text with numbers in it that knows which stats they are. `final` is False while one is still counting up."""
    def __new__(cls, text, stats=(), final=True, kind='stat'):
        s = super().__new__(cls, text); s.stats, s.final, s.kind = tuple(stats), final, kind; return s
    def upper(self): return Say(str.upper(self), self.stats, self.final, self.kind)

def say(text, *parts):
    """say('{} points in {}', a, b). Numbers may only come in as stats."""
    shown = [p.show() if isinstance(p, Stat) else p for p in parts]
    for p in shown: assert isinstance(p, str), f'{p!r} is a bare number. Use a stat from stats.json'
    return Say(text.format(*shown), [s for p in shown for s in getattr(p, 'stats', ())], all(getattr(p, 'final', True) for p in shown))

def rank(n): return Say(str(n), kind='rank')             # a place in a list, which is counted and not a stat
def tick(v): return Say(f'{v:,.10g}', kind='axis')       # a round number on an axis

def decimals(v): return 0 if float(v).is_integer() and not isinstance(v, float) else len(f'{v:.10g}'.partition('.')[2])

class Stat:
    def __init__(self, id, entry, value=None, x=None):
        self.id, self.entry, self.value, self.x = id, entry, entry['value'] if value is None else value, x
        self.source, self.as_of = entry['source'], entry['as_of']
    @property
    def label(self): return Say(self.entry['label'], [self])
    @property
    def when(self): return Say(str(self.x), [self])
    @property
    def is_text(self): return isinstance(self.value, str)
    def text(self, v):
        if isinstance(v, str): return v
        n = decimals(self.value)
        return self.entry.get('prefix', '') + (f'{v:.{n}f}' if self.entry.get('plain') else f'{v:,.{n}f}') + self.entry.get('suffix', '')
    def show(self, q=1.):
        """The number as text. q below 1 is on its way there."""
        if q >= 1 or self.is_text or self.entry.get('plain'): return Say(self.text(self.value), [self])
        return self.at(self.value * max(0., q))
    def at(self, v):
        """Between two values of a series."""
        return Say(self.text(v), [self], final=math.isclose(v, self.value))

@lru_cache(None)
def book(folder=None): return json.loads((Path(folder or ROOT / 'data') / 'stats.json').read_text())

@lru_cache(None)
def stat(id):
    """One Stat, or a list of them for a series."""
    entries = book()['stats']
    if id not in entries: raise KeyError(f'{id!r} is not in data/stats.json. Never fill in a number yourself. There are: {", ".join(entries)}')
    e = entries[id]
    if isinstance(e['value'], list): return [Stat(f'{id}[{x}]', e, v, x) for v, x in zip(e['value'], e['x'])]
    return Stat(id, e)

# --- Numbers in speech ---

UNITS = {w: i for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
TENS = {w: 10 * i for i, w in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split(), 2)}
SCALE = dict(hundred=100, thousand=1000, million=10 ** 6, billion=10 ** 9)
ORDINAL = {w: i for i, w in enumerate('first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(), 1)} | dict(twentieth=20, thirtieth=30, fiftieth=50, hundredth=100)
TIMES = dict(once=1, twice=2, double=2, doubled=2, triple=3, tripled=3, half=.5, dozen=12)
OVER, UNDER, ABOUT = {'over', 'than', 'above', 'past', 'least'}, {'nearly', 'almost', 'under', 'below', 'to'}, {'about', 'around', 'roughly', 'some', 'approximately'}
TOKEN = re.compile(r"\d{4}[-–/]\d\d(?!\d)|\d[\d,]*(?:\.\d+)?|\.\d+|[a-z]+", re.I)

class Number:
    """A number that is said. `step` is how exactly: 1000 for "42 thousand", .1 for "27.1"."""
    def __init__(self, said, value, step, scaled, near): self.said, self.value, self.step, self.scaled, self.near = said, value, step, scaled, near

def numbers(text):
    """Every number said in a text, in order, also when it is written out."""
    tokens = [(m.group(), m.start(), m.end()) for m in TOKEN.finditer(text)]; out = []; i = 0
    low = [t[0].lower() for t in tokens]
    def near(k):
        before = low[max(0, k - 2):k]
        if 'less' in before or 'fewer' in before: return 'under'
        for words, name in ((ABOUT, 'about'), (OVER, 'over'), (UNDER - {'to'}, 'under')):
            if words & set(before): return name
        return 'under' if before[-2:] == ['close', 'to'] else None
    def joined(k): return k < len(tokens) and re.fullmatch(r"[\s-]*", text[tokens[k - 1][2]:tokens[k][1]]) is not None
    def add(a, b, value, step, scaled=False): out.append(Number(text[tokens[a][1]:tokens[b - 1][2]], value, step, scaled, near(a)))
    while i < len(tokens):
        w = low[i]; a = i
        if re.match(r'\d{4}[-–/]', w): add(i, i + 1, int(w[:4]), 1); i += 1; continue         # a season, 2019-20
        if w[0].isdigit() or w[0] == '.':
            digits = w.rstrip(',').replace(',', ''); value = float(digits); step = 10. ** -len(digits.partition('.')[2]); i += 1
            if joined(i) and low[i] in SCALE: step *= SCALE[low[i]]; value *= SCALE[low[i]]; i += 1; add(a, i, value, step, True)
            else: add(a, i, value, step)
            if i < len(tokens) and low[i] in ('st', 'nd', 'rd', 'th') and tokens[i][1] == tokens[i - 1][2]: i += 1
            continue
        if w in ORDINAL: add(i, i + 1, ORDINAL[w], 1); i += 1; continue
        if w in TIMES: add(i, i + 1, TIMES[w], TIMES[w] if w == 'half' else 1); i += 1; continue
        begins = w in UNITS or w in TENS or (w == 'a' and i + 1 < len(low) and low[i + 1] in SCALE)
        if not begins: i += 1; continue
        total = part = 0; step = 1; scaled = False; last = None
        while i < len(tokens) and (i == a or joined(i)):
            w = low[i]
            if w == 'a' and i == a: part = 1; last = 'unit'
            elif w in TENS and last in (None, 'scale'): part += TENS[w]; last = 'tens'
            elif w in UNITS and (last in (None, 'scale') or (last == 'tens' and 0 < UNITS[w] < 10)): part += UNITS[w]; last = 'unit'
            elif w in ORDINAL and last == 'tens' and ORDINAL[w] < 10: part += ORDINAL[w]; i += 1; break       # twenty-first
            elif w in SCALE:
                step = SCALE[w]; scaled = True; last = 'scale'
                if w == 'hundred': part *= 100
                else: total += part * SCALE[w]; part = 0
            elif w == 'and' and last == 'scale' and i + 1 < len(low) and (low[i + 1] in UNITS or low[i + 1] in TENS): pass
            else: break
            if w in UNITS or w in TENS: step = 1
            i += 1
        value = total + part
        if i + 1 < len(low) and low[i] == 'point' and low[i + 1] in UNITS:
            i += 1; tail = ''
            while i < len(low) and low[i] in UNITS and UNITS[low[i]] < 10: tail += str(UNITS[low[i]]); i += 1
            value += float('0.' + tail); step = 10. ** -len(tail); scaled = False
            if i < len(low) and low[i] in SCALE: value *= SCALE[low[i]]; step *= SCALE[low[i]]; scaled = True; i += 1
        elif not scaled and value in (19, 20) and joined(i) and (low[i] in TENS or UNITS.get(low[i], 0) >= 10):      # nineteen ninety-eight
            rest = TENS.get(low[i], UNITS.get(low[i], 0)); i += 1
            if rest >= 20 and joined(i) and 0 < UNITS.get(low[i], 0) < 10: rest += UNITS[low[i]]; i += 1
            value = value * 100 + rest
        add(a, i, value, step, scaled)
    return out

def agrees(n, value):
    """Whether a spoken number is right for a value. Returns (right, a note for the owner if it is not exact)."""
    if math.isclose(n.value, value, rel_tol=1e-9, abs_tol=1e-9): return True, None
    step = n.step
    if n.near and n.value and float(n.value).is_integer():
        while n.value % (step * 10) == 0: step *= 10                    # "over 42,000" is said to the thousand
    q = value / step; same = lambda f: math.isclose(f(q + 1e-9 * (1 if f is math.floor else -1 if f is math.ceil else 0)) * step, n.value, rel_tol=1e-9)
    if n.near == 'over': return value > n.value and same(math.floor), 'over'
    if n.near == 'under': return value < n.value and same(math.ceil), 'under'
    whole = not float(value).is_integer() and n.step == 1                # 27.1 said as 27
    return (n.near == 'about' or n.scaled or whole) and same(lambda v: math.floor(v + .5)), 'rounded'

# --- Checking ---

def number_in(cell):
    """2,143 or 47.3% or $1.2M as a number, or None."""
    m = re.fullmatch(r'[$€£]?\s*([-+]?[\d,]*\.?\d+)\s*([KMB%]?)', str(cell).strip(), re.I)
    return None if isinstance(cell, bool) or not m else float(m[1].replace(',', '')) * {'K': 1e3, 'M': 1e6, 'B': 1e9}.get(m[2].upper(), 1)

def is_words(value): return all(isinstance(v, str) for v in (value if isinstance(value, list) else [value]))
def rows_of(path): return list(csv.DictReader(io.StringIO(path.read_text('utf-8-sig'))))
def walk(node, path):
    for key in filter(None, path.split('/')): node = node[int(key)] if isinstance(node, list) else node[key]
    return node

def found(path, e):
    """What the source file says at the place an entry points to: (values, xs or None)."""
    at = e.get('at') or {}; many = isinstance(e['value'], list); texts = is_words(e['value'])
    number_in = (lambda cell: str(cell).strip()) if texts else globals()['number_in']
    if path.suffix == '.csv':
        rows = [r for r in rows_of(path) if all(str(r.get(k, '')).strip() == str(v).strip() for k, v in (at.get('row') or {}).items())]
        if not rows: raise LookupError(f'no row with {at.get("row")}')
        if at.get('column') not in rows[0]: raise LookupError(f'no column {at.get("column")!r}')
        if not many and len(rows) > 1: raise LookupError(f'{len(rows)} rows fit {at.get("row")}, so it is not clear which one')
    elif path.suffix == '.json':
        node = walk(json.loads(path.read_text()), at.get('path', ''))
        if not many: return [number_in(node)], None
        rows = node if 'column' in at else [{'x': None, 'value': v} for v in node]
        if 'column' not in at: at = dict(column='value', x=None)
    else:
        told = [n.value for n in numbers(path.read_text())]; want = e['value'] if many else [e['value']]
        if texts: return [v if v.casefold() in path.read_text().casefold() else None for v in want], None
        return [v if any(math.isclose(v, n) for n in told) else None for v in want], None
    return [number_in(r[at['column']]) for r in rows], [str(r[at['x']]) for r in rows] if many and at.get('x') else None

def mentions(text, day, added):
    """Whether a text gives this date, in one of the usual ways."""
    if day.isoformat() in text: return True
    m, d = f'(?:{day:%B}|{day:%b})', f'0?{day.day}'; low = text.lower()
    if re.search(rf'\b{m}\.? {d}(?:st|nd|rd|th)?\b|\b{d} {m}\b|\b0?{day.month}/{d}\b', text, re.I): return True
    return bool(re.search(r'\b(today|now|tonight)\b', low)) and day == added

def calculate(expression, stats):
    """+ - * / and round() over other stats. The only plain number allowed is 100, for a percentage."""
    def go(n):
        if isinstance(n, ast.Expression): return go(n.body)
        if isinstance(n, ast.Name):
            if not isinstance(stats[n.id]['value'], (int, float)): raise ValueError(f'{n.id} is not one number')
            return stats[n.id]['value']
        if isinstance(n, ast.Constant) and n.value in (100,): return n.value
        if isinstance(n, ast.BinOp) and type(n.op) in (ast.Add, ast.Sub, ast.Mult, ast.Div):
            a, b = go(n.left), go(n.right); return {ast.Add: lambda: a + b, ast.Sub: lambda: a - b, ast.Mult: lambda: a * b, ast.Div: lambda: a / b}[type(n.op)]()
        raise ValueError(f'{ast.unparse(n)!r} is not allowed in calc')
    return go(ast.parse(expression, mode='eval'))

def inputs(e, stats): return [stats[n.id] for n in ast.walk(ast.parse(e['calc'], mode='eval')) if isinstance(n, ast.Name)]

def verify(folder, today=None):
    """Problems with stats.json: what is missing, and every value that is not what its source says."""
    folder = Path(folder); today = today or dt.date.today(); sources = folder / 'sources'; bad = []
    stats = book(str(folder)).get('stats', {}); index = json.loads((sources / 'index.json').read_text()) if (sources / 'index.json').exists() else {}
    for id, e in stats.items():
        say_ = lambda what: bad.append(f'{id}: {what}')
        lacking = [k for k in ('value', 'label', 'source', 'as_of') if e.get(k) in (None, '', [])]
        if lacking: say_(f'has no {" or ".join(lacking)}'); continue
        if not re.fullmatch(r'[A-Za-z_]\w*', id): say_('needs a plain name, like career_points'); continue
        try: day = dt.date.fromisoformat(e['as_of'])
        except ValueError: say_(f'as_of {e["as_of"]!r} is not a date like 2026-12-10'); continue
        if day > today: say_(f'as_of {e["as_of"]} is in the future')
        values = e['value'] if isinstance(e['value'], list) else [e['value']]
        words = is_words(e['value'])
        if not words and any(isinstance(v, bool) or not isinstance(v, (int, float)) for v in values): say_('value has to be a number or a text, or a list of one of them'); continue
        if isinstance(e['value'], list) and len(e.get('x') or []) != len(values): say_('a series needs one x for every value'); continue
        if 'calc' in e:
            try: got = calculate(e['calc'], stats); n = decimals(e['value'])
            except (KeyError, ValueError, SyntaxError, TypeError, ZeroDivisionError) as why: say_(f'calc {e["calc"]!r} does not work: {why}'); continue
            if not math.isclose(math.floor(got * 10 ** n + .5) / 10 ** n, e['value'], rel_tol=1e-9): say_(f'is {e["value"]}, but {e["calc"]} gives {got:g}')
            if any(i['source'] not in e['source'] for i in inputs(e, stats)): say_('source has to name the sources of the numbers it is calculated from')
            if e['as_of'] != min(i['as_of'] for i in inputs(e, stats)): say_('as_of has to be the oldest date of the numbers it is calculated from')
            continue
        path = sources / Path(str(e.get('file', ''))).name
        if not e.get('file') or not path.is_file(): say_(f'has no source file ({e.get("file") or "none named"})'); continue
        try: got, xs = found(path, e)
        except (LookupError, TypeError, ValueError) as why: say_(f'cannot be found in {path.name}: {why}'); continue
        if len(got) != len(values): say_(f'has {len(values)} values, but {path.name} has {len(got)} there'); continue
        for v, g in zip(values, got):
            if g is None or (v.strip() != g.strip() and v != g if words and path.suffix != '.txt' else not words and not math.isclose(v, g, rel_tol=1e-9, abs_tol=1e-9)): say_(f'is {v}, but {path.name} says {"something else" if g is None else g if words else f"{g:g}"}')
        if xs is not None and xs != [str(x) for x in e['x']]: say_(f'its x values are not the ones in {path.name}')
        about = index.get(path.name, {}); told = f'{about.get("note", "")} {path.read_text("utf-8-sig")}'
        if e['source'].lower() not in f'{about.get("source", "")} {told}'.lower(): say_(f'nothing says that {path.name} is from {e["source"]!r}')
        added = dt.date.fromisoformat(about['added']) if about.get('added') else None
        if e['as_of'] != about.get('as_of') and not mentions(told, day, added): say_(f'nothing says that {path.name} is as of {e["as_of"]}')
    return bad

def spoken(folder, text):
    """Matches the numbers said in a text with stats.json. Returns (problems, [(number, entry, note)])."""
    b = book(str(folder)); stats = b.get('stats', {}); entries = b.get('spoken', []); bad = []; pairs = []; said = numbers(text)
    for i, n in enumerate(said):
        e = entries[i] if i < len(entries) else {}; where = f'you say "{n.said}" (number {i + 1})'
        mine = numbers(str(e.get('said', '')))
        if len(mine) != 1 or not math.isclose(mine[0].value, n.value): bad.append(f'{where}, and "spoken" has {e.get("said", "nothing")!r} in that place'); continue
        note = None
        if e.get('stat'):
            id, _, x = str(e['stat']).partition('['); s = stats.get(id)
            if not s: bad.append(f'{where}, and {id!r} is not in the stats'); continue
            if x:
                if x.rstrip(']') not in map(str, s.get('x', [])): bad.append(f'{where}, and {id} has no {x.rstrip("]")}'); continue
                value = s['value'][list(map(str, s['x'])).index(x.rstrip(']'))]
            else: value = s['value']
            if isinstance(value, list): bad.append(f'{where}: say which one of {id} that is, like {id}[{s["x"][-1]}]'); continue
            right, note = (any(math.isclose(n.value, m.value) for m in numbers(value)), None) if isinstance(value, str) else agrees(n, value)
            if not right: bad.append(f'{where}, but {id} is {value if isinstance(value, str) else format(value, ",")}'); continue
            note = note and f'you say "{n.said}", the number is {value:,}'
        elif e.get('x_of'):
            if not any(str(x).startswith(str(int(n.value))) for x in stats.get(e['x_of'], {}).get('x', [])): bad.append(f'{where}, and {e["x_of"]} has nothing for it'); continue
        elif not str(e.get('not_a_stat', '')).strip(): bad.append(f'{where}, and no stat belongs to it'); continue
        pairs.append((n, e, note))
    if len(entries) > len(said): bad.append(f'"spoken" has {len(entries)} numbers, but {len(said)} are said')
    return bad, pairs

def main(argv):
    if argv[:1] == ['numbers'] and len(argv) == 2: print(json.dumps([n.said for n in numbers(Path(argv[1]).read_text())], ensure_ascii=False)); return
    if argv[:1] != ['check'] or len(argv) != 3: sys.exit(__doc__)
    try: problems = verify(argv[1]); wrong, pairs = spoken(argv[1], Path(argv[2]).read_text())
    except (OSError, ValueError, AttributeError, TypeError, KeyError) as e: problems, wrong, pairs = [f'stats.json cannot be read: {type(e).__name__}: {e}'], [], []
    print(json.dumps(dict(problems=problems + wrong, notes=[note for _, _, note in pairs if note]), ensure_ascii=False)); sys.exit(bool(problems + wrong))

if __name__ == '__main__': main(sys.argv[1:])
