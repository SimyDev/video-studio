"""Components made for this film: the season as a football field, seen from above, on a light theme.
Teams are round markers, wins are blocks, and the four games left are four stretches of field up to the end zone.
Same rules as charts.py: numbers come in as stats or through say(), and every time is a moment in film time."""
from dataclasses import dataclass
from math import cos, pi, radians, sin
from typing import Any, Optional
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, ease, mix, out, sat
L, R = 60, 960
WHITE, GRASS, MOWN = '#FFFFFF', '#DCEBD9', '#E8F2E4'

def fade(color, q, under=BG): return blend(under, color, q)
def pop(t, at, length=.35):
    """0 to 1 with a small overshoot, for things that land."""
    u = sat((t - at) / length); return u * (1 + 1.1 * (1 - u) * u * 1.6)

def ball(c, x, y, r, angle=0.):
    """A football. angle in degrees, 0 is lying down."""
    a = radians(angle); turn = lambda u, v: (x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a))
    edge = [(-1 + i / 12) for i in range(25)]; half = lambda u: .6 * (1 - u * u) ** .8
    for q, color in ((r * 1.14, WHITE), (r, '#8A4B2A')): c.area([turn(u * q, -half(u) * q) for u in edge] + [turn(u * q, half(u) * q) for u in reversed(edge)], color)
    c.line([turn(-.42 * r, 0), turn(.42 * r, 0)], WHITE, max(2, r * .09))
    for k in (-.26, 0, .26): c.line([turn(k * r, -.17 * r), turn(k * r, .17 * r)], WHITE, max(2, r * .08))

def disc(c, x, y, r, name, color, ink=WHITE):
    """A team's marker."""
    if r < 4: return
    c.circle(x, y, r, WHITE); c.circle(x, y, r * .94, color)
    if r > 20: c.text(x, y + r * .27, name, 'number', r * .78, ink, 'ms')

def turf(c, y0, y1, bands):
    """The field between two heights, mown in stripes, with yard lines and hash marks."""
    h = (y1 - y0) / bands
    for i in range(bands): c.rect(L, y0 + i * h, R, y0 + (i + 1) * h, GRASS if i % 2 else MOWN)
    for i in range(bands + 1): c.rect(L, y0 + i * h - 3, R, y0 + i * h + 3, WHITE)
    for k in range(1, bands * 4):
        if k % 4:
            for x in (380, 680): c.rect(x - 16, y0 + k * h / 4 - 2, x + 16, y0 + k * h / 4 + 2, WHITE)

def pill(c, x, y, text, fill=INK, ink=WHITE, size=36, anchor='left'):
    """A short label in a box. x is its left edge, or its middle."""
    w = c.measure(text, 'label', size) + 48; x0 = x if anchor == 'left' else x - w / 2
    c.rect(x0, y, x0 + w, y + size * 1.85, fill, 12); c.text(x0 + w / 2, y + size * 1.28, text, 'label', size, ink, 'ms'); return w

def arrow(c, x, y0, y1, color, width=26):
    """A straight arrow from y0 to y1."""
    s = 1 if y1 > y0 else -1
    if abs(y1 - y0) < 70: return
    c.rect(x - width / 2, min(y0, y1 - s * 50), x + width / 2, max(y0, y1 - s * 50), color); c.area([(x - width * 1.6, y1 - s * 54), (x + width * 1.6, y1 - s * 54), (x, y1)], color)

@dataclass
class Switch:
    """Shows one part after another. parts is (from when, part), and the first is up from the cut."""
    parts: tuple
    def draw(self, c, t, shot): ([p for when, p in self.parts if t >= when] or [self.parts[0][1]])[-1].draw(c, t, shot)

