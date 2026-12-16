"""Components made for this film: what the house film doesn't have, for a playoff race.
Records such as 7-6, real seeds with a cut line, a schedule that opens game by game, and a dashed path to a finish.
Same rules as charts.py: numbers come in as stats or through say(), `at` is a moment in film time."""
from dataclasses import dataclass, field
from typing import Any, Optional
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, mix, out
L, R = 60, 960

def fade(color, q, under=BG): return blend(under, color, .15 + .85 * q)
def beat(t, since, every=1.2): return (t - since) % every / every

@dataclass
class Switch:
    """Shows one part after another. parts is (from when, part), and the first is up from the cut."""
    parts: tuple
    def draw(self, c, t, shot):
        ([p for when, p in self.parts if t >= when] or [self.parts[0][1]])[-1].draw(c, t, shot)

@dataclass
class Big:
    """Like StatCard, for a number that isn't bare: 9TH, 3 OF 4. lines is (when, text), each takes the place of the one before."""
    text: Any
    label: str = ''
    at: float = 0
    lines: tuple = ()
    size: float = 430
    y: float = 900
    color: str = ACCENT
    def draw(self, c, t, shot):
        g = out(t, self.at - .1, .5); y = self.y
        c.text(L, y - self.size * .82, self.label, 'label', 50, MUTED, fit=R - L)
        if g > 0: c.text(L, y + 36 * (1 - g), self.text, 'number', self.size, fade(INK, g), fit=R - L)
        c.rect(L, y + 46, R, y + 60, PANEL); c.rect(L, y + 46, mix(L, R, out(t, self.at, 1.4)), y + 60, self.color)
        for when, text in reversed(self.lines):
            if t >= when: q = out(t, when, .4); c.wrapped(L, y + 150 + 24 * (1 - q), text, 'label', 54, fade(INK, q), R - L, 2, 1.25); break

@dataclass
class TeamCard:
    """A team: initials, name, its record as the big number, and its place."""
    initials: str
    name: str
    team: str
    record: Any
    place: Any
    place_label: str
    record_at: float
    place_at: float
    color: str = ACCENT
    def draw(self, c, t, shot):
        c.rect(L, 190, R, 1350, PANEL, 28); c.rect(L, 250, L + 14, 250 + 230 * out(t, shot.start - .2, .5), self.color)
        c.circle(230, 365, 112, self.color); c.text(230, 405, self.initials, 'number', 118, INK, 'ms')
        c.text(380, 380, self.name, 'number', 130, INK, fit=540); c.text(380, 440, self.team, 'label', 38, MUTED)
        c.rect(116, 540, R - 56, 542, LINE); c.text(116, 610, 'Record', 'label', 40, MUTED)
        g = out(t, self.record_at - .08, .45)
        if g > 0: c.text(510, 925 + 40 * (1 - g), self.record, 'number', 400, fade(INK, g, PANEL), 'ms', fit=780)
        c.rect(116, 1000, R - 56, 1002, LINE); c.text(116, 1070, self.place_label, 'label', 40, MUTED)
        g = out(t, self.place_at - .08, .45)
        if g > 0:
            c.rect(116, 1110, mix(116, R - 56, g), 1300, self.color, 16)
            c.text(510, 1268, self.place, 'number', 170, INK, 'ms', fit=720)

@dataclass
class Strip:
    """One fact in a bar across the frame: a label, a line under it, and the number at the right."""
    y0: float
    y1: float
    at: float
    label: str
    small: str
    value: Any
    color: str = ACCENT
    def draw(self, c, t, shot):
        g = out(t, self.at - .05, .4); mid = (self.y0 + self.y1) / 2
        if g <= 0: return
        c.rect(L, self.y0, mix(L, R, g), self.y1, self.color, 18)
        if g < .5: return
        w = c.text(R - 36, mid + 50, self.value, 'number', 140, INK, 'rs', fit=430)
        c.text(L + 36, mid - 2, self.label, 'label', 46, INK, fit=R - L - 110 - w)
        c.text(L + 36, mid + 46, self.small, 'plain', 34, INK, fit=R - L - 110 - w)

