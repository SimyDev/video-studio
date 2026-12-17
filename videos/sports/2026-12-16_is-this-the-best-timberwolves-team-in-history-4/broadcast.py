"""This film's own components (v4). A broadcast layout: a slanted tag at the top, the picture in the middle, and a slanted
lower-third band low on the screen that carries the headline, with a ticker strip under it that always runs.
Coral is this season, teal the 2003-04 and 2023-24 teams. Every shot is a different kind of picture.
They draw on the Canvas from draw.py. Numbers only come in as stats, through stat() and say()."""
import math
from dataclasses import dataclass
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, ease, mix, out, sat
from stats import say
SKEW = .27                      # how far a band leans: x per unit of height
PI = math.pi


# --- the frame every shot shares ---

def slant(c, x0, y0, x1, y1, color):
    """A parallelogram that leans to the right, like a broadcast graphic."""
    if x1 - x0 < 1: return
    d = (y1 - y0) * SKEW
    c.area([(x0 + d, y0), (x1 + d, y0), (x1, y1), (x0, y1)], color)

def tag(c, text, t, at, color=ACCENT):
    """The small slanted tag at the top left, with a glint that runs over it."""
    g = out(t, at - .15, .45); w = c.measure(text.upper(), 'label', 30) + 150
    slant(c, -40, 176, -40 + w * g, 236, color)
    if g > .6:
        x = (t - at) * 520 % 1500 - 200
        if x < w - 120: slant(c, max(-40, x), 176, min(w - 60, x + 26), 236, blend(color, INK, .55))
        c.text(80, 218, text.upper(), 'label', 30, BG)

def ticker(c, t, color=ACCENT, y=1282):
    """A strip of slanted dashes under the band that never stops (a full step every 1.33 s, half a step every 2 s)."""
    c.rect(0, y, 1080, y + 12, blend(BG, color, .18))
    x = (t * 60) % 80 - 80
    while x < 1080:
        c.area([(x + 4, y), (x + 44, y), (x + 40, y + 12), (x, y + 12)], color); x += 80

def lower(c, head, t, at, sub=None, color=ACCENT):
    """The lower-third band with the headline, and an optional line under it. sub is a text or a list of (text, from)."""
    ticker(c, t, color)
    if head and t >= at - .2:
        g = out(t, at - .2, .45); size = 112; w = min(c.measure(head, 'number', size), 820)
        slant(c, -40, 1168, -40 + (w + 180) * g, 1282, color)
        if g > .5: c.text(80 + 30 * (1 - g), 1263, head, 'number', size, BG, fit=820)
    if isinstance(sub, (list, tuple)):
        now = [s for s, when in sub if t >= when]
        sub = now[-1] if now else None
    if sub: c.text(80, 1338, sub, 'label', 32, MUTED, fit=860)

def count(t, when, shot, length=.7):
    """How far a counter is: it always lands before the cut."""
    length = min(length, max(.05, shot.end - when - .3))
    return out(t, when - .1, length)

def arc(cx, cy, r, a0, a1, n=60):
    """Points on a circle, angles counter-clockwise from the right as on paper."""
    return [(cx + r * math.cos(mix(a0, a1, i / n)), cy - r * math.sin(mix(a0, a1, i / n))) for i in range(n + 1)]

def part(points, q):
    """The first q of a polyline, by length."""
    if q <= 0: return points[:1]
    if q >= 1: return points
    lens = [math.dist(a, b) for a, b in zip(points, points[1:])]; left = sum(lens) * q; keep = [points[0]]
    for (a, b), n in zip(zip(points, points[1:]), lens):
        if left >= n: keep.append(b); left -= n; continue
        keep.append((mix(a[0], b[0], left / n), mix(a[1], b[1], left / n))); break
    return keep

def glow(c, points, color, width):
    c.line(points, blend(BG, color, .16), width * 3); c.line(points, blend(BG, color, .38), width * 1.8); c.line(points, color, width)

def halo(c, x, y, r, color, t=0):
    p = .5 + .5 * math.sin(t * 3.1)
    c.circle(x, y, r * (1.55 + .15 * p), blend(BG, color, .12)); c.circle(x, y, r * 1.25, blend(BG, color, .3)); c.circle(x, y, r, color)

