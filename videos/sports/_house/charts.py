"""The channel's charts. Each is a component: data, labels and colours go in, and it draws itself for any moment.
Numbers only come in as stats (stats.py). See README.md for every component with an example.

Shared by all: `at` is when it starts to move, in film time, and the cut into the shot if not given. Hang it on a word.
`box` is where it goes: left, top, right, bottom. Colours are one accent and one for the other side, or team colours."""
from dataclasses import dataclass, field
from typing import Optional
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, ease, mix, out, sat
from stats import Say, Stat, rank, tick
BODY = (60, 430, 960, 1350)          # under a headline, above the source line
WHOLE = (60, 190, 960, 1350)

def only_stats(*items, words=False):
    for s in items:
        assert isinstance(s, Stat), f'{s!r} is not a stat. Numbers come from data/stats.json, with stat(...)'
        assert words or not s.is_text, f'{s.id} is {s.value!r}, which has no length or height. Show it with StatCard, PlayerCard, RankingTable or say()'
def day(iso): y, m, d = iso.split('-'); return f'{"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()[int(m) - 1]} {int(d)}, {y}'

@dataclass
class Headline:
    """What the shot says, in a few words. It is up from the first frame."""
    text: str
    small: str = ''
    color: str = ACCENT
    y: float = 290
    def draw(self, c, t, shot):
        c.rect(60, 176, 60 + 120 * out(t, shot.start - .12, .4), 188, self.color)
        end = c.wrapped(60, self.y, self.text.upper() if isinstance(self.text, Say) else self.text.upper(), 'number', 112, INK, 900, 2, .92)
        if self.small: c.text(60, end + 56, self.small, 'label', 34, MUTED, fit=900)

@dataclass
class BarRace:
    """Ranked bars that reorder over time. data is {name: series}, and every series has the same x.
    The period stands at the top right, so keep the headline over it short."""
    data: dict
    colors: dict = field(default_factory=dict)      # name: colour. The rest stay grey
    top: int = 6
    at: Optional[float] = None
    until: Optional[float] = None                   # when the last period is reached. Default: .9 s before the cut
    box: tuple = BODY
    def __post_init__(self):
        xs = {tuple(p.x for p in s) for s in self.data.values()}; assert len(xs) == 1, 'every series in a BarRace needs the same x'
        for s in self.data.values(): only_stats(*s)
        self.n = len(next(iter(xs))); names = list(self.data)
        self.order = [{name: i for i, name in enumerate(sorted(names, key=lambda m: (-self.data[m][k].value, names.index(m))))} for k in range(self.n)]
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; a = shot.start if self.at is None else self.at; b = self.until or max(a + .5, shot.end - .9)
        pos = sat((t - a) / (b - a)) * (self.n - 1); i = min(int(pos), self.n - 2); q = ease(pos - i, .0, .7)
        value = {m: mix(s[i].value, s[i + 1].value, q) for m, s in self.data.items()}
        place = {m: mix(self.order[i][m], self.order[i + 1][m], q) for m in self.data}; most = max(value.values()) or 1
        rows = min(self.top, len(self.data)); high = (y1 - y0) / rows; grow = out(t, shot.start - .25, .7)
        for m in sorted(self.data, key=lambda m: -place[m]):
            if place[m] > rows - .5: continue
            y = y0 + place[m] * high; s = self.data[m][i + 1 if q >= 1 or pos >= self.n - 1 else i]
            length = max(6, (x1 - x0 - 200) * value[m] / most * grow); lit = m in self.colors
            c.text(x0, y + 36, m, 'label', 36, INK if lit else MUTED)
            c.rect(x0, y + 52, x0 + length, y + high - 22, self.colors.get(m, QUIET), 8, (False, True, True, False))
            done = q in (0., 1.) and grow >= 1
            c.text(x0 + length + 18, y + 52 + (high - 74) / 2 + 22, s.show() if done else s.at(value[m] * grow), 'number', 62, INK, fit=x1 - x0 - length - 18)
        now = next(iter(self.data.values()))[i + (q > .5)]
        c.text(x1, 290, now.when, 'number', 112, MUTED, 'rs')      # beside the headline, where no bar can reach it