@dataclass
class Seeds:
    """Part of the standings with the real seeds and the line between in and out.
    rows are (seed, name, record, colour, when it comes up, when it lights up). cut: how many rows are in. tag: (row, text, when)."""
    rows: list
    cut: int
    cut_at: float
    tag: Optional[tuple] = None
    record_at: dict = field(default_factory=dict)   # {row: when}, for a record that waits for its word
    y: float = 420
    high: float = 196
    def draw(self, c, t, shot):
        y = self.y
        for i, (seed, name, record, color, when, lit_at) in enumerate(self.rows):
            if i == self.cut:
                g = out(t, self.cut_at, .5); c.rect(L, y + 34, mix(L, R, g), y + 40, INK)
                w = c.measure('PLAYOFF LINE', 'label', 30) + 44
                if g > .6: c.rect(510 - w / 2, y + 10, 510 + w / 2, y + 64, INK, 10); c.text(510, y + 48, 'PLAYOFF LINE', 'label', 30, BG, 'ms')
                y += 74
            g = out(t, when, .4); h = self.high - 14
            c.rect(L, y, R, y + h, PANEL, 18)
            if g > 0:
                q = out(t, lit_at, .4)
                if q > 0: c.rect(L, y, mix(L, R, q), y + h, color, 18)
                else: c.rect(L, y + 24, L + 12, y + h - 24, color)
                pale = INK if q > 0 else MUTED; x = L + 40 + 40 * (1 - g); tagged = self.tag and self.tag[0] == i and t >= self.tag[2]
                c.text(x, y + h / 2 + 34, seed, 'number', 96, pale); c.text(x + 160, y + h / 2 + (-6 if tagged else 17), name, 'label', 52, INK, fit=350)
                if tagged: c.text(x + 160, y + h / 2 + 46, self.tag[1], 'label', 34, fade(INK, out(t, self.tag[2], .3), color))
                if t >= self.record_at.get(i, 0): p = out(t, self.record_at.get(i, 0), .4); c.text(R - 36, y + h / 2 + 46 + 24 * (1 - p), record, 'number', 130, fade(INK, p, color if q > 0 else PANEL), 'rs')
            y += self.high

@dataclass
class Schedule:
    """Games that open one by one. games are (week, opponent, place, record, win rate). `now` is the open one.
    Its name comes up at `at`, its record and bar at `said`."""
    games: list
    now: int
    at: float
    said: float
    place_at: float = 0                             # when home or away comes up, if later than the name
    color: str = SECOND
    y: float = 440
    def draw(self, c, t, shot):
        y = self.y; low, tall = 150, 420
        for i, (week, name, place, record, rate) in enumerate(self.games):
            h = (tall if i == self.now else low) - 16; away = not place.startswith('Home')
            c.rect(L, y, R, y + h, PANEL, 18)
            if i > self.now: c.text(L + 36, y + h / 2 + 14, week, 'label', 38, QUIET); c.rect(L + 180, y + h / 2 - 5, L + 420, y + h / 2 + 5, LINE, 5)
            elif i < self.now:
                c.text(L + 36, y + h / 2 + 14, week, 'label', 38, MUTED); c.text(L + 180, y + h / 2 + 4, name, 'label', 46, INK)
                c.text(L + 180, y + h / 2 + 44, place, 'plain', 30, MUTED); c.text(R - 36, y + h / 2 + 32, record, 'number', 92, INK, 'rs')
            else:
                c.rect(L, y, L + 14, y + h * out(t, shot.start - .1, .5), self.color)
                c.text(L + 50, y + 66, week, 'label', 40, MUTED); g = out(t, self.at - .05, .4)
                if g > 0:
                    if t >= self.place_at:
                        w = c.measure(place, 'label', 34) + 44; x = R - 36 - w
                        c.rect(x, y + 26, x + w, y + 84, INK if away else LINE, 10); c.text(x + w / 2, y + 67, place, 'label', 34, BG if away else INK, 'ms')
                    c.text(L + 50 + 40 * (1 - g), y + 232, name, 'number', 150, fade(INK, g, PANEL), fit=430)
                g = out(t, self.said - .05, .5)
                c.rect(L + 50, y + 292, R - 36, y + 324, LINE, 6)
                if g > 0:
                    c.text(R - 36, y + 252, record, 'number', 200, fade(INK, g, PANEL), 'rs', fit=390)
                    c.rect(L + 50, y + 292, mix(L + 50, R - 36, g * rate.value / 100), y + 324, self.color, 6)
                    c.text(L + 50, y + 374, 'Win rate', 'plain', 32, MUTED); c.text(R - 36, y + 376, rate.show(g), 'label', 36, INK, 'rs')
            y += h + 16