def dashes(c, x0, y0, x1, y1, color, t, dash=26, gap=16, width=4, speed=40):
    """A dashed straight line whose dashes march along it."""
    n = math.hypot(x1 - x0, y1 - y0)
    if n < 1: return
    step = dash + gap; u = (t * speed) % step - step
    while u < n:
        a, b = max(0, u), min(n, u + dash)
        if b > a: c.line([(mix(x0, x1, a / n), mix(y0, y1, a / n)), (mix(x0, x1, b / n), mix(y0, y1, b / n))], color, width)
        u += step

def hatch(c, x0, y0, x1, y1, color, t, gap=22, width=3, speed=26):
    """Diagonal lines inside a box that slide all the time."""
    if x1 - x0 < 1 or y1 - y0 < 1: return
    s = x0 + y0 - gap + (t * speed) % gap
    while s < x1 + y1:
        a, b = max(x0, s - y1), min(x1, s - y0)
        if b > a: c.line([(a, s - a), (b, s - b)], color, width)
        s += gap

def person(c, x, y, s, color):
    """A plain silhouette: no likeness of anyone."""
    c.circle(x, y - .42 * s, .26 * s, color)
    c.rect(x - .46 * s, y - .08 * s, x + .46 * s, y + .5 * s, color, .3 * s, (True, True, False, False))


# --- 1: the starting five on a half court, and the best one's spot goes empty ---

@dataclass
class Lineup:
    head: str
    notes: tuple                # (text, from) for the line under the band
    gone_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Minnesota · 2026-27', t, a)
        q = out(t, a - 1.2, 1.4); court = blend(BG, MUTED, .35)          # all in place on frame one, which is also the thumbnail
        for pts in ([(60, 330), (1020, 330)], [(380, 330), (380, 700), (700, 700), (700, 330)], arc(540, 700, 160, PI, 2 * PI, 40),
                    [(95, 330), (95, 390), *arc(540, 390, 445, PI, 2 * PI, 70), (985, 390), (985, 330)]):
            c.line(part(pts, q), court, 5)
        c.circle(540, 392, 22, ring=court, width=5)
        spots = ((400, 560), (680, 560), (190, 790), (890, 790), (540, 975))
        for i, (x, y) in enumerate(spots):
            g = out(t, a - .6 + .1 * i, .5)
            if g <= 0: continue
            y += 6 * math.sin(t * 2.2 + i * 1.3); star = i == 4; s = 118 * (.6 + .4 * g)
            if not star: person(c, x, y, s, blend(BG, ACCENT, .5 + .5 * g)); continue
            gone = out(t, self.gone_at, .6)
            if gone < .9: halo(c, x, y - 20, 95 * (1 - gone), blend(BG, ACCENT, .5), t)
            if gone < 1: person(c, x, y, s, blend(ACCENT, PANEL, gone))
            if gone > 0:
                n = 16; spin = t * .8
                for k in range(n):
                    c.line(arc(x, y - 10, 92, spin + 2 * PI * k / n, spin + 2 * PI * (k + .55) / n, 6), blend(BG, ACCENT, gone), 6)
                if gone > .5: c.text(x, y + 150, 'BEST PLAYER: OUT', 'label', 32, ACCENT, 'ms')
        lower(c, self.head, t, a - .1, self.notes)


# --- 2: the record over a gauge of the win rate ---