@dataclass
class ComparisonBars:
    """Two sides on several stats. rows are (label, stat of a, stat of b), each row on its own scale."""
    a: str
    b: str
    rows: list
    colors: tuple = (ACCENT, SECOND)
    at: Optional[float] = None
    times: Optional[list] = None                    # one moment per row, for rows that wait for a word
    low: tuple = ()                                 # labels of the rows where less is better
    box: tuple = BODY
    def __post_init__(self):
        for _, p, q in self.rows: only_stats(p, q)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; mid = (x0 + x1) / 2; start = shot.start if self.at is None else self.at
        for x, name, color, anchor in ((x0, self.a, self.colors[0], 'ls'), (x1, self.b, self.colors[1], 'rs')):
            c.rect(x if anchor == 'ls' else x - 28, y0 + 8, x + 28 if anchor == 'ls' else x, y0 + 36, color, 6)
            c.text(x + 44 if anchor == 'ls' else x - 44, y0 + 38, name, 'label', 40, INK, anchor, fit=390)
        top = y0 + 84; high = min(230, (y1 - top) / len(self.rows))
        for i, (label, p, q) in enumerate(self.rows):
            when = self.times[i] if self.times else start + i * .45
            y = top + i * high; c.rect(x0, y, x1, y + 2, LINE)
            if t < when and self.times: c.text(mid, y + 58, label, 'plain', 32, QUIET, 'ms'); continue
            g = out(t, when, .7); most = max(p.value, q.value) or 1; best = p.value == q.value or None
            win = (p.value < q.value) if label in self.low else (p.value > q.value)
            c.text(mid, y + 58, label, 'label', 32, MUTED, 'ms', fit=420)
            c.text(x0, y + 92, p.show(g), 'number', 96, INK if best or win else MUTED, fit=230)
            c.text(x1, y + 92, q.show(g), 'number', 96, INK if best or not win else MUTED, 'rs', fit=230)
            half = mid - x0 - 4; by = y + 114
            c.rect(x0, by, mid - 4, by + 30, PANEL); c.rect(mid + 4, by, x1, by + 30, PANEL)
            c.rect(mid - 4 - half * g * p.value / most, by, mid - 4, by + 30, self.colors[0], 6, (True, False, False, True))
            c.rect(mid + 4, by, mid + 4 + half * g * q.value / most, by + 30, self.colors[1], 6, (False, True, True, False))

def steps(most, n=4):
    """Round numbers for an axis from 0."""
    raw = most / n; p = 10 ** len(str(int(raw))) / 10 if raw >= 1 else .1
    size = next(m * p for m in (1, 2, 2.5, 5, 10) if m * p >= raw); k = 0; out_ = []
    while not out_ or out_[-1] < most: out_.append(round(size * k, 6)); k += 1
    return out_