@dataclass
class Queue:
    """The opening: the place as a huge number, the spots that are in, and the team hopping under the line.
    seats: the stat of the last spot that's in. ahead: the team between."""
    place: Any
    label: str
    seats: Any
    ahead: tuple
    team: tuple
    lines: tuple                                    # (when, text)
    awake: float                                    # when it starts to jump higher
    def draw(self, c, t, shot):
        c.text(L, 236, self.label, 'label', 50, MUTED); c.text(L - 4, 640, self.place, 'number', 500, INK)
        c.rect(L, 710, R, 920, GRASS, 22); c.text(L + 36, 768, 'In the playoffs', 'label', 36, MUTED)
        n = self.seats.value; step = 840 / n
        for i in range(n): c.circle(L + 30 + (i + .5) * step, 846, 46, WHITE); c.circle(L + 30 + (i + .5) * step, 846, 41, QUIET)
        c.rect(L, 938, R, 946, INK)
        wild = ease(t, self.awake - .1, self.awake + .3); hop = abs(sin((t - shot.start) * pi * 1.6)) * mix(14, 62, wild)
        disc(c, 640, 1060, 66, *self.ahead); disc(c, 830, 1082 - hop, 92, *self.team); c.rect(770 + hop * .4, 1186, 890 - hop * .4, 1194, LINE, 4)
        c.text(L, 1076, 'Still out', 'label', 46, MUTED)
        for when, text in reversed(self.lines):
            if t >= when: q = out(t, when, .3); c.text(L, 1322 + 24 * (1 - q), text, 'number', 124, fade(INK, q), fit=R - L); break

@dataclass
class Tally:
    """A team's season as blocks: one for every win and loss. Grouped, not in the order they were played."""
    name: str
    record: Any
    wins: Any
    losses: Any
    place: Any
    record_at: float
    place_at: float
    def draw(self, c, t, shot):
        c.rect(L, 176, R, 420, ACCENT, 24); c.text(510, 372, self.name, 'number', 216, WHITE, 'ms', fit=820)
        for row, (n, letter, fill, ink) in enumerate(((self.wins.value, 'W', ACCENT, WHITE), (self.losses.value, 'L', PANEL, MUTED))):
            for i in range(n):
                q = pop(t, shot.start - .4 + (i + row * 3) * .07, .3); x, y = L + 56 + i * 130, 856 + row * 130
                if q > 0: c.rect(x - 56 * q, y - 56 * q, x + 56 * q, y + 56 * q, fill, 16)
                if q > .9: c.text(x, y + 27, letter, 'number', 76, ink, 'ms')
        g = out(t, self.record_at - .08, .4)
        if g > 0: c.text(510, 750 + 40 * (1 - g), self.record, 'number', 380, fade(INK, g), 'ms')
        g = out(t, self.place_at - .05, .4)
        if g > 0:
            c.rect(L, 1100, mix(L, R, g), 1340, INK, 24)
            if g > .85: c.text(510, 1290, self.place, 'number', 190, WHITE, 'ms', fit=820)