@dataclass
class Gauge:
    wins: object
    losses: object
    rate: object
    rate_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Record · 2026-27', t, a)
        q = count(t, a, shot, .7)
        c.text(470, 590, self.wins.show(q), 'number', 300, ACCENT, 'rs')
        c.rect(498, 470, 582, 490, MUTED)
        c.text(610, 590, self.losses.show(q), 'number', 300, INK)
        c.text(470, 645, 'WINS', 'label', 32, MUTED, 'rs'); c.text(610, 645, 'LOSSES', 'label', 32, MUTED)
        cx, cy, r = 540, 1105, 340
        c.line(arc(cx, cy, r, PI, 0), PANEL, 56)
        for k in range(21):
            ang = PI - PI * k / 20; lit = (k - t * 9) % 21 < 2
            x0, y0 = cx + (r + 44) * math.cos(ang), cy - (r + 44) * math.sin(ang); x1, y1 = cx + (r + 62) * math.cos(ang), cy - (r + 62) * math.sin(ang)
            c.line([(x0, y0), (x1, y1)], ACCENT if lit else QUIET, 4)
        if t >= self.rate_at - .1:
            g = count(t, self.rate_at, shot, .9); f = self.rate.value / 100 * g; end = PI - PI * f
            pts = arc(cx, cy, r, PI, end, 60)
            c.line(pts, blend(BG, ACCENT, .3), 84); c.line(pts, ACCENT, 56)
            halo(c, cx + r * math.cos(end), cy - r * math.sin(end), 22, INK, t)
            c.text(cx, 1075, say('{}%', self.rate.show(g)), 'number', 230, INK, 'ms')
        lower(c, 'WIN RATE', t, self.rate_at, 'Wins as a share of games played')


# --- 3: wins against games, and the line projected to the end of the season ---

@dataclass
class Projection:
    now: object                 # wins so far
    played: object              # games so far
    goal: object                # wins on pace
    season: object              # games in a season
    roll: float
    land: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'If they keep this up', t, a)
        x0, x1, y0, top = 130, 900, 1090, 470
        X = lambda g: x0 + (x1 - x0) * g / self.season.value; Y = lambda w: y0 - (y0 - top) * w / self.goal.value
        c.line([(x0, 400), (x0, y0), (x1 + 40, y0)], LINE, 4)
        dashes(c, x1, y0, x1, 400, QUIET, t, 14, 12, 3, 20)
        q = out(t, a - .1, .8); px, py = X(self.played.value), Y(self.now.value)
        glow(c, part([(x0, y0), (px, py)], q), ACCENT, 9)
        if q > .9:
            c.circle(px, py, 16, ACCENT)
            c.text(px + 34, py + 56, say('{} wins so far', self.now), 'label', 34, INK)
        c.text(px, y0 + 50, say('Game {}', self.played), 'label', 28, MUTED, 'ms')
        c.text(x1, y0 + 50, say('Game {}', self.season), 'label', 28, MUTED, 'rs')
        p = ease(t, self.roll, self.land)
        if p > 0:
            ex, ey = mix(px, X(self.season.value), p), mix(py, Y(self.goal.value), p)
            dashes(c, px, py, ex, ey, ACCENT, t, 26, 18, 8, 50)
            halo(c, ex, ey, 18, ACCENT, t)
            v = mix(self.now.value, self.goal.value, p)
            c.text(x1, top - 60, self.goal.show() if p >= 1 else self.goal.at(math.floor(v)), 'number', 190, blend(INK, ACCENT, p), 'rs')
            c.text(x1 - 190, top - 76, 'WIN PACE', 'label', 32, MUTED, 'rs')
        lower(c, 'ON PACE FOR', t, self.roll, say('Wins on an {}-game pace', self.season))


# --- 4: a podium: this season's pace on top, the 2003-04 and 2023-24 teams beside it ---

@dataclass
class Podium:
    pace: object
    record: object
    last: object
    head_at: float
    record_at: float
    last_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Wins in a season', t, a)
        base, k = 1130, 560 / self.pace.value
        sway = 60 * math.sin(t * .9)
        c.area([(470 + sway * .3, 250), (610 + sway * .3, 250), (690 + sway, base), (390 + sway, base)], blend(BG, ACCENT, .07))
        steps = ((self.record, '2003-04', 'Record', 90, 370, self.record_at, SECOND),
                 (self.pace, '2026-27', 'Pace', 400, 680, a, ACCENT),
                 (self.last, '2023-24', '', 710, 990, self.last_at, SECOND))
        for s, season, small, x0, x1, when, color in steps:
            if t < when - .1: continue
            g = out(t, when - .1, .7); top = base - k * s.value * g; xm = (x0 + x1) / 2
            if color == ACCENT:
                c.rect(x0, top, x1, base, blend(BG, ACCENT, .2)); hatch(c, x0, top, x1, base, blend(BG, ACCENT, .6), t)
                c.rect(x0, top, x1, top + 10, ACCENT); ink = INK
            else:
                c.rect(x0, top, x1, base, color); ink = BG
            if g > .8:
                c.text(xm, top + 64, season, 'label', 34, ink, 'ms')
                if small: c.text(xm, top + 108, small.upper(), 'label', 26, ink, 'ms')
            c.text(xm, top - 26, s.show(g), 'number', 140, ACCENT if color == ACCENT else INK, 'ms')
        c.rect(40, base, 1040, base + 8, LINE)
        lower(c, 'FRANCHISE RECORD?', t, self.head_at, 'This season on pace, and the best before it')