@dataclass
class LineChart:
    """One or more lines over time that draw in from the left. lines is {name: series}."""
    lines: dict
    colors: Optional[dict] = None                   # name: colour. Default: the accent, then the second colour, then grey
    point: Optional[tuple] = None                   # (name, x) of the number to point out
    point_at: Optional[float] = None                # when it lights up. Default: when the line is drawn
    at: Optional[float] = None
    length: float = 1.5                             # seconds the lines take
    unit: str = ''                                  # what the axis counts, such as "points per game"
    box: tuple = BODY
    def __post_init__(self):
        for s in self.lines.values(): only_stats(*s)
        self.xs = [p.x for p in next(iter(self.lines.values()))]
        assert all([p.x for p in s] == self.xs for s in self.lines.values()), 'every line in a LineChart needs the same x'
        hues = [ACCENT, SECOND] + [QUIET] * 9; self.colors = self.colors or dict(zip(self.lines, hues))
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; a = shot.start if self.at is None else self.at; u = ease(t, a - .1, a + self.length)
        ticks = steps(max(p.value for s in self.lines.values() for p in s)); most = ticks[-1]
        y = y0
        if len(self.lines) > 1:
            x = x0
            for name in self.lines: c.rect(x, y + 12, x + 40, y + 20, self.colors[name], 4); x += 54 + c.text(x + 54, y + 28, name, 'label', 34, INK) + 44
            y += 60
        if self.unit: c.text(x0, y + 26, self.unit, 'plain', 28, MUTED); y += 50
        left = x0 + max(c.measure(tick(v), 'plain', 28) for v in ticks) + 22; right = x1 - 40; bottom = y1 - 50; y += 20; roof = y
        if self.point and next(p.value for p in self.lines[self.point[0]] if p.x == self.point[1]) > .6 * most: y += 170      # room for the callout
        px = lambda i: mix(left + 12, right, i / (len(self.xs) - 1)); py = lambda v: mix(bottom, y, v / most)
        for v in ticks: c.rect(left, py(v) - 1, x1, py(v) + 1, LINE); c.text(left - 16, py(v) + 10, tick(v), 'plain', 28, MUTED, 'rs')
        some = next(iter(self.lines.values())); gap = max(1, round((len(self.xs) - 1) / 4))
        for i in range(0, len(self.xs), gap):
            if len(self.xs) - 1 - i >= gap * .6: c.text(px(i), y1 - 4, some[i].when, 'plain', 28, MUTED, 'ms')
        c.text(px(len(self.xs) - 1), y1 - 4, some[-1].when, 'plain', 28, MUTED, 'ms')
        pos = u * (len(self.xs) - 1); whole = min(int(pos), len(self.xs) - 2)
        for name, s in reversed(self.lines.items()):
            pts = [(px(i), py(s[i].value)) for i in range(whole + 1)]
            tip = (px(pos), py(mix(s[whole].value, s[whole + 1].value, pos - whole))); pts.append(tip)
            if len(self.lines) == 1: c.area([(pts[0][0], bottom), *pts, (tip[0], bottom)], blend(BG, self.colors[name], .16))
            c.line(pts, self.colors[name], 9); c.circle(*tip, 17, BG); c.circle(*tip, 12, self.colors[name])
        if self.point:
            name, x = self.point; i = self.xs.index(x); one = self.lines[name][i]; when = a + self.length if self.point_at is None else self.point_at; g = out(t, when, .45)
            if g > 0:
                X, Y = px(i), py(one.value); beat = (t - when) % 1.2 / 1.2
                c.circle(X, Y, 20 + 34 * beat, ring=blend(self.colors[name], BG, beat), width=5)
                c.circle(X, Y, 24 * g, BG); c.circle(X, Y, 17 * g, INK)
                w = max(c.measure(one.show(), 'number', 92), c.measure(one.when, 'label', 30)) + 48; high = 150
                bx = min(max(X - w / 2, left), x1 - w); by = Y - 44 - high if Y - 44 - high > roof - 10 else Y + 44
                c.rect(bx, by + 12 * (1 - g), bx + w, by + high, INK, 14)
                c.text(bx + w / 2, by + 88, one.show(g), 'number', 92, BG, 'ms'); c.text(bx + w / 2, by + 128, one.when, 'label', 30, '#3C4763', 'ms')

@dataclass
class StatCard:
    """One huge number, what it counts, and a short line that puts it in context."""
    stat: Stat
    label: Optional[str] = None                     # default: the stat's own label
    context: str = ''
    color: str = ACCENT
    at: Optional[float] = None
    context_at: Optional[float] = None
    box: tuple = WHOLE
    def __post_init__(self): only_stats(self.stat, words=True)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; a = shot.start if self.at is None else self.at; g = out(t, a - .15, .9); y = mix(y0, y1, .52)
        wide = c.measure(self.stat.show(), 'number', 100); size = min(430, (x1 - x0) / wide * 100)
        c.text(x0, y - size * .82, self.label or self.stat.label, 'label', 52, MUTED, fit=x1 - x0)
        if t >= a - .15: c.text(x0, y, self.stat.show(g), 'number', size, INK, fit=x1 - x0)
        c.rect(x0, y + 46, x1, y + 60, PANEL); c.rect(x0, y + 46, mix(x0, x1, out(t, a, 1.4)), y + 60, self.color)
        when = a + .5 if self.context_at is None else self.context_at
        if self.context and t >= when: c.wrapped(x0, y + 150 + 24 * (1 - out(t, when, .4)), self.context, 'label', 50, blend(BG, INK, .3 + .7 * out(t, when, .3)), x1 - x0, 3, 1.25)