@dataclass
class Standings:
    """Places around the playoff line, as cards that make room for the gap between two teams.
    rows are (place, short name, name, record, colour, when it lights up, when the record comes up)."""
    rows: list
    line_at: float
    tag: tuple                                      # (text, when) under the first name
    gap: Any
    gap_at: float
    def draw(self, c, t, shot):
        q = ease(t, self.gap_at - .25, self.gap_at + .1); right = mix(R, 770, q); mids = []; y = 380
        for i, (place, short, name, record, color, lit_at, record_at) in enumerate(self.rows):
            if i == 1:
                g = out(t, self.line_at - .05, .4); c.rect(L, y + 36, mix(L, right, g), y + 44, INK)
                if g > .7: pill(c, (L + right) / 2, y + 12, 'Playoff line', size=32, anchor='middle')
                y += 88
            h = 258; came = out(t, shot.start - .2 + i * .12, .4); x = mix(L + 120, L, came); lit = out(t, lit_at - .05, .35)
            c.rect(x, y, right, y + h, PANEL, 24)
            if lit > 0: c.rect(x, y, mix(x, right, lit), y + h, color, 24)
            ink = WHITE if lit > .5 else INK; pale = WHITE if lit > .5 else MUTED; tagged = i == 0 and t >= self.tag[1]
            c.text(x + 36, y + (68 if tagged else 88), place, 'number', 66 if tagged else 78, pale); c.text(x + 36, y + (168 if tagged else 196), name, 'number', 110, ink, fit=370)
            if tagged: c.text(x + 36, y + 222, self.tag[0], 'label', 36, ink, fit=380)
            if t >= record_at: g = out(t, record_at, .35); c.text(right - 32, y + 190 + 30 * (1 - g), record, 'number', 190, ink, 'rs', fit=290)
            mids.append(y + h / 2); y += h + 16
        g = out(t, self.gap_at, .5)
        if q > .9:
            arrow(c, 866, mids[2], mix(mids[2], mids[0], g), SECOND if False else INK, 18)
            if g > .8: c.rect(786, 740, 960, 960, BG); c.text(873, 874, self.gap, 'number', 170, INK, 'ms'); c.text(873, 934, 'game back', 'label', 34, INK, 'ms', fit=170)

@dataclass
class Split:
    """A score as two blocks of colour: each side's height is its share of the points. Before that it's all the winner's, with its record."""
    a: tuple                                        # (name, colour, points)
    b: tuple
    record: Any
    same: str
    record_at: float
    open_at: float
    score_at: float
    status: str
    def draw(self, c, t, shot):
        (na, ca, pa), (nb, cb, pb) = self.a, self.b; y0, y1 = 176, 1350; q = ease(t, self.open_at, self.open_at + .5)
        share = pa.value / (pa.value + pb.value); cut = mix(y1, y0 + (y1 - y0) * share, q)
        c.rect(L, y0, R, y1, cb, 28); c.rect(L, y0, R, cut, ca, 28, None if q == 0 else (True, True, False, False))
        c.text(L + 48, y0 + 180, na, 'number', 190, WHITE)
        if q < .3:
            g = out(t, self.record_at - .08, .4)
            if g > 0: c.text(510, 930 + 50 * (1 - g), self.record, 'number', 520, fade(WHITE, g, ca), 'ms', fit=820); c.text(510, 1120, self.same, 'label', 52, fade(WHITE, g, ca), 'ms', fit=780)
        if q > .95:
            w = c.measure(self.status, 'label', 38) + 48; pill(c, R - 40 - w, y0 + 76, self.status, WHITE, INK, 38)
            c.text(L + 48, cut + 140, nb, 'number', 130, WHITE); g = out(t, self.score_at - .05, .35)
            if g > 0:
                c.text(510, 880 + 60 * (1 - g), pa.show(), 'number', 600, fade(WHITE, g, ca), 'ms'); c.text(R - 56, y1 - 60 + 40 * (1 - g), pb.show(), 'number', 330, fade(WHITE, g, cb), 'rs')
        if q >= 1: c.rect(L, cut - 4, mix(L, R, out(t, self.open_at + .4, .5)), cut + 4, WHITE)

@dataclass
class Stacks:
    """Wins as stacks of blocks. cols are (name, stat, colour, what stands under it, tile on top, its colours, when it lands)."""
    cols: list
    at: float
    base: float = 1180
    block: float = 84
    wide: float = 290
    def draw(self, c, t, shot):
        n = len(self.cols); step = (R - L) / n; c.rect(L, self.base + 4, R, self.base + 12, INK)
        for k, (name, s, color, under, tile, look, when) in enumerate(self.cols):
            x = L + (k + .5) * step; w = min(self.wide, step - 24) / 2
            for i in range(s.value):
                q = out(t, self.at + i * .06 + k * .05, .3)
                if q > 0: y = self.base - i * self.block - 260 * (1 - q) * (1 - q); c.rect(x - w, y - self.block + 8, x + w, y, blend(BG, color, q), 12)
            c.text(x, self.base + 66, name, 'label', 42, INK, 'ms', fit=step - 20); c.text(x, self.base + 164, under, 'number', 104, INK, 'ms')
            q = ease(t, when - .22, when)
            if q > 0:
                y = self.base - s.value * self.block - 120 * (1 - q); bump = 8 * sin((t - when) * 5) * (t > when + .3)
                y -= abs(bump); fill, ink = look; c.rect(x - w - 8, y - 104, x + w + 8, y - 2, fill, 16)
                c.text(x, y - 32, tile, 'number', 72, ink, 'ms', fit=2 * w - 16)

