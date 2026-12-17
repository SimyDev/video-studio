"""v6: a clean sports-app look. Every shot is the same frame: story-style progress segments at the top, a kicker with a
live dot, one big headline, and one chart on a rounded card. The charts are real charts (a pie, a projection line,
columns, a dumbbell chart, ranked bars, a leaderboard, a season bar), drawn only with the canvas from draw.py.
Numbers only come in as stats."""
import math
from dataclasses import dataclass
from typing import Optional
import kit
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, ease, mix, out, sat
from stats import say

CARD = (60, 560, 960, 1370)          # the chart card: under the headline, above the source line
L, R = 110, 910                      # inside the card
LIGHT = blend(PANEL, ACCENT, .42)    # this season, not played yet
DARK = '#10161D'                     # type on a green or grey fill
BALL, SEAM = '#D9772B', '#3A2414'    # a basketball as it looks


# --- small helpers ---------------------------------------------------------------------------------------------------

def pulse(c, x, y, r, t, color, period=1.4, bg=PANEL):
    beat = t % period / period
    c.circle(x, y, r + min(r * 1.4, 36) * beat, ring=blend(color, bg, beat), width=5)

def dashed(c, x0, y0, x1, y1, color, width=4, dash=18, gap=12, shift=0.):
    n = math.hypot(x1 - x0, y1 - y0)
    if n < 1: return
    ux, uy = (x1 - x0) / n, (y1 - y0) / n; s = -(shift % (dash + gap))
    while s < n:
        a, b = max(0, s), min(n, s + dash)
        if b > a: c.line([(x0 + ux * a, y0 + uy * a), (x0 + ux * b, y0 + uy * b)], color, width)
        s += dash + gap

def outline(c, x0, y0, x1, y1, color, t, width=4):
    for a, b, p, q in (((x0, y0), (x1, y0), 0, 0), ((x1, y0), (x1, y1), 0, 0), ((x1, y1), (x0, y1), 0, 0), ((x0, y1), (x0, y0), 0, 0)):
        dashed(c, *a, *b, color, width, 16, 12, t * 30)

def bands(c, x0, y0, x1, y1, a, b, t, size=26, speed=36):
    """Stripes that scroll upwards: a part of the season that is still to come."""
    if x1 - x0 < 1 or y1 - y0 < 1: return
    c.rect(x0, y0, x1, y1, a); off = (t * speed) % size; y = y0 - size + (size - off)
    while y < y1:
        c.rect(x0, max(y0, y), x1, min(y1, y + size / 2), b); y += size

def sector(c, cx, cy, r, a0, a1, fill):
    n = max(2, int(abs(a1 - a0) / .04))
    c.area([(cx, cy), *[(cx + r * math.sin(mix(a0, a1, k / n)), cy - r * math.cos(mix(a0, a1, k / n))) for k in range(n + 1)]], fill)

def chip(c, x, y, text, fill, ink=DARK, size=30, anchor='l'):
    """A rounded pill with a short text. y is the middle."""
    w = c.measure(text, 'label', size) + size * 1.2; x0 = x if anchor == 'l' else x - w if anchor == 'r' else x - w / 2
    c.rect(x0, y - size * .85, x0 + w, y + size * .85, fill, size)
    c.text(x0 + w / 2, y + size * .36, text, 'label', size, ink, 'ms')
    return w

def ball(c, x, y, r, t):
    """A basketball that turns slowly."""
    c.circle(x, y, r, BALL); spin = t * .9; tilt = .35
    def pt(lat, lon):
        px, py, pz = math.cos(lat) * math.sin(lon + spin), math.sin(lat), math.cos(lat) * math.cos(lon + spin)
        py, pz = py * math.cos(tilt) - pz * math.sin(tilt), py * math.sin(tilt) + pz * math.cos(tilt)
        return (x + r * px, y - r * py), pz
    for kind in ('equator', 0., math.pi / 2):
        run = []
        for k in range(73):
            a = k / 72 * 2 * math.pi
            p, z = pt(0, a) if kind == 'equator' else pt(a, kind)
            if z > 0: run.append(p)
            elif run:
                if len(run) > 1: c.line(run, SEAM, r * .05)
                run = []
        if len(run) > 1: c.line(run, SEAM, r * .05)
    c.circle(x, y, r, ring=SEAM, width=r * .04)