# --- 5: two playoff brackets, back to back ---

@dataclass
class Brackets:
    times: tuple                # when the left and the right path light up
    back_at: float              # when they slide together
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Playoffs', t, a, SECOND)
        slide = 40 * out(t, self.back_at, .5)
        for side, season, when in ((-1, '2003-04', self.times[0]), (1, '2023-24', self.times[1])):
            X = lambda x: 540 + side * (540 - x - slide)            # x is measured from the screen's left edge, mirrored for the right
            leaves = (420, 560, 760, 900); mid = (490, 830); fin = 660
            dim = blend(BG, MUTED, .3)
            for y in leaves: c.line([(X(60), y), (X(220), y)], dim, 5)
            for (y0, y1), ym in zip(((420, 560), (760, 900)), mid):
                c.line([(X(220), y0), (X(220), y1)], dim, 5); c.line([(X(220), ym), (X(360), ym)], dim, 5)
            c.line([(X(360), 490), (X(360), 830)], dim, 5); c.line([(X(360), fin), (X(500), fin)], dim, 5)
            path = [(X(60), 420), (X(220), 420), (X(220), 490), (X(360), 490), (X(360), fin), (X(500), fin)]
            g = out(t, when, 1.0)
            if g > 0:
                glow(c, part(path, g), SECOND, 8)
                c.circle(*part(path, g)[-1], 13, INK)
                c.text(60 if side < 0 else 960, 360, season, 'number', 90, SECOND, 'ls' if side < 0 else 'rs')
        if t >= self.back_at:
            p = (t - self.back_at) % 1.1 / 1.1
            c.circle(540, 660, 20 + 110 * p, ring=blend(INK, BG, p), width=6); c.circle(540, 660, 22, INK)
        lower(c, 'CONFERENCE FINALS', t, a, 'West finals in 2003-04 and 2023-24', SECOND)


# --- 6: a wall of bricks goes up, and #1 lands on top ---

@dataclass
class Wall:
    place: object
    rating: object
    at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Not by luck', t, a)
        rows, bw, bh, base = 7, 180, 62, 1130
        for r in range(rows):
            when = a - .35 + .14 * r
            if t < when: continue
            g = out(t, when, .35); y1 = base - r * bh - 120 * (1 - g); off = 0 if r % 2 else -bw / 2
            for i in range(8):
                x0 = off + i * bw
                shade = .35 + .25 * math.sin(i * 2.3 + r * 1.7) + .3 * max(0, math.sin(t * 2.4 - i * .5 - r * .35))
                c.rect(x0 + 5, y1 - bh + 5, x0 + bw - 5, y1 - 5, blend(PANEL, QUIET, shade), 6)
        if t >= self.at - .15:
            g = out(t, self.at - .15, .4)
            c.text(540, 650 + 50 * (1 - g), self.place.show(), 'number', 330, blend(BG, ACCENT, g), 'ms')
        lower(c, 'BEST DEFENSE IN THE NBA', t, self.at, say('Defensive rating {}', self.rating))


# --- 7: margins as bubbles, the area is the margin ---