@dataclass
class FirstStep:
    """The whole field: the ball at the bottom, the end zone at the top, and the stretches between that light up."""
    bands: Any
    words: tuple                                    # (when, text), large on the field
    lit_at: float
    def draw(self, c, t, shot):
        n = self.bands.value; y0, y1 = 570, 1350; h = (y1 - y0) / n; turf(c, y0, y1, n); g = out(t, shot.start - .2, .6)
        c.rect(L, 390, R, y0, INK, 20, (True, True, False, False)); c.text(510, 534, 'PLAYOFFS', 'number', 150, WHITE, 'ms')
        for i in range(n):
            q = out(t, self.lit_at + i * .12, .35)
            if q > 0: c.rect(L, y1 - (i + 1) * h + 6, mix(L, R, q), y1 - i * h - 6, ACCENT if i % 2 == 0 else blend(ACCENT, WHITE, .12))
        lit = t >= self.lit_at + .25; climb = ease(t, shot.start, self.words[0][0]); dots = int(26 * climb)
        if not lit:
            for k in range(dots): c.circle(510, mix(1270, 620, k / 25), 9, WHITE if k % 2 else ACCENT)
        for when, text in reversed(self.words):
            if t >= when - .08:
                q = out(t, when - .08, .3)
                c.rect(L + 60, 790, R - 60, 1130, WHITE, 28)
                c.text(510, 1078 + 40 * (1 - q), text, 'number', 330, INK, 'ms', fit=700); break
        ball(c, 510, 1275 - 10 * abs(sin(t * 5)), 62, -90 + 12 * sin(t * 5))

@dataclass
class Drive:
    """The games as stretches of field that the camera moves up along. games are
    (week, short name, name, where, record, win rate, when the camera gets there, when the record is said, a note, when).
    The blue wall in each is as wide as the opponent's win rate."""
    games: list
    top: float = 390
    bottom: float = 1350
    high: float = 430
    def draw(self, c, t, shot):
        cam = sum(ease(t, g[6] - .35, g[6] + .15) for g in self.games[1:]); mid = (self.top + self.bottom) / 2
        seen = lambda y, size=60: sat(min((y - size - self.top) / 40, (self.bottom - y - 12) / 40))
        def slab(x0, a, x1, b, color): c.rect(x0, max(a, self.top), x1, min(b, self.bottom), color)
        for i in range(-1, len(self.games) + 1):
            y = mid - self.high / 2 - (i - cam) * self.high
            if y > self.bottom or y + self.high < self.top: continue
            if i == len(self.games):
                slab(L, y, R, y + self.high, INK); v = seen(y + self.high - 70, 130)
                if v > 0: c.text(510, y + self.high - 70, 'PLAYOFFS', 'number', 190, fade(WHITE, v, INK), 'ms')
                continue
            ground = GRASS if i % 2 else MOWN; slab(L, y, R, y + self.high, ground)
            for k in (1, 2, 3):
                for x in (380, 680): slab(x - 16, y + k * self.high / 4 - 2, x + 16, y + k * self.high / 4 + 2, WHITE)
            slab(L, y + self.high - 3, R, y + self.high + 3, WHITE)
            if i < 0: continue
            week, short, name, where, record, rate, when, said, note, note_at = self.games[i]
            g = out(t, said - .05, .6); wall = mix(R, R - (R - L) * rate.value / 100, g); tint = blend(ground, SECOND, .30)
            if g > 0: slab(wall, y + 8, R, y + self.high - 8, tint)      # no edge line: the names run across it
            here = out(t, when - .05, .35); v = seen(y + 66, 40)
            if v > 0: c.text(L + 32, y + 66, week, 'label', 40, fade(MUTED, v, ground))
            if here <= 0: continue
            if v > 0: c.text(L + 222, y + 66, where, 'label', 40, fade(INK, v, ground))
            if t >= note_at and v > .9: pill(c, 690, y + 18, note, ACCENT, WHITE, 34)
            if seen(y + 210, 100) >= 1 and seen(y + 250) >= 1: disc(c, L + 120, y + 196, 88 * pop(t, when - .05, .3), short, SECOND)
            v = seen(y + 385, 100)
            if v > 0: c.text(L + 32, y + 385, name, 'number', 112, fade(INK, v * here, ground), fit=430)
            v = seen(y + 285, 190)
            if g > 0 and v > 0: c.text(R - 34, y + 285 + 40 * (1 - g), record, 'number', 260, fade(INK, v, tint), 'rs', fit=520)
            v = seen(y + 380, 40)
            if g > .6 and v > 0: c.text(R - 34, y + 380, rate_text(rate), 'label', 38, fade(INK, v, tint), 'rs')
        spin = cam * 360; c_y = mid + self.high / 2
        ball(c, 560, c_y - 34 * abs(sin(t * 4)), 50, spin - 90 + 8 * sin(t * 4))