# --- the frame of every shot ----------------------------------------------------------------------------------------

@dataclass
class Frame:
    """Progress segments, kicker, headline and the card. heads are (when, headline, small line); None is the cut."""
    kicker: str
    heads: tuple
    card: bool = True
    def draw(self, c, t, shot):
        names = [s.name for s in kit.shots]; i = names.index(shot.name); n = len(names); gap = 8; w = (900 - gap * (n - 1)) / n
        for k in range(n):
            x = 60 + k * (w + gap); c.rect(x, 164, x + w, 172, LINE, 4)
            fill = 1 if k < i else sat((t - shot.start) / max(.1, shot.end - shot.start)) if k == i else 0
            if fill: c.rect(x, 164, x + w * fill, 172, INK if k < i else ACCENT, 4)
        c.circle(74, 226, 9, ACCENT); pulse(c, 74, 226, 9, t, ACCENT, 1.2, BG)
        c.text(100, 237, self.kicker.upper(), 'label', 30, MUTED, fit=850)
        when, text, small = max(((shot.start - .2 if h[0] is None else h[0], *h[1:]) for h in self.heads if (h[0] is None or h[0] <= t)), key=lambda h: h[0])
        g = out(t, when, .35)
        end = c.wrapped(60 + 40 * (1 - g), 360, text.upper(), 'number', 118, blend(BG, INK, g), 900, 2, .92)
        if small: c.text(60 + 40 * (1 - g), end + 54, small, 'label', 34, blend(BG, MUTED, g), fit=900)
        if self.card:
            c.rect(*CARD, PANEL, 36)
            c.rect(CARD[0] + 36, CARD[1], CARD[0] + 36 + 160 * out(t, shot.start - .1, .5), CARD[1] + 6, ACCENT)


# --- 1 hook ---------------------------------------------------------------------------------------------------------

@dataclass
class Hook:
    insane: float
    without: float
    def draw(self, c, t, shot):
        ball(c, 510, 800, 170, t)
        if t >= self.insane:
            g = out(t, self.insane, .4); y = 1090
            c.text(L, y, 'DATA SAYS', 'label', 34, MUTED)
            c.text(L + 40 * (1 - g), y + 120, 'INSANE', 'number', 150, blend(PANEL, ACCENT, g))
            c.rect(L, y + 140, mix(L, R, out(t, self.insane + .1, .6)), y + 148, ACCENT)
        if t >= self.without:
            g = out(t, self.without, .4); y = 1300
            c.text(L, y, 'Their best player', 'label', 40, blend(PANEL, INK, g))
            chip(c, R - 20 * (1 - g), y - 14, 'OUT', INK, DARK, 32, 'r')


# --- 2 record -------------------------------------------------------------------------------------------------------