@dataclass
class Bubbles:
    rows: tuple                 # (season, stat, colour, when, centre)
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Point margin per game', t, a)
        most = max(s.value for _, s, _, _, _ in self.rows)
        for i, (season, s, color, when, (x, y)) in enumerate(self.rows):
            n = 28; spin = t * .4 * (1 if i else -1); r0 = 250 * math.sqrt(s.value / most)          # where the bubble will be
            for k in range(n): c.line(arc(x, y, r0, spin + 2 * PI * k / n, spin + 2 * PI * (k + .5) / n, 4), blend(BG, color, .45), 4)
            if t < when - .15: continue
            g = out(t, when - .15, .6); r = 250 * math.sqrt(s.value / most) * g * (1 + .02 * math.sin(t * 2.6 + i))
            p = (t * .7 + i * .5) % 1
            c.circle(x, y, r * (1 + .25 * p), ring=blend(color, BG, p), width=4)
            c.circle(x, y, r * 1.08, blend(BG, color, .25)); c.circle(x, y, r, color)
            if g > .5:
                c.text(x, y + 40, s.show(count(t, when, shot, .6)), 'number', 170 * math.sqrt(s.value / most), BG, 'ms')
                c.text(x, y + 90 * math.sqrt(s.value / most), season, 'label', 32, BG, 'ms')
        lower(c, 'WINNING BY', t, a, 'Points a game, this season and 2003-04')


# --- 8: a badge for the 2023-24 defense, and its margin on a tag ---

@dataclass
class Badge:
    place: object
    margin: object
    badge_at: float
    margin_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'The 2023-24 team', t, a, SECOND)
        cx, cy, R = 540, 650, 300
        hexa = [(cx + R * math.sin(k * PI / 3), cy - R * math.cos(k * PI / 3)) for k in range(7)]
        c.line(part(hexa, out(t, a - .1, .8)), SECOND, 8)
        for k in range(24):
            ang = t * .5 + 2 * PI * k / 24; c.circle(cx + (R + 50) * math.cos(ang), cy + (R + 50) * math.sin(ang), 5, blend(BG, SECOND, .5 + .5 * math.sin(k + t * 3)))
        if t >= self.badge_at - .1:
            g = out(t, self.badge_at - .1, .35); s = 1 + .12 * (1 - g); inner = [(cx + (R - 26) * s * math.sin(k * PI / 3), cy - (R - 26) * s * math.cos(k * PI / 3)) for k in range(6)]
            c.area(inner, blend(BG, SECOND, g))
            c.text(cx, cy + 70, self.place.show(), 'number', 260 * s, BG, 'ms')
            c.text(cx, cy + 140, 'DEFENSE', 'label', 42 * s, BG, 'ms')
            c.text(cx, cy - 150, '2023-24', 'label', 38 * s, BG, 'ms')
        if t >= self.margin_at - .15:
            g = out(t, self.margin_at - .15, .45); w = 620 * g
            slant(c, 180, 1020, 180 + w, 1120, PANEL)
            if g > .6:
                x = c.text(230, 1100, say('+{}', self.margin.show(count(t, self.margin_at, shot, .6))), 'number', 100, SECOND)
                c.text(250 + x, 1092, 'points a game', 'label', 34, INK)
        lower(c, "LEAGUE'S BEST DEFENSE, TOO", t, self.badge_at, 'Winning margin per game, 2023-24', SECOND)


# --- 9: raising the bar: this season's margin set above the other two ---

@dataclass
class Crossbars:
    now: object
    others: tuple               # (season, stat)
    at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Point margin per game', t, a)
        base, top = 1130, 430; Y = lambda v: base - (base - top) * v / self.now.value
        for x in (170, 910):
            c.rect(x - 13, 360, x + 13, base, PANEL, 6)
            for k in range(1, 10): c.rect(x - 22, Y(k) - 2, x + 22, Y(k) + 2, QUIET)
        p = ease(t, self.at, self.at + 1.3); y = mix(base, Y(self.now.value), p)
        for i, (season, s) in enumerate(self.others):
            when = a - .3 + .15 * i
            if t < when: continue
            g = out(t, when, .5); yy = Y(s.value); passed = y < yy
            c.rect(170, yy - 9, 170 + 740 * g, yy + 9, blend(SECOND, BG, .45) if passed else SECOND, 9)
            if g > .7: c.text(210, yy - 26, say('{}  ·  {}', s, season), 'label', 34, blend(SECOND, BG, .3) if passed else SECOND)
        if p > 0:
            glow(c, [(170, y), (910, y)], ACCENT, 18)
            v = mix(0, self.now.value, p)
            c.text(540, y - 32, self.now.show() if p >= 1 else self.now.at(round(v, 1)), 'number', 150, ACCENT, 'ms')
            if p >= 1: c.text(210, y - 32, 'THIS SEASON', 'label', 32, ACCENT)
        lower(c, 'RAISING THE BAR', t, a, 'This season against 2003-04 and 2023-24')