def rate_text(rate):
    from stats import say
    return say('Won {}', rate)

@dataclass
class Houses:
    """Home and road games as houses. items are (opponent, home or not, when)."""
    count: Any
    label: str
    items: list
    at: float
    label_at: float
    def draw(self, c, t, shot):
        g = out(t, self.at - .1, .4)
        if g > 0: c.text(L, 690 + 40 * (1 - g), self.count, 'number', 400, fade(INK, g), fit=R - L)
        c.rect(L, 1262, R, 1270, INK); n = len(self.items); step = (R - L) / n
        for i, (name, home, when) in enumerate(self.items):
            x = L + (i + .5) * step; came = pop(t, shot.start - .2 + i * .08, .35); q = out(t, when, .35) if home else 0
            jump = 22 * abs(sin((t - self.label_at - i * .12) * pi * 1.7)) if home and t > self.label_at + i * .12 else 0
            w, h = 98, 250 * came; y = 1262 - jump; color = blend(PANEL, ACCENT, q)
            if h < 5: continue
            c.rect(x - w + 10, y - h, x + w - 10, y, color); c.area([(x - w - 10, y - h + 4), (x + w + 10, y - h + 4), (x, y - h - 130 * came)], blend(QUIET, INK, q))
            if came < 1: continue
            c.rect(x - 32, y - 96, x + 32, y, WHITE if q > .5 else LINE); c.text(x, y - 142, name, 'number', 84, WHITE if q > .5 else MUTED, 'ms')
            if t >= when: c.text(x, 1326, 'Home' if home else 'Road', 'label', 40, INK if home else MUTED, 'ms')
        g = out(t, self.label_at - .05, .35)
        if g > 0: c.text(L, 790, self.label, 'label', 60, fade(INK, g), fit=R - L)

