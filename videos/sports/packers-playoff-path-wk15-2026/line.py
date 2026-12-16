"""Components made for this film (v3). One picture runs through it: the playoff line, a dashed line that keeps moving,
with teams above it (in) or below it (out). The four games left come back as the same four tiles in several shots.
Drawn with Canvas from draw.py. Numbers only come in as stats, through stat(...) and say(...) in film.py."""
from dataclasses import dataclass
from math import cos, pi, sin
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, ease, mix, out, sat

SEA = '#4DB86A'          # Seattle's team colour, for the shots where it stands next to the Rams
NEVER = 1e9


# --- small pieces ---

def dashes(c, x0, x1, y, t, color=ACCENT, width=8, speed=60, grow=1.):
    """A dashed line that runs to the right all the time."""
    end = mix(x0, x1, sat(grow)); step = 56; x = x0 - step + (t * speed) % step
    while x < end:
        a, b = max(x, x0), min(x + 34, end)
        if b > a: c.rect(a, y - width / 2, b, y + width / 2, color, width / 2)
        x += step

def cutline(c, x0, x1, y, t, grow=1., label='PLAYOFF LINE', color=ACCENT):
    dashes(c, x0, x1, y, t, color, 8, 60, grow)
    if label and grow >= .99: c.text(x1, y - 24, label, 'label', 28, color, 'rs')

def pill(c, x, y, s, size=40, fill=INK, ink=BG, font='label', pad=26, align='l'):
    """A rounded tag. y is its top. Returns its left and right edge."""
    h = size * 1.75; w = c.measure(s, font, size) + 2 * pad
    x0 = x if align == 'l' else x - w / 2 if align == 'm' else x - w
    c.rect(x0, y, x0 + w, y + h, fill, h / 2); c.text(x0 + w / 2, y + h / 2 + size * .36, s, font, size, ink, 'ms')
    return x0, x0 + w

def chevron(c, x, y, color, size=34, up=True, width=10):
    h = size * .55 * (1 if up else -1)
    c.line([(x - size, y + h), (x, y - h), (x + size, y + h)], color, width)