@dataclass
class Pie:
    """A slice for every game: wins green, losses grey. On the win rate the wins come out of the pie."""
    wins: object
    losses: object
    pct: object
    pct_at: float
    def draw(self, c, t, shot):
        w, l = int(self.wins.value), int(self.losses.value); n = w + l; cx, cy, r = 510, 820, 215; step = 2 * math.pi / n
        pop = out(t, self.pct_at, .4); mid = w * step / 2; dx, dy = 22 * pop * math.sin(mid), -22 * pop * math.cos(mid)
        for k in range(n):
            g = out(t, shot.start + .05 + k * .05, .25)
            if g <= 0: continue
            win = k < w; ox, oy = (dx, dy) if win else (0, 0); rr = r * (.6 + .4 * g)
            sector(c, cx + ox, cy + oy, rr, k * step, (k + 1) * step, ACCENT if win else QUIET)
            for a in (k * step, (k + 1) * step):
                c.line([(cx + ox, cy + oy), (cx + ox + rr * math.sin(a), cy + oy - rr * math.cos(a))], PANEL, 4)
        pulse(c, cx, cy, r, t, ACCENT if t >= self.pct_at else QUIET, 1.8)
        c.text(510, 1185, say('{}-{}', self.wins.show(out(t, shot.start, 1.3)), self.losses.show(out(t, shot.start + .9, .5))), 'number', 190, INK, 'ms')
        c.text(400, 1235, 'WINS', 'label', 28, ACCENT, 'ms'); c.text(625, 1235, 'LOSSES', 'label', 28, MUTED, 'ms')
        if t >= self.pct_at:
            g = out(t, self.pct_at, .4)
            c.text(510, 1320 + 20 * (1 - g), say('{}% win rate', self.pct), 'label', 50, blend(PANEL, INK, g), 'ms')


# --- 3 pace ---------------------------------------------------------------------------------------------------------

@dataclass
class Projection:
    """Wins against games played: the line so far, then a dashed line on the same pace to the last game."""
    wins: object
    games: object
    pace: object
    season: object
    keep: float
    land: float
    def draw(self, c, t, shot):
        x0, x1, y0, y1 = 170, 860, 700, 1240; most = self.season.value
        X = lambda g: mix(x0, x1, g / most); Y = lambda w: mix(y1, y0, w / most)
        for k in range(1, 5): c.rect(x0, Y(most * k / 4) - 1, x1, Y(most * k / 4) + 1, LINE)
        c.rect(x0 - 2, y0, x0 + 2, y1, QUIET); c.rect(x0, y1 - 2, x1, y1 + 2, QUIET)
        c.text(x0, y0 - 30, 'Wins', 'label', 30, MUTED); c.text(x1, y1 + 100, 'Games played', 'label', 30, MUTED, 'rs')
        g = ease(t, shot.start, shot.start + .9); gx, gy = self.games.value * g, self.wins.value * g
        c.line([(X(0), Y(0)), (X(gx), Y(gy))], ACCENT, 10)
        c.circle(X(gx), Y(gy), 15, ACCENT)
        if g >= 1:
            c.text(X(self.games.value) - 26, Y(self.wins.value) - 10, say('{} wins', self.wins), 'label', 34, INK, 'rs')
            c.rect(X(self.games.value) - 1, Y(self.wins.value) + 20, X(self.games.value) + 1, y1, QUIET)
            c.text(X(self.games.value), y1 + 50, say('Game {}', self.games), 'label', 30, MUTED, 'ms')
        if t >= self.keep:
            u = sat((t - self.keep) / max(.3, self.land - self.keep)); u = 1 - (1 - u) ** 2
            px, py = mix(self.games.value, most, u), mix(self.wins.value, self.pace.value, u)
            dashed(c, X(self.games.value), Y(self.wins.value), X(px), Y(py), LIGHT, 8, 22, 14, -t * 40)
            c.circle(X(px), Y(py), 18, PANEL); c.circle(X(px), Y(py), 13, ACCENT)
            c.text(X(px) - 10, Y(py) - 40, self.pace.show(u), 'number', 150, ACCENT, 'rs')
            c.text(X(px) - 14, Y(py) + 14, 'WIN PACE', 'label', 28, MUTED, 'rs')
            if u >= 1:
                pulse(c, X(px), Y(py), 13, t, ACCENT)
                c.text(X(most), y1 + 50, say('Game {}', self.season), 'label', 30, MUTED, 'rs')


# --- 4 history ------------------------------------------------------------------------------------------------------