@dataclass
class Elevator:
    """What has to happen: two teams sink under the line and one rises over it. teams are (short name, colour, up, text under it, from y, to y)."""
    teams: list
    line_at: float
    at: float
    def draw(self, c, t, shot):
        line = 800; c.rect(L, 390, R, line, GRASS, 24, (True, True, False, False)); c.rect(L, line, R, 1350, PANEL, 24, (False, False, True, True))
        flash = out(t, self.line_at - .05, .3); pulse = abs(sin((t - self.line_at) * 6)) * 5 if t > self.line_at else 0
        c.text(L + 36, 452, 'In the playoffs', 'label', 38, MUTED); c.text(L + 36, 1318, 'Out', 'label', 38, MUTED)
        c.rect(L, line - 4 - pulse, R, line + 4 + pulse, blend(INK, ACCENT, flash))
        q = ease(t, self.at - .3, self.at + .12)
        for i, (name, color, up, text, a, b) in enumerate(self.teams):
            x = L + 150 + i * 300; y = mix(a, b, q) + 7 * sin(t * 3.4 + i * 1.7); r = 112; s = -1 if up else 1
            if q > .05:
                for k in range(3):
                    d = (t * 1.5 + k / 3) % 1; yy = y - s * (r + 24 + 34 * k); c.area([(x - 34, yy - s * 13), (x + 34, yy - s * 13), (x, yy + s * 13)], blend(color, GRASS if yy < line else PANEL, .25 + .6 * abs(2 * d - 1)))
            disc(c, x, y, r, name, color)
            if q > .9: pill(c, x, y - r - 86 if up else y + r + 18, text, WHITE, INK, 36, 'middle')

@dataclass
class Clash:
    """Two teams that run into each other, the number of games, and the weeks they're in. weeks are (name, whether they play, when)."""
    a: tuple                                        # (short name, colour, when)
    b: tuple
    hit: float
    count: Any
    count_at: float
    label: str
    weeks: list
    def draw(self, c, t, shot):
        turf(c, 390, 780, 2); y = 585; g = out(t, self.hit, .5)
        if 0 < g < 1:                               # behind the teams, so it never crosses a name
            for k in range(8): a = k * pi / 4 + .2; c.line([(510 + cos(a) * 50 * (1 + 2 * g), y + sin(a) * 50 * (1 + 2 * g)), (510 + cos(a) * 190 * g, y + sin(a) * 190 * g)], blend(INK, GRASS, g), 10)
        for side, (name, color, when) in ((-1, self.a), (1, self.b)):
            run = out(t, when - .1, .5); close = ease(t, self.hit - .35, self.hit); back = out(t, self.hit, .5); x = 510 + side * (mix(322, 122, close) + 70 * back * (1 + .25 * sin((t - self.hit) * 4.5)))
            if run < 1: disc(c, x, y + 10 * sin(t * 5 + side), 100, '?', QUIET)
            if run > 0: disc(c, x, y, 122 * run, name, color)
        g = out(t, self.count_at - .08, .35)
        if g > 0: c.text(L, 1050 + 40 * (1 - g), self.count, 'number', 270, fade(INK, g), fit=610); c.wrapped(R, 930, self.label, 'label', 46, fade(INK, g), 240, 2, 1.2, 'rs')
        for i, (week, play, when) in enumerate(self.weeks):
            g = pop(t, when - .05, .3); x = L + 150 + i * 300; h = 115 * g; c.rect(x - 140, 1110, x + 140, 1340, PANEL, 22)
            if g <= 0: c.text(x, 1182, week, 'number', 72, QUIET, 'ms'); continue
            c.rect(x - 140, 1225 - h, x + 140, 1225 + h, INK if play else PANEL, 22)
            if g < 1: continue
            c.text(x, 1182, week, 'number', 72, WHITE if play else QUIET, 'ms')
            if play: disc(c, x - 52, 1264, 50, self.a[0], self.a[1]); disc(c, x + 52, 1264, 50, self.b[0], self.b[1])
            else: c.rect(x - 28, 1260, x + 28, 1268, QUIET, 4)