# --- 10: Edwards as an empty jersey ---

@dataclass
class Jersey:
    initials: str
    games: object
    last: object
    games_at: float
    out_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Minnesota · Guard', t, a)
        cx = 540 + 8 * math.sin(t * 1.4); top, bottom = 350, 940; g = out(t, a - .1, .5)
        scoop = arc(cx, top, 100, PI, 2 * PI, 16)
        right = [(cx + 260 + 110 * math.cos(u), top + 220 * math.sin(u)) for u in (PI - PI / 2 * i / 12 for i in range(13))]
        left = [(cx - 260 - 110 * math.cos(u), top + 220 * math.sin(u)) for u in (PI / 2 + PI / 2 * i / 12 for i in range(13))]
        shape = [(cx - 160, top), *scoop, (cx + 160, top), *right, (cx + 250, bottom), (cx - 250, bottom), *left]
        shape = [(x, mix(bottom, y, g)) for x, y in shape]
        gone = out(t, self.out_at, .8)
        c.area(shape, blend(ACCENT, PANEL, gone))
        if gone > 0:
            for p, q in zip(shape, shape[1:] + shape[:1]): c.line([p, q], blend(PANEL, ACCENT, gone), 5)
        if g > .8: c.text(cx, 790, self.initials, 'number', 260, blend(BG, MUTED, gone * .7), 'ms')
        for x0, x1, label, s, when in ((90, 460, 'GAMES PLAYED', self.games, self.games_at), (500, 930, 'LAST GAME', self.last, self.out_at)):
            if t < when - .15: continue
            q = out(t, when - .15, .4); c.rect(x0, 990, mix(x0, x1, q), 1140, PANEL, 18)
            if q > .7:
                c.text(x0 + 30, 1032, label, 'label', 28, MUTED)
                c.text(x0 + 30, 1120, s.show(count(t, when, shot, .5)), 'number', 100, ACCENT if s is self.games else INK)
        lower(c, 'ANTHONY EDWARDS', t, a, [('This season', a), ('Off the court since', self.out_at)])


# --- 11: a balance scale: wins against losses ---

@dataclass
class Balance:
    wins: object
    losses: object
    since: object
    wins_at: float
    losses_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, say('Since {}', self.since), t, a)
        px, py, arm = 540, 470, 340
        c.area([(px, py), (px - 120, 1130), (px + 120, 1130)], PANEL); c.rect(px - 160, 1120, px + 160, 1134, LINE)
        w = self.wins.value * out(t, self.wins_at - .1, .5); l = self.losses.value * out(t, self.losses_at - .1, .5)
        tilt = .2 * (w - l) / (self.wins.value + self.losses.value) * ease(t, a, a + 2) + .012 * math.sin(t * 2.1)
        ends = ((px - arm * math.cos(tilt), py + arm * math.sin(tilt)), (px + arm * math.cos(tilt), py - arm * math.sin(tilt)))
        glow(c, list(ends), MUTED, 10); c.circle(px, py, 20, INK)
        for (ex, ey), s, n, when, color, label in ((ends[0], self.wins, w, self.wins_at, ACCENT, 'WINS'), (ends[1], self.losses, l, self.losses_at, INK, 'LOSSES')):
            pan = ey + 300
            c.line([(ex, ey), (ex - 120, pan)], QUIET, 3); c.line([(ex, ey), (ex + 120, pan)], QUIET, 3)
            c.area([(ex - 140, pan), (ex + 140, pan), *arc(ex, pan, 140, 0, -PI, 20)[1:-1]], LINE)
            for k in range(math.floor(n)): c.rect(ex - 70, pan - 16 * (k + 1), ex + 70, pan - 16 * k - 3, blend(BG, color, .55 + .45 * (k % 2)), 7)
            if t >= when - .1:
                c.text(ex, 1075, s.show(count(t, when, shot, .5)), 'number', 160, color, 'ms')
                c.text(ex, 1118, label, 'label', 30, MUTED, 'ms')
        lower(c, 'WITHOUT EDWARDS', t, a)