@dataclass
class Tiles:
    """Circles on a path, one per game. items are (text, text under it, when it fills, colour, or None to stay empty)."""
    items: list
    y: float
    at: float                                       # when the path draws in
    r: float = 84
    pulse: Optional[float] = None                   # from when the circles breathe
    def draw(self, c, t, shot):
        n = len(self.items); xs = [mix(L + self.r + 14, R - self.r - 14, i / (n - 1)) for i in range(n)]; g = out(t, self.at, 1.)
        c.rect(xs[0], self.y - 4, mix(xs[0], xs[-1], g), self.y + 4, LINE)
        for i, (x, (text, under, when, color)) in enumerate(zip(xs, self.items)):
            born = out(t, self.at + i * .12, .35)
            if born <= 0: continue
            if self.pulse is not None and t >= self.pulse:
                b = beat(t + 1.2 - i * .15, self.pulse); c.circle(x, self.y, self.r + 12 * b, ring=blend(color or QUIET, BG, b), width=5)
            c.circle(x, self.y, self.r * born, PANEL, ring=QUIET, width=5); f = out(t, when, .35) if color else 0
            if f > 0: c.circle(x, self.y, self.r * f, color)
            if t >= when: c.text(x, self.y + 25, text, 'number', 76, INK if color else MUTED, 'ms'); c.text(x, self.y + self.r + 48, under, 'label', 32, INK if color else MUTED, 'ms')

@dataclass
class Steps:
    """The plan as panels under each other. rows are (small, big, right, when it lights up, colour, when the right side comes up)."""
    rows: list
    y: float = 430
    high: float = 296
    def draw(self, c, t, shot):
        for i, (small, big, right, when, color, right_at) in enumerate(self.rows):
            y = self.y + i * (self.high + 14); g = out(t, when, .4); lit = g > 0
            c.rect(L, y, R, y + self.high, PANEL, 22)
            if lit: c.rect(L, y, mix(L, R, g), y + self.high, color, 22)
            c.text(L + 44, y + 80, small, 'label', 38, INK if lit else MUTED); c.text(L + 44, y + 212, big, 'number', 150, INK if lit else QUIET, fit=520)
            if t >= right_at: c.wrapped(R - 40, y + 130, right, 'label', 42, fade(INK, out(t, right_at, .3), color if lit else PANEL), 290, 2, 1.25, 'rs')

@dataclass
class Duel:
    """Two teams side by side without a score. marks are (when, left, right): what stands in the panels from then on."""
    a: str
    b: str
    colors: tuple
    marks: tuple = ()
    shown: tuple = (0, 0)                           # when each name comes up
    status: str = ''
    y0: float = 430
    y1: float = 1330
    size: float = 330
    def draw(self, c, t, shot):
        y0 = self.y0
        if self.status: w = c.measure(self.status, 'label', 38) + 56; c.rect(L, y0, L + w, y0 + 70, INK, 10); c.text(L + w / 2, y0 + 49, self.status, 'label', 38, BG, 'ms'); y0 += 100
        now = [m for m in self.marks if t >= m[0]]
        for side, (x, name) in enumerate(((L, self.a), (520, self.b))):
            g = out(t, self.shown[side] - .05, .4); c.rect(x, y0, x + 440, self.y1, PANEL, 22)
            if g <= 0: continue
            c.rect(x, self.y1 - 16, x + 440 * g, self.y1, self.colors[side]); c.text(x + 220, y0 + 86, name, 'label', 50, INK, 'ms', fit=380)
            if now:
                text = now[-1][1 + side]; k = len(now) - 1
                while k and now[k - 1][1 + side] == text: k -= 1           # a side that stays the same doesn't move again
                q = out(t, now[k][0], .3); mid = (y0 + 100 + self.y1) / 2
                if text == 'L': c.rect(x, y0 + 130, x + 440, self.y1 - 16, self.colors[side])
                c.text(x + 220, mid + self.size * .36 + 24 * (1 - q), text, 'number', self.size, INK, 'ms', fit=380)

@dataclass
class Weeks:
    """The last weeks next to each other. rows are (week, what is played or '', when)."""
    rows: list
    y0: float
    y1: float
    color: str = INK
    def draw(self, c, t, shot):
        wide = (R - L + 16) / len(self.rows)
        for i, (week, game, when) in enumerate(self.rows):
            g = out(t, when - .05, .35); x = L + i * wide; x1 = x + wide - 16
            if g <= 0: continue
            top = mix(self.y1, self.y0, g); c.rect(x, top, x1, self.y1, self.color if game else PANEL, 16)
            if g > .9: c.text((x + x1) / 2, self.y0 + 78, week, 'number', 76, BG if game else QUIET, 'ms'); c.text((x + x1) / 2, self.y0 + 134, game, 'label', 34, BG, 'ms', fit=wide - 50)