@dataclass
class Swing:
    """Two teams without a score. The line between them swings: one always gives way. marks are (when, share of the top side)."""
    a: tuple
    b: tuple
    marks: tuple
    status: str
    def draw(self, c, t, shot):
        y0, y1 = 390, 1350; share = .5
        for when, to in self.marks: share = mix(share, to, ease(t, when - .08, when + .2))
        cut = mix(y0, y1, share) + 6 * sin(t * 9); c.rect(L, y0, R, y1, self.b[1], 28); c.rect(L, y0, R, cut, self.a[1], 28, (True, True, False, False))
        for (name, _), top, low in ((self.a, y0, cut), (self.b, cut, y1)):
            size = min(230, (low - top) * .5); c.text(510, (top + low) / 2 + size * .36, name, 'number', size, WHITE, 'ms', fit=780)
        c.rect(L, cut - 5, R, cut + 5, WHITE); w = c.measure(self.status, 'label', 38) + 48; pill(c, R - 36 - w, cut - 35, self.status, WHITE, INK, 38)

@dataclass
class Route:
    """Today to the most there can be, as a play drawn on the field: a dashed run around every opponent, one win each.
    The steps are counted from the stats. Dashed, because none of it has been played."""
    wins: Any
    most: Any
    left: Any
    games: list
    now: Any
    end: Any
    at: float
    until: float
    end_at: float
    def draw(self, c, t, shot):
        n = self.left.value; assert self.wins.value + n == self.most.value and len(self.games) == n, 'the run does not add up'
        y0, y1 = 640, 1350; h = (y1 - y0) / n; turf(c, y0, y1, n); c.rect(L, 390, R, y0, INK, 24, (True, True, False, False))
        u = sat((t - self.at) / (self.until - self.at)); u = u * u * (3 - 2 * u); y = lambda p: mix(1345, 625, p) - 45 * max(0, 1 - 8 * p); side = lambda p: 510 + 215 * sin(p * pi * n) * min(1, 5 * (1 - p))
        bits = 60
        for k in range(0, bits, 2):
            a, b = k / bits, min((k + 1.2) / bits, u)
            if b > a: c.line([(side(a), y(a)), (side((a + b) / 2), y((a + b) / 2)), (side(b), y(b))], ACCENT, 12)
        for i, name in enumerate(self.games):
            p = (i + .5) / n; s = 1 if i % 2 == 0 else -1; done = out(t, self.at + (self.until - self.at) * mix(.12, .88, p), .3); Y = mix(1262, 730, i / (n - 1))
            disc(c, 510 - s * 10, Y, 62, name, blend(SECOND, QUIET, done))
            if done > 0: c.rect(510 + s * 330 - 72 * done, Y - 44 * done, 510 + s * 330 + 72 * done, Y + 44 * done, ACCENT, 14)
            if done > .9: c.text(510 + s * 330, Y + 23, 'WIN', 'number', 66, WHITE, 'ms')
        c.text(L + 30, 1324, self.now, 'number', 110, INK)
        g = out(t, self.end_at - .08, .35)
        if g > 0: c.text(L + 40, 602 + 40 * (1 - g), self.end, 'number', 250, fade(WHITE, g, INK)); c.wrapped(R - 40, 500, 'If they win all of them', 'label', 44, fade(WHITE, g, INK), 270, 2, 1.25, 'rs')
        else: c.text(510, 570, 'END ZONE', 'number', 150, blend(INK, WHITE, .25), 'ms')
        if u < 1: ball(c, side(u), y(u), 46, -90 + 50 * cos(u * pi * n))
        else: ball(c, 510, 600 - 12 * abs(sin((t - self.until) * 6)), 40, -90)