def dashed(c, pts, color, width, t, speed=40, on=30, off=18):
    """A dashed path through points, its dashes moving along it."""
    period = on + off; phase = (t * speed) % period; s0 = 0.
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        length = ((bx - ax) ** 2 + (by - ay) ** 2) ** .5
        if length < 1e-6: continue
        d = ((s0 - phase) // period) * period + phase
        while d < s0 + length:
            a, b = max(d, s0), min(d + on, s0 + length)
            if b > a:
                p, q = (a - s0) / length, (b - s0) / length
                c.line([(mix(ax, bx, p), mix(ay, by, p)), (mix(ax, bx, q), mix(ay, by, q))], color, width)
            d += period
        s0 += length

def beat(t, period=1.2): return (t % period) / period


# --- the shots ---

@dataclass
class Hook:
    """The Packers' place far under the playoff line, with arrows climbing towards it."""
    place: object
    label: str
    back: object
    stamp: str
    back_at: float
    stamp_at: float
    def draw(self, c, t, shot):
        y = 560; cutline(c, 60, 960, y, t, out(t, shot.start - .4, .5))
        c.text(60, y - 30, 'IN', 'number', 64, QUIET); c.text(60, y + 84, 'OUT', 'number', 64, QUIET)
        c.text(60, 1010, self.place, 'number', 400, INK)
        c.text(60, 1080, self.label, 'label', 46, MUTED)
        for i in range(3):
            q = ((t - shot.start) * .8 + i / 3) % 1
            chevron(c, 800, mix(900, 650, q), blend(BG, ACCENT, sin(pi * q)), 50, True, 13)
        if t >= self.back_at:
            g = out(t, self.back_at, .4); c.text(60, 1175 + 20 * (1 - g), self.back, 'label', 54, blend(BG, INK, g))
        if t >= self.stamp_at:
            g = out(t, self.stamp_at, .3); pill(c, 60 - 30 * (1 - g), 1225, self.stamp, 50, blend(BG, ACCENT, g), BG, 'number', 34)


@dataclass
class Record:
    """A team card: a ring of one dot per game played, the wins lit, and the record under it."""
    initials: str
    name: str
    record: object
    wins: object
    losses: object
    place: object
    record_at: float
    place_at: float
    def draw(self, c, t, shot):
        cx, cy, r = 540, 600, 220; n = int(self.wins.value + self.losses.value); spin = (t - shot.start) * 9
        for k, (text, color) in enumerate((('WINS', ACCENT), ('LOSSES', QUIET))):
            x = 360 + k * 220; c.circle(x, 288, 14, color); c.text(x + 28, 300, text, 'label', 32, MUTED)
        for i in range(n):
            a = (-90 + spin + i * 360 / n) * pi / 180; g = out(t, shot.start + .05 + i * .07, .3)
            if g > 0: c.circle(cx + r * cos(a), cy + r * sin(a), 26 * g, ACCENT if i < self.wins.value else QUIET)
        c.circle(cx, cy, 150, PANEL); c.text(cx, cy + 62, self.initials, 'number', 180, INK, 'ms')
        c.text(540, 1000, self.name, 'number', 130, INK, 'ms')
        if t >= self.record_at:
            g = out(t, self.record_at, .35); c.text(540, 1190 + 30 * (1 - g), self.record, 'number', 190, blend(BG, INK, g), 'ms')
        if t >= self.place_at:
            g = out(t, self.place_at, .35); pill(c, 540, 1235 + 20 * (1 - g), self.place, 46, blend(BG, ACCENT, g), BG, 'number', 34, 'm')


@dataclass
class Ladder:
    """NFC places 7 to 9, with the playoff line under the last spot. rows: (place, abbr, name, record, colour, lit at)."""
    rows: list
    line_at: float
    tag: tuple                                  # (text, when) under the first team
    gap: object
    gap_at: float
    def draw(self, c, t, shot):
        ys = [450, 730, 930]; h = 170; line_y = 675
        cutline(c, 60, 960, line_y, t, out(t, self.line_at, .5), 'LAST PLAYOFF SPOT')
        for i, (place, abbr, name, rec, color, lit) in enumerate(self.rows):
            g = out(t, shot.start + .05 + i * .12, .45)
            if g <= 0: continue
            y = ys[i]; dx = 80 * (1 - g); on = t >= lit; q = out(t, lit, .35) if on else 0
            c.rect(60 + dx, y, 960, y + h, blend(BG, PANEL, g), 18)
            c.text(90 + dx, y + 120, place, 'number', 100, INK if on else QUIET)
            c.circle(300 + dx, y + 85, 58, blend(PANEL, color, .2 + .8 * q)); c.text(300 + dx, y + 106, abbr, 'number', 58, INK if on else MUTED, 'ms')
            c.text(390 + dx, y + 92, name, 'label', 44, INK if on else MUTED, fit=330)
            c.text(930, y + 120, rec, 'number', 100, INK if on else QUIET, 'rs')
        text, when = self.tag
        if t >= when: g = out(t, when, .3); pill(c, 390, ys[0] + 110 + 10 * (1 - g), text, 26, blend(PANEL, SEA, g), BG, 'label', 20)
        if t >= self.gap_at:
            g = out(t, self.gap_at, .35); y = 1160 + 20 * (1 - g)
            x0, x1 = pill(c, 60, y, self.gap, 48, blend(BG, INK, g), BG, 'number', 34)
            for i in range(2):
                q = (beat(t - shot.start, 1) + i / 2) % 1; chevron(c, x1 + 60, y + 60 - 40 * q, blend(BG, SEA, sin(pi * q)), 28, True, 9)


@dataclass
class Rematch:
    """The same record on top, then the November game on a scoreboard. a and b: (name, colour, record, score)."""
    a: tuple
    b: tuple
    same_at: float
    open_at: float
    score_at: float
    status: str
    def draw(self, c, t, shot):
        if t >= self.same_at: c.text(60, 430, 'Same record', 'label', 34, MUTED)
        for k, (name, color, rec, _) in enumerate((self.a, self.b)):
            when = shot.start if k == 0 else self.same_at
            if t < when: continue
            g = out(t, when, .4); x = 60 + k * 470; y = 460 + 20 * (1 - g)
            c.rect(x, y, x + 430, y + 150, blend(BG, PANEL, g), 18); c.rect(x, y + 136, x + 430 * g, y + 150, color)
            c.text(x + 30, y + 60, name, 'label', 38, INK); c.text(x + 400, y + 112, rec, 'number', 100, INK, 'rs')
        if t < self.open_at: return
        g = out(t, self.open_at, .5); y0 = 700 + 60 * (1 - g); y1 = y0 + 600
        c.rect(60, y0, 960, y1, blend(BG, PANEL, g), 24)
        for i in range(17):                       # bulbs along the top and bottom of the scoreboard
            x = 100 + i * 51.2; on = .35 + .65 * (.5 + .5 * sin((t - shot.start) * 7 - i * .8))
            for y in (y0 + 26, y1 - 26): c.circle(x, y, 7, blend(PANEL, INK, on * g))
        pill(c, 540, y0 + 60, self.status, 30, blend(PANEL, INK, g), BG, 'label', 26, 'm')
        p, q = out(t, self.score_at, .8), self.a[3].value >= self.b[3].value
        for k, (name, color, _, score) in enumerate((self.a, self.b)):
            x = 300 + k * 480; won = (k == 0) == q
            if t >= self.score_at: c.text(x, y0 + 420, score.show(p), 'number', 270, INK if won else MUTED, 'ms')
            c.rect(x - 120, y0 + 450, x + 120, y0 + 462, color); c.text(x, y0 + 520, name, 'label', 40, INK, 'ms')


@dataclass
class Breaker:
    """The tiebreaker: two level teams, then one rises over the line. a and b: (name, colour)."""
    a: tuple
    b: tuple
    win: object
    at: float
    def draw(self, c, t, shot):
        line_y = 1135; g = ease(t, self.at, self.at + .6)
        cutline(c, 60, 960, line_y, t, 1, 'ON TOP', INK)
        c.text(60, 985, 'Head to head', 'label', 34, MUTED)
        for k, (name, color) in enumerate((self.a, self.b)):
            x = 300 + k * 420; y = mix(1093, 1012 if k == 0 else 1180, g)
            pill(c, x, y, name, 44, color, BG, 'number', 40, 'm')
        if t >= self.at + .3:
            q = out(t, self.at + .3, .3); c.text(420 + 20 * (1 - q), 1064, self.win, 'label', 34, blend(BG, INK, q))


@dataclass
class Roadmap:
    """The two steps. steps: (tag, text, lit at, done at)."""
    steps: list
    y: float = 430
    def draw(self, c, t, shot):
        for i, (tag, text, lit, done) in enumerate(self.steps):
            y = self.y + i * 205; on = t >= lit; q = out(t, lit, .4) if on else 0
            c.rect(60, y, 960, y + 180, blend(BG, PANEL, .45 + .55 * q), 20); c.rect(60, y, 74, y + 180, blend(PANEL, ACCENT, q), 6, (True, False, False, True))
            c.text(110, y + 60, tag, 'label', 34, blend(QUIET, ACCENT, q))
            c.text(110, y + 150, text, 'number', 100, blend(QUIET, INK, q))
            if t >= done:
                d = out(t, done, .3); c.line([(820, y + 92), (850, y + 92 + 30 * d), (850 + 50 * d, y + 92 + 30 * d - 66 * d)], ACCENT, 13)
            elif on:
                b = beat(t - lit); c.circle(880, y + 90, 16 + 30 * b, ring=blend(ACCENT, BG, b), width=5); c.circle(880, y + 90, 14, ACCENT)


@dataclass
class Tiles:
    """The four games left as four tiles. tiles: (abbr, under, colour, lit at)."""
    tiles: list
    y: float = 900
    big: object = ''
    big_at: float = NEVER
    note: str = ''
    note_at: float = NEVER
    tight: float = NEVER                        # when the tiles start to pulse, for "no room for error"
    def draw(self, c, t, shot):
        n = len(self.tiles); size = 200; gap = (900 - n * size) / (n - 1)
        for i, (abbr, under, color, lit) in enumerate(self.tiles):
            g = out(t, shot.start - .1 + i * .08, .35)
            if g <= 0: continue
            x = 60 + i * (size + gap); y = self.y + 6 * sin((t - shot.start) * 2.4 + i * 1.3) + 30 * (1 - g)
            on = t >= lit; q = out(t, lit, .3) if on else 0
            if t >= self.tight:
                b = beat(t - self.tight + i * .15, .9); c.rect(x - 8 - 10 * b, y - 8 - 10 * b, x + size + 8 + 10 * b, y + size + 8 + 10 * b, blend(BG, ACCENT, .6 * (1 - b)), 26)
                c.rect(x - 6, y - 6, x + size + 6, y + size + 6, BG, 24)
            c.rect(x, y, x + size, y + size, blend(PANEL, color, .9 * q), 22)
            c.text(x + size / 2, y + 118, abbr, 'number', 92, BG if q > .5 else MUTED, 'ms')
            if under: c.text(x + size / 2, y + 168, under, 'label', 26, BG if q > .5 else QUIET, 'ms')
        if t >= self.big_at:
            g = out(t, self.big_at, .35); c.text(60, self.y + 380 + 20 * (1 - g), self.big, 'number', 150, blend(BG, INK, g))
        if t >= self.note_at:
            g = out(t, self.note_at, .35); c.text(60, self.y + 450 + 15 * (1 - g), self.note, 'label', 46, blend(BG, ACCENT, g))


@dataclass
class Gauntlet:
    """The four games, one row each. The row that is being talked about opens up.
    rows: (abbr, name, where, record, win rate, at, record at, extra, extra at)."""
    rows: list
    box: tuple = (60, 430, 960, 1340)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; n = len(self.rows); ats = [r[5] for r in self.rows]; gap = 16
        weights = [1 + ease(t, a - .2, a + .25) - (ease(t, ats[i + 1] - .2, ats[i + 1] + .25) if i + 1 < n else 0) for i, a in enumerate(ats)]
        room = y1 - y0 - gap * (n - 1); y = y0
        for i, (abbr, name, where, rec, rate, at, rec_at, extra, extra_at) in enumerate(self.rows):
            h = room * weights[i] / sum(weights); big = weights[i] - 1; on = t >= at - .2
            c.rect(x0, y, x1, y + h, PANEL if on else blend(BG, PANEL, .5), 18)
            if not on:
                c.text(x0 + 40, y + h / 2 + 28, abbr, 'number', 80, QUIET); y += h + gap; continue
            c.rect(x0, y, x0 + 14, y + h, SECOND, 6, (True, False, False, True))
            s = mix(84, 140, big); base = y + mix(h / 2 + s * .35, 150, big)
            w = c.text(x0 + 40, base, abbr, 'number', s, INK)
            c.text(x0 + 70 + w, base, name, 'label', mix(36, 44, big), MUTED, fit=360)
            if t >= rec_at: c.text(x1 - 30, base, rec, 'number', s, blend(PANEL, INK, out(t, rec_at, .3)), 'rs')
            if big > .6:
                k = (big - .6) / .4; ink = blend(PANEL, INK, k)
                _, right = pill(c, x0 + 40, y + 190, where, 28, blend(PANEL, INK, k), PANEL, 'label', 22)
                if t >= extra_at: pill(c, right + 16, y + 190, extra, 28, blend(PANEL, ACCENT, k * out(t, extra_at, .3)), PANEL, 'label', 22)
                c.text(x1 - 30, y + 236, rate, 'label', 30, blend(PANEL, MUTED, k), 'rs')
                c.rect(x0 + 40, y + 266, x1 - 30, y + 290, blend(PANEL, BG, k), 12)
                c.rect(x0 + 40, y + 266, mix(x0 + 40, x1 - 30, rate.stats[0].value / 100 * out(t, at, 1.)), y + 290, blend(PANEL, SECOND, k), 12)
                dashes(c, x0 + 40, x1 - 30, y + h - 14, t, blend(PANEL, SECOND, .6 * k), 4, 50)
            y += h + gap


@dataclass
class Swap:
    """Seattle and the Rams over the line, Green Bay under it. At `at`, arrows say who has to go which way."""
    at: float
    def draw(self, c, t, shot):
        line_y = 1110; cutline(c, 60, 960, line_y, t)
        for name, color, x, y, up in (('SEA', SEA, 210, 920, False), ('LAR', SECOND, 510, 920, False), ('GB', ACCENT, 810, 1180, True)):
            pill(c, x, y, name, 44, color, BG, 'number', 44, 'm')
            if t < self.at: continue
            g = out(t, self.at, .3); b = beat(t - self.at, .8)
            if up:
                for i in range(2): chevron(c, x, 1300 - i * 36 - 16 * b, blend(BG, ACCENT, g), 30, True, 10)
            else:
                for i in range(2): chevron(c, x, 1020 + i * 36 + 16 * b, blend(BG, color, g), 30, False, 10)
        if t >= self.at:
            g = out(t, self.at, .3); c.text(60, 870, 'Have to lose', 'label', 34, blend(BG, MUTED, g)); c.text(960, 1350, 'Has to win', 'label', 34, blend(BG, MUTED, g), 'rs')


@dataclass
class Twice:
    """How many times two teams still meet, and in which of the last weeks. weeks: (text, has the game, when)."""
    count: object
    label: str
    count_at: float
    span: object
    span_at: float
    weeks: list
    def draw(self, c, t, shot):
        if t >= self.count_at:
            g = out(t, self.count_at, .5); c.text(60, 800, self.count.show(g), 'number', 380, INK)
        else:                                   # the two teams close in on each other until the number lands
            q = ease(t, shot.start, self.count_at); r = 60 * out(t, shot.start, .4)
            c.circle(175 - 110 * (1 - q), 670, r, SEA); c.circle(175 + 110 * (1 - q), 670, r, SECOND)
        c.wrapped(330, 640, self.label, 'label', 46, MUTED, 630, 2, 1.25)
        if t >= self.span_at: c.text(60, 930, self.span, 'label', 38, blend(BG, INK, out(t, self.span_at, .3)))
        for i, (text, game, when) in enumerate(self.weeks):
            x = 60 + i * 310; y = 970
            c.rect(x, y, x + 280, y + 340, PANEL if t >= when else blend(BG, PANEL, .5), 20)
            c.text(x + 140, y + 80, text, 'number', 64, INK if t >= when else QUIET, 'ms')
            if t < when: continue
            g = out(t, when, .35)
            if game:
                d = 16 * sin((t - when) * 5)
                if i == 0: dashes(c, x + 140, 60 + 2 * 310 + 140, y + 365, t, MUTED, 6, 70, out(t, self.weeks[-1][2], .6))
                c.circle(x + 90 + d, y + 190, 44 * g, SEA); c.circle(x + 190 - d, y + 190, 44 * g, SECOND)
                c.text(x + 90, y + 290, 'SEA', 'number', 46, INK, 'ms'); c.text(x + 190, y + 290, 'LAR', 'number', 46, INK, 'ms')
            else: c.text(x + 140, y + 230, 'No game', 'label', 32, QUIET, 'ms')


@dataclass
class FaceOff:
    """Two teams with no score yet, and a loss that swings between them."""
    a: tuple
    b: tuple
    status: object
    def draw(self, c, t, shot):
        pill(c, 540, 430, self.status, 32, INK, BG, 'label', 26, 'm')
        for k, (name, color) in enumerate((self.a, self.b)):
            x = 60 + k * 470; c.rect(x, 540, x + 430, 960, PANEL, 22); c.rect(x, 944, x + 430, 960, color)
            c.text(x + 215, 640, name, 'number', 90, INK, 'ms', fit=380)
            c.text(x + 215, 880, '?', 'number', 200, QUIET, 'ms')
        u = t - shot.start; x = 540 + 250 * sin(u * 3.4)
        c.line([(540, 1000), (x, 1110)], LINE, 4)
        c.circle(x, 1140, 74, INK); c.text(x, 1180, 'L', 'number', 110, BG, 'ms')


@dataclass
class WinLine:
    """Wins from now to the end of the season if every game is won: a dashed line that climbs one game at a time."""
    now: object
    best: object
    games: list
    now_rec: object
    best_rec: object
    at: float
    until: float
    box: tuple = (60, 430, 960, 1330)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; left, right, bottom, top = x0 + 50, x1 - 60, y1 - 90, y0 + 190
        lo, hi = self.now.value - 1, self.best.value; n = len(self.games)
        px = lambda i: mix(left, right, i / n); py = lambda v: mix(bottom, top, (v - lo) / (hi - lo))
        for v in range(int(lo), int(hi) + 1): c.rect(x0, py(v) - 1, x1, py(v) + 1, LINE)
        for i, name in enumerate(['NOW', *self.games]): c.text(px(i), y1 - 20, name, 'label', 30, MUTED if i else INK, 'ms')
        u = ease(t, self.at, self.until) * n; whole = min(int(u), n - 1)
        pts = [(px(i), py(self.now.value + i)) for i in range(whole + 1)]
        tip = (px(u), py(self.now.value + u)); dashed(c, [*pts, tip], ACCENT, 10, t)
        for i in range(1, int(u) + 1): c.circle(px(i), py(self.now.value + i), 16, ACCENT)
        c.circle(px(0), py(self.now.value), 18, INK); c.text(x0, py(self.now.value) - 40, self.now_rec, 'number', 80, INK)
        b = beat(t); c.circle(*tip, 18 + 26 * b, ring=blend(ACCENT, BG, b), width=5); c.circle(*tip, 14, ACCENT)
        if t >= self.until:
            g = out(t, self.until, .4); w = c.measure(self.best_rec, 'number', 120) + 60
            c.rect(x1 - w, y0 + 10 + 20 * (1 - g), x1, y0 + 150, blend(BG, INK, g), 18)
            c.text(x1 - w / 2, y0 + 125, self.best_rec, 'number', 120, BG, 'ms')
            c.text(x1 - w - 24, y0 + 100, 'If they win out', 'label', 34, blend(BG, MUTED, g), 'rs')


@dataclass
class Bars:
    """Wins so far, with what each next result means. rows: (name, wins, colour, mark, mark at, like a win)."""
    rows: list
    most: float = 10
    box: tuple = (60, 470, 960, 1320)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; unit = (x1 - x0 - 300) / self.most; grow = out(t, shot.start - .2, .7)
        for i, (name, wins, color, mark, when, gain) in enumerate(self.rows):
            y = y0 + i * 290; end = x0 + unit * wins.value * grow
            c.text(x0, y + 46, name, 'label', 44, INK)
            c.rect(x0, y + 76, end, y + 196, color, 14, (False, True, True, False))
            c.text(x0 + 26, y + 172, wins.show(grow), 'number', 110, BG)
            if t < when: continue
            g = out(t, when, .3)
            if gain:
                for yy in (y + 76, y + 192): dashes(c, end + 8, end + 8 + unit * g, yy + 2, t, color, 6, 40)
                c.rect(end + 8, y + 76, end + 12, y + 196, color)
                c.rect(end + 4 + unit * g, y + 76, end + 8 + unit * g, y + 196, color)
                pill(c, end + unit + 36, y + 106, mark, 32, blend(BG, color, g), BG, 'number', 26)
            else:
                bob = 6 * sin((t - when) * 4)
                pill(c, end + 30, y + 106 + bob, mark, 32, blend(BG, INK, g), BG, 'number', 26)


@dataclass
class Christmas:
    """The Christmas game, with snow. a and b: (name, record, colour, when)."""
    a: tuple
    b: tuple
    tag: str
    verdict: str
    verdict_at: float
    def draw(self, c, t, shot):
        for i in range(46):
            x = 60 + (i * 197.3) % 900 + 14 * sin(t * .9 + i); y = 176 + (t * 70 + i * 89.7) % 1180
            c.circle(x, y, 4 + 2 * (i % 3), blend(BG, INK, .18 + .06 * (i % 3)))
        pill(c, 540, 430, self.tag, 32, ACCENT, BG, 'label', 28, 'm')
        for k, (name, rec, color, when) in enumerate((self.a, self.b)):
            if t < when: continue
            g = out(t, when, .4); x = 60 + k * 470; y = 540 + 30 * (1 - g)
            c.rect(x, y, x + 430, y + 440, blend(BG, PANEL, g), 22); c.rect(x, y + 424, x + 430 * g, y + 440, color)
            c.text(x + 215, y + 100, name, 'label', 44, INK, 'ms'); c.text(x + 215, y + 340, rec, 'number', 210, INK, 'ms')
        if t >= self.verdict_at:
            g = out(t, self.verdict_at, .35); pill(c, 540, 1100 + 20 * (1 - g), self.verdict, 56, blend(BG, INK, g), BG, 'number', 40, 'm')


@dataclass
class Ask:
    """The question, and a two-button poll that waits for an answer."""
    question: str
    call: str
    call_at: float
    options: tuple = ('YES', 'NO')
    def draw(self, c, t, shot):
        c.wrapped(60, 470, self.question, 'number', 210, INK, 900, 2, .9)
        for k, (text, color) in enumerate(zip(self.options, (ACCENT, SECOND))):
            y = 790 + k * 165; g = out(t, shot.start + .2 + k * .15, .4); x1 = mix(60, 960, g)
            c.rect(60, y, x1, y + 140, PANEL, 70)
            if g > .3:
                q = (beat(t - shot.start, 1.6) + k * .5) % 1; sx = mix(200, 820, q)
                for w, a in ((130, .08), (85, .14), (45, .22)):
                    c.rect(max(130, sx - w), y + 12, min(x1 - 70, sx + w), y + 128, blend(PANEL, color, a * sin(pi * q)), 40)
                c.circle(140, y + 70, 30, color); c.text(200, y + 96, text, 'number', 80, INK)
        if t >= self.call_at:
            g = out(t, self.call_at, .35); pill(c, 540, 1150 + 20 * (1 - g), self.call, 54, blend(BG, ACCENT, g), BG, 'number', 40, 'm')
            b = beat(t - self.call_at, .9); chevron(c, 540, 1300 + 16 * b, blend(BG, ACCENT, g), 34, False, 11)
