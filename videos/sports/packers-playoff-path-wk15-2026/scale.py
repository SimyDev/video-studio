"""Components for this film (v4): a type-scale poster. A team's record is drawn as two numbers whose size is the number of
games, U points of type per game, so a 1-12 is a tiny 1 next to a huge 12. Around them: slanted colour slabs, stamps
(a label on a slab), and big headline words. Only the canvas from draw.py is used, and every number comes in as a stat."""
from dataclasses import dataclass
from math import pi, sin
from typing import Optional
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, mix, out, sat

U = 60                  # points of type per game, the same in every shot
SEA = '#69BE28'         # Seattle's team green
NEVER = 1e9

# --- helpers ---

def slab(c, x0, y0, x1, y1, fill, lean=18):
    """A parallelogram leaning right, inside x0..x1."""
    lean = min(lean, (x1 - x0) / 2)
    if x1 - x0 < 2: return
    c.area([(x0 + lean, y0), (x1, y0), (x1 - lean, y1), (x0, y1)], fill)

def stamp(c, x, y, text, q, fill=INK, ink=BG, size=34, anchor='l', font='label', fit=None):
    """A label on a slab that wipes in from the left. y is its top. Returns its width."""
    if q <= 0: return 0
    pad = size * .7; w = c.measure(text, font, size) + 2 * pad
    if fit and w > fit: size *= (fit - 2 * pad) / (w - 2 * pad); w = fit
    h = size * 1.75; x0 = x if anchor == 'l' else x - w if anchor == 'r' else x - w / 2
    slab(c, x0, y, x0 + w * q, y + h, fill, h * .22)
    if q > .55: c.text(x0 + pad, y + h / 2 + size * .37, text, font, size, blend(fill, ink, (q - .55) / .45))
    return w

def grow(c, x, base, s, size, color, g, anchor='ls'):
    """A number that counts up and grows to its size on its baseline."""
    if g <= 0: return
    c.text(x, base, s.show(g), 'number', size * mix(.45, 1, g), color, anchor)

def rule(c, x0, x1, y, parts, g):
    """A thick baseline in parts: [(share, colour)], wiping in from the left."""
    x = x0; end = mix(x0, x1, g)
    for share, color in parts:
        w = (x1 - x0) * share
        if x < end: c.rect(x, y, min(x + w, end), y + 8, color)
        x += w

@dataclass
class Kicker:
    """The shot's headline in a few words, with a slab wiping in under it."""
    text: str
    color: str = ACCENT
    y: float = 290
    size: float = 104
    at: Optional[float] = None
    def draw(self, c, t, shot):
        a = shot.start - .1 if self.at is None else self.at
        if t < a: return
        q = out(t, a, .45); w = c.text(60 + 24 * (1 - q), self.y, self.text, 'number', self.size, blend(BG, INK, q), fit=900)
        slab(c, 60, self.y + 16, 60 + (w + 30) * out(t, a + .1, .6), self.y + 30, self.color, 8)

@dataclass
class Words:
    """Big words, one line each, rising into place one after another."""
    lines: list
    y: float
    size: float
    at: float
    color: str = INK
    lead: float = .92
    gap: float = .12
    x: float = 60
    anchor: str = 'ls'
    def draw(self, c, t, shot):
        for i, line in enumerate(self.lines):
            q = out(t, self.at + i * self.gap, .45)
            if q > 0: c.text(self.x, self.y + i * self.size * self.lead + 40 * (1 - q), line, 'number', self.size, blend(BG, self.color, q), self.anchor, fit=900)

@dataclass
class Stamps:
    """Stamps that wipe in on their words: [(x, y, text, when, fill, ink, size, anchor)]."""
    items: list
    def draw(self, c, t, shot):
        for x, y, text, when, fill, ink, size, anchor in self.items: stamp(c, x, y, text, out(t, when, .35), fill, ink, size, anchor, fit=900)

# --- one team: the code, the name, and the record in type scale ---