@dataclass
class Dominoes:
    """The games left as dominoes: one goes, they all go."""
    count: Any
    names: list
    up_at: float
    fall_at: float
    note: str
    def draw(self, c, t, shot):
        g = out(t, self.up_at - .5, .4); c.text(L, 660 + 40 * (1 - g), self.count, 'number', 360, fade(INK, g), fit=R - L)
        base, wide, tall, step = 1240, 84, 340, 150; c.rect(L, base, R, base + 8, INK); n = len(self.names)
        for i in reversed(range(n)):
            x = L + 24 + i * step; born = pop(t, shot.start - .15 + i * .08, .3); last = i == n - 1
            u = sat((t - self.fall_at - i * .17) / .42); angle = (90 if last else 57) * u * u; wob = 3 * sin((t - self.up_at) * 9 - i) * (1 - sat((t - self.fall_at) / .1)) if t > self.up_at else 0
            a = radians(angle + max(0, wob)); px, py = x + wide, base; spin = lambda dx, dy: (px + dx * cos(a) - dy * sin(a), py + dx * sin(a) + dy * cos(a))
            c.area([spin(-wide, 0), spin(0, 0), spin(0, -tall * born), spin(-wide, -tall * born)], blend(ACCENT, WHITE, .0 if i % 2 == 0 else .18))
            for k in (.28, .72) if born > .5 else (): c.circle(*spin(-wide / 2, -tall * born * k), 13, WHITE)
            c.text(x + wide / 2, 1316, self.names[i], 'number', 68, INK, 'ms')
        q = out(t, self.fall_at + .45, .35)
        if q > 0: c.wrapped(R, 830 + 20 * (1 - q), self.note, 'label', 48, fade(INK, q), 330, 2, 1.2, 'rs')

@dataclass
class Baubles:
    """Two teams as Christmas ornaments in the snow. sides are (name, record, colour, when)."""
    sides: list
    status: str
    note: str
    note_at: float
    def draw(self, c, t, shot):
        for k in range(46):
            x = L + (k * 197 + 40 * sin(t * .9 + k)) % (R - L); y = 400 + (k * 131 + t * (90 + k % 5 * 26)) % 740; c.circle(x, y, 5 + k % 4 * 2, '#C3D2E6')
        for i, (name, record, color, when) in enumerate(self.sides):
            q = out(t, when - .2, .5); x = 285 + i * 450 + 16 * sin(t * 2.3 + i * 2); y = mix(120, 770, q); r = 205
            if q <= 0: continue
            c.line([(285 + i * 450, 330 if q > .6 else y - r - 60), (x, y - r - 30)], QUIET, 5) if y - r - 30 > 330 else None
            if y - r < 330: continue
            c.rect(x - 34, y - r - 34, x + 34, y - r + 14, '#C99A2E', 8); c.circle(x, y, r, color); c.circle(x - 98, y - 138, 20, blend(color, WHITE, .45))
            c.text(x, y - 62, name, 'label', 46, WHITE, 'ms'); c.text(x, y + 96, record, 'number', 190, WHITE, 'ms', fit=330)
        pill(c, 510, 1050, self.status, INK, WHITE, 40, 'middle'); g = out(t, self.note_at - .05, .35)
        if g > 0: c.text(510, 1290 + 30 * (1 - g), self.note, 'number', 128, fade(INK, g), 'ms', fit=R - L)

@dataclass
class Kick:
    """The closing question: a kick on its way to the posts that never lands."""
    text: str
    call: str
    at: float
    def draw(self, c, t, shot):
        c.text(510, 400, self.text, 'number', 270, INK, 'ms', fit=R - L); gold = '#E3A81B'
        c.rect(L, 1130, R, 1350, GRASS, 24)
        c.rect(497, 1000, 523, 1150, gold); c.rect(270, 984, 750, 1010, gold, 12); c.rect(270, 520, 294, 1000, gold, 12); c.rect(726, 520, 750, 1000, gold, 12)
        u = out(t, shot.start - .15, 1.3); x = mix(130, 510, u); y = mix(1120, 700, u) - 170 * sin(u * pi) + 12 * sin(t * 3.1); ball(c, x + 46 * sin((t - shot.start) * 2.2) * u, y, mix(110, 84, u), t * 300)
        g = out(t, self.at - .06, .35)
        if g > 0:
            c.rect(L + 30, 1172, mix(L + 30, R - 30, g), 1316, INK, 22)
            if g > .9: c.text(510, 1274, self.call, 'number', 102, WHITE, 'ms', fit=780)