@dataclass
class Columns:
    """Wins in a season: the two best Wolves seasons, and this season on pace. The franchise record is a dashed line."""
    pace: object
    so_far: object
    old: tuple          # ((season, stat, when), ...)
    record_at: float
    def draw(self, c, t, shot):
        base, top = 1240, 700; most = self.pace.value * 1.08; H = lambda v: mix(base, top, v / most); w = 200
        xs = (230, 510, 790)
        c.rect(L, base, R, base + 3, QUIET)
        for (season, s, when), x in zip(self.old, xs[:2]):
            c.text(x, base + 50, season, 'label', 34, INK if t >= when else MUTED, 'ms')
            if t < when: outline(c, x - w / 2, H(s.value * .5), x + w / 2, base, LINE, t); continue
            g = out(t, when, .7); y = mix(base, H(s.value), g)
            c.rect(x - w / 2, y, x + w / 2, base, SECOND, 14, (True, True, False, False))
            c.text(x, y + 90, s.show(g), 'number', 96, DARK, 'ms')
        x = xs[2]; g = out(t, shot.start + .1, 1.0); y = mix(base, H(self.pace.value), g); ys = mix(base, H(self.so_far.value), g)
        bands(c, x - w / 2, y, x + w / 2, ys, LIGHT, blend(PANEL, ACCENT, .62), t)
        c.rect(x - w / 2, ys, x + w / 2, base, ACCENT)
        c.text(x, y + 150, self.pace.show(g), 'number', 96, DARK, 'ms')
        c.text(x, y + 184, 'PACE', 'label', 26, DARK, 'ms')
        c.text(x, base - 24, 'SO FAR', 'label', 26, DARK, 'ms')
        c.text(x, base + 50, '2026-27', 'label', 34, ACCENT, 'ms')
        if t >= self.record_at:
            rec = max(s.value for _, s, _ in self.old); yr = H(rec); q = out(t, self.record_at, .8)
            dashed(c, L, yr, mix(L, R, q), yr, INK, 4, 16, 10)
            c.text(L, yr - 18, 'FRANCHISE RECORD', 'label', 26, INK)
            if q >= 1: pulse(c, x, y, 10, t, ACCENT)


# --- 5 finals -------------------------------------------------------------------------------------------------------

@dataclass
class Timeline:
    """Seasons on a line from 2004 to now. A pin for every trip to the West finals, and a question mark for this one."""
    first: float
    second: float
    link: float
    def draw(self, c, t, shot):
        y = 1110; X = lambda year: mix(150, 870, (year - 2004) / 23)
        c.rect(L, y - 3, R, y + 3, QUIET)
        for k in range(24): c.circle(X(2004 + k), y, 5, QUIET)
        run = (t - shot.start) * .22 % 1; c.circle(mix(L, R, run), y, 9, INK)
        for year, season, when, x0 in ((2004, '2003-04', self.first, L), (2024, '2023-24', self.second, R - 330)):
            c.circle(X(year), y, 16, SECOND if t >= when else QUIET)
            c.text(X(year), y + 66, season, 'label', 32, INK if t >= when else MUTED, 'ms')
            if t < when: continue
            g = out(t, when, .5); lift = 40 * (1 - g)
            c.rect(X(year) - 2, 940 + lift, X(year) + 2, y - 16, SECOND)
            c.rect(x0, 760 + lift, x0 + 330, 940 + lift, SECOND, 22)
            c.text(x0 + 30, 815 + lift, 'CONFERENCE', 'label', 28, DARK)
            c.text(x0 + 30, 905 + lift, 'WEST FINALS', 'number', 84, DARK, fit=270)
        c.circle(X(2027), y, 22, ACCENT); pulse(c, X(2027), y, 22, t, ACCENT)
        c.text(X(2027), y - 56, '2026-27', 'label', 32, ACCENT, 'ms')
        c.text(X(2027), y + 15, '?', 'number', 44, DARK, 'ms')
        if t >= self.link:
            q = out(t, self.link, .8); n = 40; a, b = X(2004), X(2024)
            pts = [(mix(a, b, k / n), 740 - 110 * math.sin(math.pi * k / n)) for k in range(int(n * q) + 1)]
            if len(pts) > 1: c.line(pts, INK, 5)
            if q >= 1: c.text((a + b) / 2, 715, 'BOTH WENT THERE', 'label', 30, INK, 'ms')