@dataclass
class Record:
    code: str
    name: str
    wins: object
    losses: object
    color: str
    at: float                       # when the record grows in
    tags: tuple = ()                # (text, when) stamps over the code
    length: float = .6
    climb: Optional[tuple] = None   # (wins stat, losses stat, from, to, [opponents]): wins climb one game at a time
    base: float = 1250
    def draw(self, c, t, shot):
        q = out(t, shot.start - .15, .45)
        c.text(60 + 50 * (1 - q), 490, self.code, 'number', 300, blend(BG, self.color, q))
        c.text(60 + 50 * (1 - q), 556, self.name, 'label', 40, blend(BG, MUTED, q))
        x = 60
        for text, when in self.tags: x += stamp(c, x, 172, text, out(t, when, .35), INK, BG, 40) + 18
        w, l = self.wins, self.losses; g1, g2 = out(t, self.at, self.length), out(t, self.at + .18, self.length)
        size, shown, lose_shown = w.value, w, l
        if self.climb:
            top, top_l, a, b, opponents = self.climb; n = top.value - w.value; when = [mix(a, b, (i + 1) / n) for i in range(n)]
            done = sum(t >= k for k in when); size = w.value + done - 1 + out(t, when[done - 1], .3) if done else w.value
            shown = top if done == n else None; lose_shown = top_l if done == n else l
            for i, opp in enumerate(opponents):        # the games, each one a W as it is won
                x = 60 + i * 225; p = out(t, when[i] - .1, .3)
                c.text(x, 700, opp, 'number', 84, blend(MUTED, INK, p))
                if p > 0: stamp(c, x + c.measure(opp, 'number', 84) + 14, 636, 'W', p, self.color, BG, 34)
            if shown is None:
                c.text(60, self.base, top.at(w.value + done) if done else w.show(), 'number', U * size, self.color); g1 = 1
        if shown is not None: grow(c, 60, self.base, shown, U * size, self.color, g1)
        grow(c, 960, self.base, lose_shown, U * l.value, INK, g2, 'rs')
        total = w.value + l.value if not self.climb else self.climb[0].value + self.climb[1].value
        win_share = (size if self.climb else w.value) / total
        rule(c, 60, 960, self.base + 14, [(win_share, self.color), (1 - win_share, QUIET)], g1)
        if g1 > 0: c.text(60, self.base + 62, 'WIN' if w.value == 1 and not self.climb else 'WINS', 'label', 32, MUTED)
        if g2 > 0: c.text(960, self.base + 62, 'LOSSES', 'label', 32, MUTED, 'rs')

# --- the standings: one column per team, wins in type scale, the playoff cut between columns ---

@dataclass
class Standings:
    teams: list                     # (place, code, wins, record, colour, when), when is one moment or (wins, record)
    marks: list                     # (column, row, text, when, fill, ink): row 0 over the columns, row 1 under them
    cut_at: float
    lit: tuple = (0,)               # columns in the playoffs, tinted after the cut
    def draw(self, c, t, shot):
        xs = [210, 510, 810]; k = out(t, self.cut_at, .5)
        for i in self.lit:
            if k > 0: slab(c, xs[i] - 145, 330, xs[i] - 145 + 290 * k, 1300, blend(BG, self.teams[i][4], .2), 20)
        if k > 0:
            x = 361 + 3 * sin(t * 2 * pi / 1.6); slab(c, x - 4, mix(820, 340, k), x + 22, mix(820, 1300, k), INK, 18)
            c.text(340, 1352, 'IN', 'number', 50, blend(BG, INK, k), 'rs'); c.text(384, 1352, 'OUT', 'number', 50, blend(BG, MUTED, k))
        for i, (place, code, wins, record, color, when) in enumerate(self.teams):
            x = xs[i]; q = out(t, shot.start - .15 + i * .1, .45); w_at, r_at = when if isinstance(when, tuple) else (when, when); g, r = out(t, w_at, .6), out(t, r_at, .4)
            c.text(x, 400, place, 'number', 72, blend(BG, MUTED, q), 'ms')
            c.text(x, 580 + 30 * (1 - q), code, 'number', 170, blend(BG, color, q), 'ms')
            grow(c, x, 1090, wins, U * wins.value, color, g, 'ms')
            if g > 0: c.text(x, 1140, 'WINS', 'label', 30, MUTED, 'ms')
            if r > 0: c.text(x, 1212 + 20 * (1 - r), record, 'number', 66, blend(BG, INK, r), 'ms')
        for i, row, text, when, fill, ink in self.marks:
            stamp(c, xs[i] - 145 if row == 0 else xs[i], 196 if row == 0 else 1236, text, out(t, when, .35), fill, ink, 30, 'l' if row == 0 else 'm', fit=290 if row else 520)

# --- the Rams: their record, then the November score in type scale (size is points) ---