@dataclass
class WinPath:
    """From today's wins to the most there can be, one win per game: a dashed line, because none of it has happened.
    The steps are counted from the stats. games are the names under the axis."""
    wins: Any
    most: Any
    left: Any
    games: list
    now: Any                                        # today's record and the final one, as text
    end: Any
    at: float
    until: float
    end_at: float
    def draw(self, c, t, shot):
        n = self.left.value; assert self.wins.value + n == self.most.value and len(self.games) == n, 'the path does not add up'
        x = lambda k: mix(150, 850, k / n); y = lambda k: mix(1170, 690, k / n); pos = n * max(0, min(1, (t - self.at) / (self.until - self.at)))
        c.rect(L, 1230, R, 1233, LINE)
        for k, name in enumerate(['Now', *self.games]):
            c.rect(x(k) - 1, y(k), x(k) + 1, 1230, LINE); c.text(x(k), 1290, name, 'label', 38, INK if pos >= k else MUTED, 'ms')
        bits = 48
        for i in range(0, bits, 2):
            a, b = i / bits * n, min((i + 1.1) / bits * n, pos)
            if b > a: c.line([(x(a), y(a)), (x(b), y(b))], ACCENT, 9)
        c.circle(x(0), y(0), 30, ACCENT); c.text(x(0) - 70, y(0) - 96, self.now, 'number', 130, INK)
        for k in range(1, n + 1):
            g = out(t, self.at + (self.until - self.at) * k / n, .3)
            if g > 0: c.circle(x(k), y(k), 40 * g, ACCENT); c.text(x(k), y(k) + 18, 'W', 'number', 54, INK, 'ms')
        g = out(t, self.end_at - .08, .45)
        if g > 0:
            b = beat(t, self.end_at); c.circle(x(n), y(n), 44 + 26 * b, ring=blend(ACCENT, BG, b), width=5)
            c.rect(L, 400, L + 610 * g, 620, INK, 18)
            if g > .8: w = c.text(L + 36, 586, self.end, 'number', 210, BG); c.wrapped(L + 72 + w, 500, 'Best finish', 'label', 44, BG, 130, 2, 1.2)

@dataclass
class TeamBars:
    """One stat for a few teams. rows are (name, stat, colour, chip, when the chip comes up)."""
    rows: list
    at: float
    y: float = 420
    high: float = 306
    def draw(self, c, t, shot):
        most = max(s.value for _, s, *_ in self.rows)
        for i, (name, s, color, chip, when) in enumerate(self.rows):
            y = self.y + i * self.high; g = out(t, self.at + i * .12, .7); c.text(L, y + 60, name, 'label', 50, INK)
            full = L + 740 * s.value / most; c.rect(L, y + 88, mix(L, full, g), y + 218, color, 10, (False, True, True, False))
            c.text(mix(L, full, g) + 26, y + 196, s.show(g), 'number', 130, INK); q = out(t, when - .05, .35)
            if q > 0:
                w = c.measure(chip, 'label', 42) + 60; c.rect(L + 24, y + 112, L + 24 + w * q, y + 194, INK, 12)
                if q > .8: c.text(L + 24 + w / 2, y + 168, chip, 'label', 42, BG, 'ms')

@dataclass
class Ask:
    """The closing question: two big lines, two answers, and the call to comment."""
    text: str
    answers: tuple
    at: float                                       # when the call comes up
    call: str = 'DROP YOUR PREDICTION'
    def draw(self, c, t, shot):
        c.rect(L, 176, L + 120 * out(t, shot.start - .12, .4), 188, ACCENT)
        end = c.wrapped(L, 440, self.text, 'number', 300, INK, R - L, 2, .9)
        for i, (word, color) in enumerate(zip(self.answers, (ACCENT, SECOND))):
            g = out(t, shot.start + .15 + i * .15, .4); x = L + i * 460; y = end + 80
            c.rect(x, y, x + 440, y + 220 * g, color, 22)
            if g > .9: c.text(x + 220, y + 152, word, 'number', 130, INK, 'ms', fit=380)
        g = out(t, self.at - .05, .4); y = end + 340
        if g > 0:
            c.rect(L, y, mix(L, R, g), y + 150, INK, 22)
            if g > .9: c.text(510, y + 106, self.call, 'number', 100, BG, 'ms', fit=820)
            d = 26 * abs(1 - 2 * beat(t, self.at, .7)); c.area([(450, y + 186 + d), (570, y + 186 + d), (510, y + 256 + d)], ACCENT)