@dataclass
class PlayerCard:
    """A player: name, team, position and three or four key stats. Initials instead of a photo."""
    name: str
    team: str
    position: str
    stats: list                                     # stats, or (label, stat)
    color: str = ACCENT
    at: Optional[float] = None
    times: Optional[list] = None
    box: tuple = WHOLE
    def __post_init__(self):
        self.stats = [s if isinstance(s, tuple) else (s.label, s) for s in self.stats]; only_stats(*(s for _, s in self.stats), words=True)
        assert 1 <= len(self.stats) <= 4, 'a PlayerCard has up to four stats'
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; a = shot.start if self.at is None else self.at
        c.rect(x0, y0, x1, y1, PANEL, 28); c.rect(x0, y0 + 60, x0 + 14, y0 + 60 + 250 * out(t, shot.start - .2, .5), self.color)
        initials = ''.join(w[0] for w in self.name.split()[:1] + self.name.split()[1:][-1:]).upper()
        c.circle(x0 + 170, y0 + 185, 112, self.color); c.text(x0 + 170, y0 + 225, initials, 'number', 118, INK, 'ms', fit=180)
        end = c.wrapped(x0 + 320, y0 + 160, self.name.upper(), 'number', 112, INK, x1 - x0 - 360, 2, .9)
        c.text(x0 + 320, end + 56, f'{self.team} · {self.position}', 'label', 34, MUTED, fit=x1 - x0 - 360)
        top = y0 + 400; rows = (len(self.stats) + 1) // 2; high = (y1 - top) / max(2, rows); wide = (x1 - x0) / 2
        for i, (label, s) in enumerate(self.stats):
            when = self.times[i] if self.times else a + .15 + i * .22; x = x0 + 56 + i % 2 * wide; y = top + i // 2 * high
            if i % 2 == 0: c.rect(x0 + 56, y, x1 - 56, y + 2, LINE)
            c.text(x, y + 74, label, 'label', 34, MUTED, fit=wide - 90)
            if t >= when: c.text(x, y + 226, s.show(out(t, when, .6)), 'number', 168, INK, fit=wide - 90)

@dataclass
class RankingTable:
    """A top 5 or top 10 that comes up row by row. rows are (name, stat), already in order."""
    rows: list
    highlight: dict = field(default_factory=dict)   # {name: colour}, or {name: (colour, when it lights up)}
    at: Optional[float] = None
    gap: float = .22                                # seconds between rows
    times: Optional[list] = None                    # or one moment per row
    countdown: bool = False                         # from the last place up to the first
    box: tuple = BODY
    def __post_init__(self): only_stats(*(s for _, s in self.rows), words=True); assert len(self.rows) <= 10, 'a RankingTable has up to ten rows'
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; a = shot.start if self.at is None else self.at; n = len(self.rows); high = min(184, (y1 - y0) / n); k = min(1.1, high / 150)
        for i, (name, s) in enumerate(self.rows):
            turn = n - 1 - i if self.countdown else i; when = self.times[i] if self.times else a + turn * self.gap
            y = y0 + i * high; g = out(t, when, .4); base = y + high / 2
            color, since = self.highlight.get(name, (None, 0)) if isinstance(self.highlight.get(name), tuple) else (self.highlight.get(name), when)
            since = max(since, when); lit = color is not None and t >= since
            c.rect(x0, y + high - 2, x1, y + high, LINE)
            c.text(x0 + 24, base + 30 * max(.7, k), rank(i + 1), 'number', 84 * max(.7, k), QUIET)
            if t < when: continue
            if lit: c.rect(x0, y + 6, mix(x0, x1, out(t, since, .4)), y + high - 8, color, 10); c.text(x0 + 24, base + 30 * max(.7, k), rank(i + 1), 'number', 84 * max(.7, k), BG)
            x = x0 + 130 + 40 * (1 - g); wide = c.measure(s.show(), 'number', 84 * max(.75, k))
            c.text(x, base + 16 * max(.8, k), name, 'label', 46 * max(.8, k), BG if lit else INK, fit=x1 - x0 - 200 - wide)
            c.text(x1 - 24, base + 30 * max(.75, k), s.show(g), 'number', 84 * max(.75, k), BG if lit else INK, 'rs')