@dataclass
class Rematch:
    record: object
    record_at: float
    final_at: float
    score_at: float
    rams: object
    packers: object
    def draw(self, c, t, shot):
        q = out(t, shot.start - .15, .45)
        c.text(60 + 50 * (1 - q), 420, 'RAMS', 'number', 230, blend(BG, SECOND, q))
        g = out(t, self.record_at, .4)
        if g > 0: c.text(960, 420, self.record, 'number', 150, blend(BG, INK, g), 'rs')
        stamp(c, 60, 470, 'NOVEMBER · FINAL', out(t, self.final_at, .35), INK, BG, 34)
        size = 27                    # points of type per point scored
        a, b = out(t, self.score_at, .7), out(t, self.score_at + .2, .7)
        grow(c, 60, 1210, self.rams, size * self.rams.value, SECOND, a)
        grow(c, 960, 1210, self.packers, size * self.packers.value, ACCENT, b, 'rs')
        whole = self.rams.value + self.packers.value
        rule(c, 60, 960, 1224, [(self.rams.value / whole, SECOND), (self.packers.value / whole, ACCENT)], a)
        if a > 0: c.text(60, 1280, 'RAMS', 'label', 32, MUTED)
        if b > 0: c.text(960, 1280, 'PACKERS', 'label', 32, MUTED, 'rs')

# --- the tie: two records the same size, then the head-to-head lifts the Rams ---

@dataclass
class Tie:
    rows: list                      # (code, wins, losses, colour)
    win_at: float
    note: object
    def draw(self, c, t, shot):
        k = out(t, self.win_at, .4)
        c.text(500, 420, 'WINS', 'label', 32, MUTED); c.text(960, 420, 'LOSSES', 'label', 32, MUTED, 'rs')
        for i, (code, w, l, color) in enumerate(self.rows):
            base = 760 + i * 470; q = out(t, shot.start - .1 + i * .15, .5); fade = blend(BG, INK, q) if i == 0 else blend(blend(BG, INK, q), QUIET, k)
            c.text(60, base, code, 'number', 220, blend(BG, color, q) if i == 0 else blend(blend(BG, color, q), QUIET, k))
            grow(c, 500, base, w, U * w.value, fade, q); grow(c, 960, base, l, U * l.value, fade, q, 'rs')
            rule(c, 60, 960, base + 14, [(w.value / (w.value + l.value), color if i == 0 or k < 1 else QUIET), (l.value / (w.value + l.value), QUIET)], q)
        if k > 0: stamp(c, 60, 812, self.note, k, SECOND, INK, 36)

# --- Seattle against the Rams ---

@dataclass
class Weeks:
    """Three weeks, the first and last with a Seattle-Rams game in them."""
    first: object
    last: object
    label: object
    at: float
    label_at: float
    def draw(self, c, t, shot):
        for i in range(3):
            q = out(t, self.at + i * .15, .4)
            if q <= 0: continue
            x0 = 60 + i * 310; y0, y1 = 1070, 1070 + 170 * q
            if i == 1: c.rect(x0, y0, x0 + 280, y1, PANEL, 6); continue
            c.area([(x0, y0), (x0 + 280, y0), (x0, y1)], SEA); c.area([(x0 + 280, y0), (x0 + 280, y1), (x0, y1)], SECOND)
            if q > .6: c.text(x0 + 140, 1186, (self.first if i == 0 else self.last).show().upper(), 'number', 60, BG, 'ms')
        g = out(t, self.label_at, .35)
        if g > 0: c.text(60, 1300, self.label, 'number', 70, blend(BG, INK, g))

@dataclass
class Split:
    """The frame split between two teams, the seam swaying: one of them has to lose."""
    a: tuple                        # (code, colour)
    b: tuple
    def draw(self, c, t, shot):
        q = out(t, shot.start - .1, .4); sway = 70 * sin((t - shot.start) * 2 * pi / 1.1)
        top, bottom = 380, 1300; seam = 510 + sway
        c.area([(60, top), (mix(60, seam + 160, q), top), (mix(60, seam - 160, q), bottom), (60, bottom)], self.a[1])
        c.area([(960, top), (mix(960, seam + 184, q), top), (mix(960, seam - 136, q), bottom), (960, bottom)], self.b[1])
        c.text(100, 640, self.a[0], 'number', 250, blend(self.a[1], BG, q))
        c.text(920, 1240, self.b[0], 'number', 250, blend(self.b[1], BG, q), 'rs')

# --- Christmas in Chicago ---

@dataclass
class Matchup:
    a: tuple                        # (code, record, colour, when)
    b: tuple
    def draw(self, c, t, shot):
        for (code, record, color, when), x, anchor in ((self.a, 60, 'ls'), (self.b, 960, 'rs')):
            q = out(t, when, .45)
            if q <= 0: continue
            c.text(x, 720 + 30 * (1 - q), code, 'number', 300, blend(BG, color, q), anchor)
            c.text(x, 850, record, 'number', 110, blend(BG, INK, q), anchor)
        g = out(t, self.b[3] - .2, .4)
        if g > 0: c.text(510, 690, '@', 'number', 120, blend(BG, MUTED, g), 'ms')