# --- 12: two trading cards flip in ---

@dataclass
class Cards:
    cards: tuple                # (initials, first, last, stat, when, colour, centre x)
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Points per game · 2026-27', t, a)
        for i, (ini, first, last, s, when, color, cx) in enumerate(self.cards):
            cy = 690 + 10 * math.sin(t * 1.3 + i * 2); flip = when - .25
            if t < flip + .15:                                   # face down until the name, then it turns over
                deal = out(t, a - .4 + .12 * i, .5); hw = 185 * (1 - sat((t - flip) / .15)); y = cy + 500 * (1 - deal)
                c.rect(cx - hw, y - 290, cx + hw, y + 290, blend(BG, color, .28), 24)
                hatch(c, cx - hw + 20, y - 270, cx + hw - 20, y + 270, blend(BG, color, .5), t, 30, 4, 30)
                continue
            g = out(t, flip + .15, .3); hw = 185 * g
            x0, x1, y0, y1 = cx - hw, cx + hw, cy - 290, cy + 290
            c.rect(x0 - 8, y0 - 8, x1 + 8, y1 + 8, blend(BG, color, .35), 30); c.rect(x0, y0, x1, y1, PANEL, 24)
            c.rect(x0, y0, x1, y0 + 230, color, 24, (True, True, False, False))
            sx = x0 + ((t - when) * 300 + i * 200) % (2 * hw + 300) - 150
            if x0 < sx and sx + 30 < x1: slant(c, sx - 60, y0, sx - 30, y0 + 230, blend(color, INK, .35))
            if g > .85:
                person(c, cx, y0 + 160, 120, blend(color, BG, .55))
                c.text(cx, y0 + 300, first.upper(), 'label', 36, MUTED, 'ms')
                c.text(cx, y0 + 380, last.upper(), 'number', 84, INK, 'ms', fit=320)
                c.text(cx, y0 + 530, s.show(count(t, when, shot, .5)), 'number', 150, color, 'ms')
                c.text(cx, y0 + 568, 'PPG', 'label', 28, MUTED, 'ms')
                c.text(x1 - 26, y0 + 56, ini, 'number', 56, BG, 'rs')
        lower(c, 'HELLA DEEP', t, a, 'Scorers carrying the load')


# --- 13: the scorers stacked into one tower, a block a player ---

@dataclass
class Tower:
    rows: tuple                 # (name, stat), bottom first
    count: object
    lit: str
    lit_at: float
    note: object
    note_at: float
    extra: str
    extra_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'The supporting cast', t, a)
        base = 1130; k = 820 / sum(s.value for _, s in self.rows); y = base
        for i, (name, s) in enumerate(self.rows):
            h = k * s.value; when = a - .45 + .1 * i; y0, y1 = y - h, y; y -= h
            if t < when: continue
            g = out(t, when, .45); drop = 260 * (1 - g); lit = name == self.lit and t >= self.lit_at
            color = ACCENT if lit else blend(BG, ACCENT, .3 + .25 * (i % 2))
            if lit: c.rect(110, y0 + 2 - drop - 10, 430, y1 - 2 - drop + 10, blend(BG, ACCENT, .35), 10)
            c.rect(120, y0 + 3 - drop, 420, y1 - 3 - drop, color, 8)
            if lit: hatch(c, 120, y0 + 3, 420, y1 - 3, blend(ACCENT, INK, .3), t, 26, 4, 40)
            if g > .6:
                ym = (y0 + y1) / 2
                c.text(460, ym + 14, name, 'label', 40, INK if lit or not self.lit_at <= t else MUTED)
                c.text(900, ym + 26, s.show(count(t, when, shot, .5)), 'number', 76, ACCENT if lit else INK, 'rs')
                if lit and t >= self.note_at:
                    q = out(t, self.note_at, .35); text = say('Career high {}', self.note); pw = c.measure(text, 'label', 26) + 30
                    c.rect(460, ym + 30, 460 + pw * q, ym + 68, ACCENT, 19)
                    if q > .8: c.text(475, ym + 58, text, 'label', 26, BG)
        lower(c, say('{} double-figure scorers', self.count).upper(), t, a,
              [('Points per game · 2026-27', a), (self.extra, self.extra_at)])