@dataclass
class Scoreboard:
    """A final score, or where a game stands. periods is (series of a, series of b), such as the quarters."""
    a: str
    b: str
    score: tuple                                    # two stats
    status: str = 'Final'
    periods: Optional[tuple] = None
    colors: tuple = (ACCENT, SECOND)
    at: Optional[float] = None
    score_at: Optional[float] = None                # when the score comes up. Default: right away
    pace: float = .3                                # seconds between periods
    box: tuple = BODY
    def __post_init__(self): only_stats(*self.score, *(p for s in self.periods or () for p in s))
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; a = shot.start if self.at is None else self.at; mid = (x0 + x1) / 2; since = a - .1 if self.score_at is None else self.score_at; g = out(t, since, .6); p, q = self.score
        w = c.measure(self.status.upper(), 'label', 34) + 56; c.rect(x0, y0, x0 + w, y0 + 64, INK, 10)
        c.text(x0 + w / 2, y0 + 44, self.status.upper() if not isinstance(self.status, Say) else self.status.upper(), 'label', 34, BG, 'ms')
        top = y0 + 96; high = 480 if self.periods else 560
        for x, name, s, color, won in ((x0, self.a, p, self.colors[0], p.value >= q.value), (mid + 10, self.b, q, self.colors[1], q.value >= p.value)):
            wide = mid - 10 - x0; c.rect(x, top, x + wide, top + high, PANEL, 22); c.rect(x, top + high - 16, x + wide * g, top + high, color)
            c.text(x + 36, top + 84, name, 'label', 44, INK if won or t < since else MUTED, fit=wide - 72)
            if t >= since: c.text(x + wide / 2, top + high - 90, s.show(g), 'number', 330, INK if won else MUTED, 'ms', fit=wide - 70)
        if not self.periods: return
        y = top + high + 40; n = len(self.periods[0]); step = (x1 - x0 - 330) / n
        for i, one in enumerate(self.periods[0]): c.text(x0 + 330 + (i + .5) * step, y + 34, one.when, 'plain', 32, MUTED, 'ms')
        for r, (name, s) in enumerate(((self.a, self.periods[0]), (self.b, self.periods[1]))):
            yy = y + 60 + r * 92; c.rect(x0, yy, x1, yy + 2, LINE); c.rect(x0, yy + 32, x0 + 24, yy + 56, self.colors[r], 5); c.text(x0 + 42, yy + 58, name, 'label', 36, INK, fit=270)
            for i, one in enumerate(s):
                when = a + .3 + i * self.pace
                if t >= when: c.text(x0 + 330 + (i + .5) * step, yy + 66, one.show(out(t, when, .4)), 'number', 64, INK, 'ms', fit=step - 8)

@dataclass
class SourceTag:
    """Where a shot's numbers are from. shots.py puts it under every shot that shows a stat."""
    stats: tuple
    y: float = 1412
    def draw(self, c, t, shot):
        dates = {}
        for s in self.stats: dates[s.source] = min(dates.get(s.source, s.as_of), s.as_of)      # the oldest, if they differ
        one = [Say(f'Source: {source} · as of {day(d)}', self.stats, kind='source') for source, d in dates.items()]
        for i, line in enumerate(one[:2] if len(one) < 3 else [Say('Sources: ' + ', '.join(dates) + f' · as of {day(min(dates.values()))}', self.stats, kind='source')]):
            c.text(60, self.y + (i - (len(one) == 2)) * 32, line, 'plain', 26, MUTED, fit=900)