# --- 6 defense ------------------------------------------------------------------------------------------------------

@dataclass
class League:
    """A tile for every team, ordered by defensive rating. Minnesota's tile moves to its place, `rank`."""
    rank: object
    rating: object
    at: float
    teams: int = 30
    start_slot: int = 15
    def draw(self, c, t, shot):
        cols, rows = 6, 5; gx, gy = 18, 18; x0, y0 = L, 690; w = (R - L - gx * (cols - 1)) / cols; h = 84
        pos = lambda k: (x0 + k % cols * (w + gx), y0 + k // cols * (h + gy))
        c.text(L, 650, 'Every team, by defensive rating', 'label', 30, MUTED)
        q = ease(t, self.at, self.at + .6); goal = int(self.rank.value) - 1
        for k in range(rows * cols):
            g = out(t, shot.start + .02 * k, .3)
            if g <= 0: continue
            if k == self.start_slot: continue
            slot = self.start_slot if k == goal else k
            (ax, ay), (bx, by) = pos(k), pos(slot); x, y = mix(ax, bx, q), mix(ay, by, q)
            shine = .5 + .5 * math.sin(t * 3 - k * .45)
            c.rect(x, y + 20 * (1 - g), x + w, y + h, blend(QUIET, LINE, .3 + .5 * shine * (1 - q)), 14)
        (ax, ay), (bx, by) = pos(self.start_slot), pos(goal); x, y = mix(ax, bx, q), mix(ay, by, q)
        c.rect(x, y, x + w, y + h, ACCENT, 14)
        if q >= 1:
            c.text(x + w / 2, y + h - 18, self.rank.show(), 'number', 66, DARK, 'ms'); pulse(c, x + w / 2, y + h / 2, 40, t, ACCENT)
            g = out(t, self.at + .5, .5)
            c.text(L, 1300, 'DEFENSIVE RATING', 'label', 34, MUTED)
            c.text(R, 1310, self.rating.show(g), 'number', 120, INK, 'rs')


# --- 7, 8 margins ---------------------------------------------------------------------------------------------------

@dataclass
class Dumbbell:
    """Points scored and allowed a game, for each season. The bar between them is the margin."""
    rows: tuple          # ((season, scored, allowed, margin, colour, when), ...)
    badge: Optional[tuple] = None        # (row number, text, when)
    lo: float = 85
    hi: float = 120
    def draw(self, c, t, shot):
        X = lambda v: mix(330, 890, (v - self.lo) / (self.hi - self.lo))
        c.circle(L + 14, 650, 12, ring=INK, width=4); c.text(L + 40, 661, 'Allowed', 'label', 30, MUTED)
        c.circle(L + 220, 650, 13, INK); c.text(L + 246, 661, 'Scored', 'label', 30, MUTED)
        last = max((r[5] for r in self.rows if r[5] <= t), default=None)
        for i, (season, scored, allowed, margin, color, when) in enumerate(self.rows):
            y = 850 + i * 185
            c.rect(330, y - 2, 890, y + 2, LINE)
            c.text(L, y + 12, season, 'label', 38, INK if t >= when else QUIET)
            if t < when: continue
            g = out(t, when, .8); a = X(allowed.value); b = mix(a, X(scored.value), g)
            c.rect(a, y - 12, b, y + 12, color, 12)
            c.circle(a, y, 20, PANEL, ring=INK, width=5); c.circle(b, y, 21, color)
            c.text((a + b) / 2, y - 44, say('+{}', margin.show(g)), 'number', 84, color, 'ms')
            c.text(a, y + 60, allowed.show(), 'label', 26, MUTED, 'ms'); c.text(X(scored.value), y + 60, scored.show(), 'label', 26, MUTED, 'ms')
            if when == last and g >= 1: pulse(c, b, y, 21, t, color)
        if self.badge and t >= self.badge[2]:
            i, text, when = self.badge; y = 850 + i * 185; g = out(t, when, .4)
            chip(c, L - 10 * (1 - g), y + 58, text, SECOND, DARK, 24)


# --- 9 never --------------------------------------------------------------------------------------------------------

@dataclass
class Ranked:
    """The three margins side by side from zero, biggest first. A dashed line marks the best before this season."""
    rows: tuple          # ((season, stat, colour), ...), biggest first
    mark_at: float
    def draw(self, c, t, shot):
        most = max(s.value for _, s, _ in self.rows) * 1.2; W = lambda v: (R - 150 - L) * v / most
        for i, (season, s, color) in enumerate(self.rows):
            y = 700 + i * 200; g = out(t, shot.start + .1 + i * .25, .7)
            c.text(L, y, season, 'label', 36, INK if i == 0 else MUTED)
            c.rect(L, y + 24, L + W(s.value) * g, y + 124, color, 16, (False, True, True, False))
            c.text(L + W(s.value) * g + 24, y + 112, s.show(g), 'number', 110, INK if i == 0 else MUTED)
        if t >= self.mark_at:
            before = max(s.value for _, s, _ in self.rows[1:]); x = L + W(before); q = out(t, self.mark_at, .6)
            dashed(c, x, 690, x, mix(690, 1030, q), INK, 4, 14, 10)
            c.text(x + 16, 690, 'BEST BEFORE THIS SEASON', 'label', 26, INK)
            if q >= 1:
                c.rect(x, 724, L + W(self.rows[0][1].value), 824, blend(ACCENT, '#FFFFFF', .25 + .2 * math.sin(t * 4)), 0, None)
                pulse(c, L + W(self.rows[0][1].value), 774, 14, t, ACCENT)


# --- 10 Edwards -----------------------------------------------------------------------------------------------------

@dataclass
class Player:
    """A player without a photo: initials on a disc, two tiles and a strip with a box for every game of the season."""
    name: str
    initials: str
    games: object
    last: object
    season_games: object
    games_at: float
    last_at: float
    def draw(self, c, t, shot):
        c.circle(225, 730, 105, ACCENT); pulse(c, 225, 730, 105, t, ACCENT, 2.0)
        c.text(225, 772, self.initials, 'number', 120, DARK, 'ms')
        end = c.wrapped(370, 715, self.name.upper(), 'number', 96, INK, 540, 2, .92)
        c.text(370, end + 48, 'Minnesota · Guard', 'label', 32, MUTED)
        for x0, label, s, when in ((L, 'Games played', self.games, self.games_at), (520, 'Last game', self.last, self.last_at)):
            c.rect(x0, 890, x0 + 390, 1120, blend(PANEL, BG, .5), 22)
            c.text(x0 + 30, 945, label, 'label', 30, MUTED)
            if t >= when: g = out(t, when, .5); c.text(x0 + 30, 1085 + 20 * (1 - g), s.show(g), 'number', 140, INK, fit=330)
        n = int(self.season_games.value); played = int(self.games.value); gap = 6; w = (R - L - gap * (n - 1)) / n
        for k in range(n):
            x = L + k * (w + gap)
            if t < self.games_at:
                shine = .5 + .5 * math.sin(t * 1.6 - k * .5); c.rect(x, 1180, x + w, 1240, blend(LINE, SECOND, shine), 4)
            elif k < played: g = out(t, self.games_at + k * .06, .3); c.rect(x, 1240 - 60 * g, x + w, 1240, ACCENT, 4)
            else:
                g = out(t, self.last_at + .3 + (k - played) * .03, .3)
                c.rect(x, 1180, x + w, 1240, blend(LINE, QUIET, g), 4)
        c.text(L, 1290, 'Played', 'label', 28, ACCENT)
        if t >= self.last_at + .3: c.text(R, 1290, 'Out', 'label', 28, MUTED, 'rs')
        c.text(L, 1160, 'Every game this season', 'label', 26, MUTED)


# --- 11 since -------------------------------------------------------------------------------------------------------

@dataclass
class Split:
    """A record as two bars."""
    wins: object
    losses: object
    def draw(self, c, t, shot):
        gw, gl = out(t, shot.start, 1.0), out(t, shot.start + .5, .7)
        c.text(510, 960, say('{}-{}', self.wins.show(gw), self.losses.show(gl)), 'number', 290, INK, 'ms')
        total = self.wins.value + self.losses.value
        for i, (label, s, g, color) in enumerate((('Wins', self.wins, gw, ACCENT), ('Losses', self.losses, gl, QUIET))):
            y = 1060 + i * 130
            c.text(L, y + 30, label, 'label', 32, INK if i == 0 else MUTED)
            c.rect(L + 160, y, R, y + 56, LINE, 12)
            c.rect(L + 160, y, L + 160 + (R - L - 160) * s.value / total * g, y + 56, color, 12)
        pulse(c, L + 160 + (R - L - 160) * self.wins.value / total * gw, 1088, 10, t, ACCENT)


# --- 12 deep --------------------------------------------------------------------------------------------------------

@dataclass
class Pair:
    """Two players as columns that rise on their names."""
    players: tuple       # ((first name, last name, stat, when, colour), ...)
    def draw(self, c, t, shot):
        base = 1180; top = 720; most = max(p[2].value for p in self.players) * 1.15
        c.text(L, 650, 'Points per game', 'label', 30, MUTED)
        for (first, last, s, when, color), x in zip(self.players, (310, 710)):
            w = 220; c.text(x, base + 50, first.upper(), 'label', 30, MUTED, 'ms'); c.text(x, base + 130, last.upper(), 'number', 80, INK if t >= when else MUTED, 'ms')
            if t < when: outline(c, x - w / 2, mix(base, top, .4), x + w / 2, base, QUIET, t); continue
            g = out(t, when, .3); y = mix(base, mix(base, top, s.value / most), g)
            c.rect(x - w / 2, y, x + w / 2, base, color, 16, (True, True, False, False))
            c.text(x, y + 110, s.show(g), 'number', 120, DARK, 'ms')
            pulse(c, x, y, 8, t, color)
        c.rect(L, base, R, base + 3, QUIET)


# --- 13 scorers -----------------------------------------------------------------------------------------------------

@dataclass
class Leaders:
    """A leaderboard as bars. One row lights up, with a note under the name."""
    rows: tuple          # ((name, stat), ...), in order
    lit: str
    lit_at: float
    note: object
    note_at: float
    foot: str
    foot_at: float
    def draw(self, c, t, shot):
        most = max(s.value for _, s in self.rows) * 1.1; x0 = 350; span = 440
        c.text(L, 625, 'Points per game', 'label', 30, MUTED)
        for i, (name, s) in enumerate(self.rows):
            y = 650 + i * 108; g = out(t, shot.start - .1 + i * .08, .6); lit = name == self.lit and t >= self.lit_at
            c.text(L, y + 58, name, 'label', 38, INK if lit or t < self.lit_at else MUTED)
            c.rect(x0, y + 20, x0 + span * s.value / most * g, y + 80, ACCENT if lit else SECOND if t < self.lit_at else QUIET, 12, (False, True, True, False))
            c.text(x0 + span * s.value / most * g + 20, y + 76, s.show(g), 'number', 70, INK if lit or t < self.lit_at else MUTED)
            if lit and t >= self.note_at:
                q = out(t, self.note_at, .4); c.text(L, y + 96, say('Career high {}', self.note), 'label', 24, blend(PANEL, ACCENT, q))
            if lit: pulse(c, x0 + span * s.value / most, y + 50, 8, t, ACCENT)
        if t >= self.foot_at:
            q = out(t, self.foot_at, .4); c.text(L + 30 * (1 - q), 1335, self.foot, 'label', 32, blend(PANEL, INK, q))


# --- 14 sample ------------------------------------------------------------------------------------------------------

@dataclass
class Season:
    """The regular season as a bar of months. Filled as far as the games played; the rest is still to come."""
    games: object
    season_games: object
    back_at: float
    def draw(self, c, t, shot):
        months = ('OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR'); y0, y1 = 1020, 1140; q = self.games.value / self.season_games.value
        g = out(t, shot.start + .1, 1.4); xf = mix(L, R, q * g)
        c.text(L, 860, self.games.show(g), 'number', 260, INK)
        c.text(L + 250, 790, say('of {} games', self.season_games), 'label', 44, INK)
        c.text(L + 250, 845, 'played so far', 'label', 34, MUTED)
        if t >= self.back_at: bands(c, mix(L, R, q), y0, R, y1, LIGHT, blend(PANEL, ACCENT, .62), t)
        else: c.rect(mix(L, R, q), y0, R, y1, LINE)
        c.rect(L, y0, xf, y1, ACCENT)
        for k, m in enumerate(months):
            x = mix(L, R, k / 7)
            if k: c.rect(x - 2, y0, x + 2, y1, PANEL)
            c.text(x + (R - L) / 14, y1 + 50, m, 'label', 28, MUTED, 'ms')
        c.rect(xf - 2, y0 - 40, xf + 2, y0, INK); c.text(xf, y0 - 52, 'TODAY', 'label', 26, INK, 'ms')
        pulse(c, xf, y0 - 40, 6, t, INK)
        if t >= self.back_at:
            k = out(t, self.back_at, .4); c.circle(780, 1270, 46 * k, ACCENT)
            c.text(780, 1288, 'AE', 'number', 52 * k + 1, DARK, 'ms')
            c.text(L, 1285, 'Rest of the season', 'label', 32, blend(PANEL, INK, k))


# --- 15 ask ---------------------------------------------------------------------------------------------------------

@dataclass
class Vote:
    """Best ever or too early: a bar that can't make up its mind, and a comment to write."""
    best: float
    early: float
    tell: float
    def draw(self, c, t, shot):
        y0, y1 = 860, 1010; ga, gb = out(t, self.best, .5), out(t, self.early, .5)
        p = .5 + .09 * math.sin((t - self.early) * 2.4) * gb if gb > 0 else 1
        split = mix(L, R, p)
        if gb <= 0: outline(c, L, y0, R, y1, QUIET, t)
        if ga > 0: c.rect(L, y0, mix(L, split, ga), y1, ACCENT, 20, (True, False, False, True) if gb > 0 else None)
        if gb > 0: c.rect(mix(R, split, gb), y0, R, y1, SECOND, 20, (False, True, True, False))
        if ga > 0: c.text(L + 30, y1 - 44, 'BEST EVER', 'number', 80, DARK)
        if gb > 0: c.text(R - 30, y1 - 44, 'TOO EARLY', 'number', 80, DARK, 'rs')
        if gb > 0: c.rect(split - 4, y0 - 24, split + 4, y1 + 24, INK, 4)
        if t >= self.tell:
            q = out(t, self.tell, .4); y = 1170 + 20 * (1 - q)
            c.rect(L, y, R, y + 120, blend(PANEL, BG, .5), 26)
            c.area([(L + 60, y + 120), (L + 110, y + 120), (L + 60, y + 160)], blend(PANEL, BG, .5))
            typed = 'Tell me in the comments'[:int(sat((t - self.tell) / 1.0) * 23)]
            c.text(L + 40, y + 76, typed, 'label', 44, INK)
            if int(t * 2.5) % 2: c.rect(L + 44 + c.measure(typed, 'label', 44), y + 34, L + 48 + c.measure(typed, 'label', 44), y + 88, ACCENT)