# --- 14: the season as an hourglass, a third of it run through ---

@dataclass
class Hourglass:
    played: object
    season: object
    swap_at: float              # when the band turns to the "scary" line
    def draw(self, c, t, shot):
        a = shot.start; tag(c, "It's only December", t, a)
        cx, top, neck, bot, hw = 330, 330, 720, 1110, 230
        f = self.played.value / self.season.value * out(t, a, 1.2); H = bot - neck
        s = H * math.sqrt(1 - f); yt = neck - s; wt = hw * s / H                    # sand left above, a triangle on its tip
        c.area([(cx - wt, yt), (cx + wt, yt), (cx, neck)], blend(BG, ACCENT, .45))
        yb = neck + H * math.sqrt(1 - f); wb = hw * (yb - neck) / H                   # sand run through, the bulb below the line
        c.area([(cx - hw, bot), (cx + hw, bot), (cx + wb, yb), (cx - wb, yb)], ACCENT)
        dashes(c, cx, neck, cx, yb, ACCENT, t, 14, 10, 6, 160)
        frame = [(cx - hw, top), (cx + hw, top), (cx + 8, neck), (cx + hw, bot), (cx - hw, bot), (cx - 8, neck), (cx - hw, top)]
        glow(c, frame, MUTED, 5)
        c.rect(cx - hw - 30, top - 26, cx + hw + 30, top, PANEL, 8); c.rect(cx - hw - 30, bot, cx + hw + 30, bot + 26, PANEL, 8)
        c.text(620, 760, self.played.show(count(t, a, shot, 1.0)), 'number', 320, ACCENT)
        c.text(620, 830, say('of {} games', self.season), 'label', 42, INK)
        c.text(620, 885, 'played so far', 'label', 34, MUTED)
        swap = t >= self.swap_at
        lower(c, 'EDWARDS BACK = SCARY' if swap else 'A SMALL SAMPLE', t, self.swap_at if swap else a)


# --- 15: the question in a speech bubble, and the comment box under it ---

@dataclass
class Ask:
    lines: tuple                # (text, when, colour, size)
    prompt: str
    prompt_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Minnesota · 2026-27', t, a)
        g = out(t, a - .1, .5); x0, y0, x1, y1 = 90, 320, 990, 860
        yb = mix(y1, y0, g)
        c.rect(x0, yb, x1, y1, PANEL, 48)
        if g > .9: c.area([(220, y1 - 2), (330, y1 - 2), (200, y1 + 90)], PANEL)
        shown = [l for l in self.lines if t >= l[1]]
        if not shown and g > .9:
            for k in range(3): c.circle(460 + 80 * k, 590, 22, blend(PANEL, MUTED, .4 + .6 * max(0, math.sin(t * 6 - k * .9))))
        for i, (text, when, color, size) in enumerate(shown):
            q = out(t, when, .4); c.text(540, 560 + 200 * i + 30 * (1 - q), text, 'number', size, blend(PANEL, color, q), 'ms', fit=820)
        c.rect(90, 1000, 960, 1110, blend(BG, PANEL, .8), 55); c.circle(150, 1055, 34, QUIET)
        if t >= self.prompt_at:
            n = min(len(self.prompt), int((t - self.prompt_at) * 34) + 1); text = self.prompt[:n]
            w = c.text(205, 1070, text, 'label', 40, INK, fit=700)
            if (t * 2.2) % 1 < .55: c.rect(212 + w, 1030, 217 + w, 1080, ACCENT)
        else:
            if (t * 2.2) % 1 < .55: c.rect(212, 1030, 217, 1080, ACCENT)
        lower(c, 'YOUR CALL', t, a)
