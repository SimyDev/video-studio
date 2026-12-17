"""This film's own components (v3). An editorial poster layout: left-aligned type, full-bleed blocks, and a different
kind of picture in every shot. Gold is this season, grey the 2003-04 and 2023-24 teams, gold hatching what hasn't happened yet.
They draw on the Canvas from draw.py. Numbers only come in as stats, through stat() and say()."""
import math
from dataclasses import dataclass
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, ease, mix, out, sat
from stats import say
L, R = 60, 960


# --- small pieces ---

def kicker(c, text, t, at, color=ACCENT, y=232):
    """The small line at the top of a shot: a short rule and a few words in capitals."""
    g = out(t, at - .1, .5)
    c.rect(L, y - 21, L + 44 * g, y - 13, color)
    c.text(L + 64, y, text.upper(), 'label', 32, blend(BG, MUTED, .3 + .7 * g), fit=R - L - 64)

def hatch(c, x0, y0, x1, y1, color, t, gap=20, width=3, speed=26):
    """Diagonal lines inside a box that slide all the time."""
    if x1 - x0 < 1 or y1 - y0 < 1: return
    s = x0 + y0 - gap + (t * speed) % gap
    while s < x1 + y1:
        a, b = max(x0, s - y1), min(x1, s - y0)
        if b > a: c.line([(a, s - a), (b, s - b)], color, width)
        s += gap

def dashes(c, x0, y0, x1, y1, color, t, dash=26, gap=16, width=4, speed=40):
    """A dashed straight line whose dashes march along it."""
    n = math.hypot(x1 - x0, y1 - y0)
    if n < 1: return
    step = dash + gap; u = (t * speed) % step - step
    while u < n:
        a, b = max(0, u), min(n, u + dash)
        if b > a: c.line([(mix(x0, x1, a / n), mix(y0, y1, a / n)), (mix(x0, x1, b / n), mix(y0, y1, b / n))], color, width)
        u += step

def rise(c, x, y, text, font, size, color, t, when, anchor='ls', fit=None, lift=24):
    """Text that comes up from a little lower and out of the background."""
    if t < when: return 0
    g = out(t, when, .45)
    return c.text(x, y + lift * (1 - g), text, font, size, blend(BG, color, .25 + .75 * g), anchor, fit)


# --- 1: the question as a poster ---

@dataclass
class Poster:
    lines: tuple                # one word a line, the last on a gold block
    notes: tuple = ()           # (text, when)
    def draw(self, c, t, shot):
        top, pitch, size = 400, 215, 250
        for i, word in enumerate(self.lines):
            y = top + i * pitch; drift = 20 * (1 + math.sin(t * .9 + i * 1.7)); last = i == len(self.lines) - 1
            if last: c.rect(0, y - size * .78, 1080 * out(t, shot.start - .45, .6), y + size * .1, ACCENT)
            c.text(L + drift, y, word, 'number', size, BG if last else INK, fit=R - L - 44)
        y = top + (len(self.lines) - 1) * pitch + 140
        for i, (text, when) in enumerate(self.notes):
            if i == 0: rise(c, L, y, text, 'label', 52, INK, t, when, fit=R - L)
            elif t >= when: c.wrapped(L, y + 76 + 20 * (1 - out(t, when, .45)), text, 'plain', 42, blend(BG, MUTED, out(t, when, .4)), R - L, 2, 1.2)


# --- 2: the record as one split block ---

@dataclass
class Split:
    wins: object
    losses: object
    rate: object
    rate_at: float
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, 'Record · 2026-27', t, a)
        y0, y1 = 330, 1010; cut = 1080 * self.wins.value / (self.wins.value + self.losses.value); g = out(t, a - .05, .9)
        c.rect(0, y0, 1080, y1, PANEL); c.rect(0, y0, cut * g, y1, ACCENT)
        if g > .55:
            c.text(L, y0 + 74, 'WINS', 'label', 36, BG)
            c.text(L, y1 - 64, self.wins.show(g), 'number', 520, BG)
        c.text(R, y0 + 74, 'LOSSES', 'label', 36, MUTED, 'rs')
        c.text(R, y1 - 64, self.losses.show(g), 'number', 330, INK, 'rs')
        if t >= self.rate_at - .1:
            q = out(t, self.rate_at - .1, .8)
            w = c.text(L, 1290, say('{}%', self.rate.show(q)), 'number', 300, INK)
            c.text(L + w + 30, 1200, 'WIN RATE', 'label', 40, ACCENT)
            c.rect(L + w + 30, 1230, L + w + 30 + 300 * q, 1240, ACCENT)


# --- 3: a counter that rolls from wins so far to the pace, over a ruler of the season ---

@dataclass
class Odometer:
    now: object                 # wins so far
    goal: object                # wins on pace
    season: object              # games in a season
    roll: float
    land: float
    def draw(self, c, t, shot):
        a = shot.start; q = ease(t, self.roll, self.land); v = mix(self.now.value, self.goal.value, q)
        base, size = 800, 560
        if q <= 0: c.text(L, base, self.now.show(), 'number', size, INK)
        elif q >= 1: c.text(L, base, self.goal.show(), 'number', size, ACCENT)
        else: c.text(L, base, self.goal.at(math.floor(v)), 'number', size, blend(INK, ACCENT, q))
        kicker(c, 'If they keep this up', t, a)
        c.text(L, 880, say('Wins on an {}-game pace', self.season) if q > .5 else 'Wins so far', 'label', 44, MUTED, fit=R - L)
        x = lambda k: L + (R - L) * k / self.season.value; y = 1150
        c.rect(L, y, R, y + 4, LINE)
        for k in range(self.season.value + 1):
            h = 44 if k % 10 == 0 else 20; c.rect(x(k) - 1.5, y - h, x(k) + 1.5, y, ACCENT if k <= self.now.value else QUIET)
        c.rect(L, y + 16, x(self.now.value) * out(t, a, .6) + L * (1 - out(t, a, .6)), y + 52, ACCENT)
        c.rect(x(self.now.value), y + 16, x(v), y + 52, blend(BG, ACCENT, .18)); hatch(c, x(self.now.value), y + 16, x(v), y + 52, ACCENT, t, 14, 3)
        c.area([(x(v) - 16, y - 92), (x(v) + 16, y - 92), (x(v), y - 62)], INK)
        c.text(L, y + 104, say('{} so far', self.now), 'label', 34, ACCENT)
        c.text(R, y + 104, say('{} games', self.season), 'label', 34, MUTED, 'rs')


# --- 4: the season as a tank of water: this season's pace against the record and 2023-24 ---

@dataclass
class Tank:
    pace: object
    record: object
    last: object
    head_at: float
    record_at: float
    last_at: float
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, 'Wins in a season', t, a)
        rise(c, L, 370, 'FRANCHISE RECORD?', 'number', 128, INK, t, self.head_at, fit=R - L)
        bottom, k = 1370, 810 / self.pace.value; lvl = lambda v: bottom - v * k
        g = out(t, a + .1, 1.8); top = lvl(self.pace.value * g)
        wave = lambda x: top + 7 * math.sin(x / 85 + t * 2.4) + 3 * math.sin(x / 31 - t * 1.7)
        surface = [(x, wave(x)) for x in range(0, 1081, 30)]
        c.area([(0, bottom), *surface, (1080, bottom)], blend(BG, ACCENT, .14)); c.line(surface, ACCENT, 6)
        for v, when, color in ((self.record, self.record_at, INK), (self.last, self.last_at, SECOND)):
            if t >= when: dashes(c, 0, lvl(v.value), 1080 * out(t, when, .6), lvl(v.value), color, t, 22, 14, 4, 30)
        rows = ((self.pace, '2026-27', 'If they keep this pace', ACCENT, a + .1),
                (self.record, '2003-04', 'Franchise record', INK, self.record_at),
                (self.last, '2023-24', 'Conference finals team', SECOND, self.last_at))
        for i, (s, season, small, color, when) in enumerate(rows):
            y = 880 + i * 200
            if t < when: continue
            q = out(t, when, .7) if i else g
            if i == 0: c.line([(L + x, y - 128 + 5 * math.sin(x / 11 + t * 2.4)) for x in range(0, 71, 7)], color, 6)
            else: dashes(c, L, y - 128, L + 70, y - 128, color, 0, 22, 14, 4, 0)
            rise(c, L + 96, y - 112, season, 'label', 42, color, t, when)
            rise(c, L + 96, y - 62, small, 'plain', 32, MUTED, t, when)
            c.text(R, y, s.show(q), 'number', 200, color, 'rs')


# --- 5: banners hanging from a rafter ---

@dataclass
class Banners:
    times: tuple                # when each of the three unrolls
    def draw(self, c, t, shot):
        kicker(c, 'Conference finals', t, shot.start)
        c.rect(0, 318, 1080, 340, PANEL)
        for i, (season, when) in enumerate(zip(('2003-04', '2023-24', '2026-27'), self.times)):
            x0 = L + i * 315; x1 = x0 + 270; xm = (x0 + x1) / 2; g = out(t, when, .8); h = 760 * g; top = 340
            if h < 2: continue
            sway = 6 * math.sin(t * 1.5 + i * 2.1); notch = min(60, h)
            shape = [(x0, top), (x1, top), (x1 + sway, top + h), (xm + sway, top + h - notch), (x0 + sway, top + h)]
            now = i == 2; color = ACCENT if now else SECOND; c.area(shape, color)
            if now:
                d = 8; c.area([(x0 + d, top), (x1 - d, top), (x1 - d + sway, top + h - d * 1.4), (xm + sway, top + h - notch - d * 1.2), (x0 + d + sway, top + h - d * 1.4)], BG)
            ink = ACCENT if now else BG; at = lambda y: xm + sway * (y - top) / 760
            if h > 330: c.text(at(450), 450, 'WEST', 'number', 112, ink, 'ms', fit=230)
            if h > 450: c.text(at(560), 560, 'FINALS' if not now else '?', 'number', 112, ink, 'ms', fit=230)
            if h > 560: c.rect(at(610) - 70, 606, at(610) + 70, 612, ink)
            if h > 700: c.text(at(700), 700, season, 'number', 76, ink, 'ms', fit=220)
        if t >= self.times[2]: rise(c, L, 1240, 'And now?', 'number', 120, ACCENT, t, self.times[2] + .5)


# --- 6: a ladder of thirty rungs, and the gold one climbs to the top ---

@dataclass
class Ladder:
    place: object               # the rank
    rating: object              # defensive rating
    at: float                   # when the gold rung reaches the top
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, 'Defense · NBA rank', t, a)
        rise(c, L, 380, 'NOT BY LUCK', 'number', 130, INK, t, a - .1)
        x0, x1, top, pitch, n = 720, 960, 300, 34, 30
        for i in range(1, n):
            wave = .5 + .5 * math.sin(t * 3.2 - i * .45); c.rect(x0, top + i * pitch, x1, top + i * pitch + 22, blend(PANEL, QUIET, .25 + .55 * wave), 4)
        y = mix(top + (n - 1) * pitch, top, ease(t, a + .2, self.at))
        c.rect(x0 - 8, y - 4, x1, y + 26, ACCENT, 5); c.text(x0 - 24, y + 22, 'MIN', 'label', 32, ACCENT, 'rs')
        if t >= self.at - .15:
            g = out(t, self.at - .15, .5)
            c.text(L, 920 + 40 * (1 - g), self.place.show(), 'number', 560, blend(BG, ACCENT, g))
            rise(c, L, 1020, say('Defensive rating {}', self.rating), 'label', 44, INK, t, self.at + .2, fit=600)
            rise(c, L, 1084, 'Best in the NBA', 'plain', 40, MUTED, t, self.at + .4, fit=600)


# --- 7: margins as dimension lines ---

@dataclass
class Calipers:
    rows: tuple                 # (season, stat, colour, when)
    def draw(self, c, t, shot):
        kicker(c, 'Point margin per game', t, shot.start)
        most = max(s.value for _, s, _, _ in self.rows); k = (R - L) / most
        for i, (season, s, color, when) in enumerate(self.rows):
            y = 650 + i * 480
            if t < when - .1: continue
            g = out(t, when - .1, .8); w = k * s.value * g
            rise(c, L, y - 220, season, 'label', 42, color, t, when - .1)
            wide = c.text(L, y, s.show(g), 'number', 270, INK)
            c.text(L + wide + 26, y - 12, 'points a game', 'label', 36, MUTED)
            cy = y + 80
            if w > 30:
                c.rect(L, cy - 34, L + 5, cy + 34, color); c.rect(L + w - 5, cy - 34, L + w, cy + 34, color)
                c.area([(L + 6, cy), (L + 30, cy - 13), (L + 30, cy + 13)], color); c.area([(L + w - 6, cy), (L + w - 30, cy - 13), (L + w - 30, cy + 13)], color)
                dashes(c, L + 34, cy, L + w - 34, cy, color, t, 28, 28, 7, 40)


# --- 8: a rubber stamp for the 2023-24 defense ---

@dataclass
class Stamp:
    place: object
    margin: object
    stamp_at: float
    margin_at: float
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, 'The 2023-24 team', t, a, SECOND)
        cx, cy, hw, hh = 510, 640, 420, 230
        if t < self.stamp_at:
            c.text(cx, cy + 110, '2023-24', 'number', 330, blend(BG, SECOND, .35 + .3 * out(t, a, .6)), 'ms', fit=820)
        else:
            s = 1 + .1 * (1 - out(t, self.stamp_at, .3)); x0, y0, x1, y1 = cx - hw * s, cy - hh * s, cx + hw * s, cy + hh * s
            for p, q in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))): dashes(c, *p, *q, SECOND, t, 30, 12, 10, 30)
            d = 26 * s; c.rect(x0 + d, y0 + d, x1 - d, y0 + d + 3, SECOND); c.rect(x0 + d, y1 - d - 3, x1 - d, y1 - d, SECOND)
            c.rect(x0 + d, y0 + d, x0 + d + 3, y1 - d, SECOND); c.rect(x1 - d - 3, y0 + d, x1 - d, y1 - d, SECOND)
            c.text(cx, cy + 70 * s, say('{} DEFENSE', self.place), 'number', 250 * s, INK, 'ms', fit=680 * s)
            c.text(cx, cy + 150 * s, "THE LEAGUE'S BEST · 2023-24", 'label', 36 * s, SECOND, 'ms', fit=680 * s)
        if t >= self.margin_at - .1:
            g = out(t, self.margin_at - .1, .7)
            w = c.text(L, 1230, say('+{}', self.margin.show(g)), 'number', 300, INK)
            rise(c, L + w + 30, 1150, 'points a game', 'label', 40, MUTED, t, self.margin_at)
            rise(c, L + w + 30, 1206, 'winning margin', 'label', 40, SECOND, t, self.margin_at + .1)


# --- 9: the three margins, each set as big as it is ---

@dataclass
class TypeScale:
    rows: tuple                 # (season, stat, colour), biggest first
    at: float
    def draw(self, c, t, shot):
        kicker(c, 'Margin per game · best Wolves seasons', t, shot.start)
        most = self.rows[0][1].value; y = 330
        for i, (season, s, color) in enumerate(self.rows):
            size = 46 * s.value; y += size * .7 + 40; when = self.at + (len(self.rows) - 1 - i) * .3
            if t >= when:
                g = out(t, when, .6)
                w = c.text(L, y, s.show(g), 'number', size, color if i == 0 else MUTED)
                rise(c, L + w + 30, y - 10, season, 'label', 42, color, t, when)
                c.rect(L, y + 24, L + (R - L) * s.value / most * g, y + 38, color)
                if i == 0 and g >= 1:
                    x = L + ((t * 520) % 1400) - 200
                    if L < x + 90 and x < R: c.rect(max(L, x), y + 24, min(R, x + 90), y + 38, blend(ACCENT, INK, .7))
            y += 60


# --- 10: Edwards, his games and the page of the calendar he last played on ---

@dataclass
class Calendar:
    games: object
    team_games: object
    last: object
    games_at: float
    page_at: float
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, 'Minnesota · Guard', t, a)
        rise(c, L, 420, 'ANTHONY', 'number', 190, INK, t, a - .1)
        rise(c, L, 580, 'EDWARDS', 'number', 190, INK, t, a + .05)
        c.rect(700, 520, R, 580, PANEL, 30); beat = (t - a) % 1.3 / 1.3
        c.circle(734, 550, 12 + 30 * beat, ring=blend(ACCENT, PANEL, beat), width=4); c.circle(734, 550, 10, ACCENT)
        c.text(760, 562, 'SIDELINED', 'label', 30, INK, fit=180)
        c.text(L, 760, 'GAMES PLAYED', 'label', 34, MUTED)
        if t >= self.games_at - .1:
            c.text(L, 1100, self.games.show(out(t, self.games_at - .1, .5)), 'number', 420, ACCENT)
            rise(c, L, 1170, 'this season', 'label', 40, MUTED, t, self.games_at + .2)
        g = out(t, self.page_at - .1, .7); x0, x1, y0 = 540, 920, 700; h = 500 * g
        if h > 4:
            c.rect(x0, y0, x1, y0 + h, PANEL, 20); c.rect(x0, y0, x1, y0 + min(h, 96), ACCENT, 20, (True, True, False, False))
            for x in (630, 830): c.circle(x, y0, 16, INK); c.circle(x, y0, 7, BG)
            if h > 90: c.text((x0 + x1) / 2, y0 + 64, 'LAST GAME', 'label', 34, BG, 'ms')
            if h > 360: c.text((x0 + x1) / 2, y0 + 320, self.last.show(), 'number', 170, INK, 'ms', fit=320)
            if h > 470: c.text((x0 + x1) / 2, y0 + 430, 'Out since', 'plain', 32, MUTED, 'ms')


# --- 11: an arena scoreboard with chasing lights ---

@dataclass
class Board:
    wins: object
    losses: object
    since: object               # the date of his last game
    wins_at: float
    losses_at: float
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, 'Without Edwards', t, a)
        rise(c, L, 370, say('SINCE {}', self.since), 'number', 130, INK, t, a - .1, fit=R - L)
        x0, y0, x1, y1 = L, 430, R, 1240; c.rect(x0, y0, x1, y1, PANEL, 26)
        spots = [(x, y0 + 24) for x in range(x0 + 40, x1 - 20, 44)] + [(x1 - 24, y) for y in range(y0 + 66, y1 - 20, 44)]
        spots += [(x, y1 - 24) for x in range(x1 - 40, x0 + 20, -44)] + [(x0 + 24, y) for y in range(y1 - 66, y0 + 20, -44)]
        for i, (x, y) in enumerate(spots):
            on = (i - t * 14) % 6 < 2; c.circle(x, y, 7, ACCENT if on else QUIET)
        for (wx0, wx1), label, s, when, color in (((110, 490), 'WINS', self.wins, self.wins_at, ACCENT), ((530, 910), 'LOSSES', self.losses, self.losses_at, INK)):
            c.text((wx0 + wx1) / 2, 535, label, 'label', 36, MUTED, 'ms')
            c.rect(wx0, 570, wx1, 1170, BG, 14)
            if t >= when - .1:
                q = 1 if shot.end - when < .8 else out(t, when - .1, .6)          # no time left to count
                c.text((wx0 + wx1) / 2, 1030 + 30 * (1 - out(t, when - .1, .3)), s.show(q), 'number', 440, color, 'ms', fit=340)
            c.rect(wx0, 866, wx1, 874, PANEL)


# --- 12: two players, split screen ---

@dataclass
class Duo:
    left: tuple                 # (first name, last name, stat, when)
    right: tuple
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, 'Points per game · 2026-27', t, a)
        rise(c, L, 390, 'HELLA DEEP', 'number', 190, INK, t, a - .1, fit=R - L)
        for (first, last, s, when), (x0, x1), color, tx, room in ((self.left, (0, 538), ACCENT, L, 440), (self.right, (542, 1080), SECOND, 584, 350)):
            top = mix(1370, 460, out(t, a + (0 if x0 == 0 else .15), .7)); c.rect(x0, top, x1, 1370, blend(BG, color, .16))
            sx = x0 + ((t - a) * 260 + (0 if x0 == 0 else 270)) % 700 - 100
            if x0 < sx < x1 - 6: c.rect(sx, top, sx + 6, 1370, blend(BG, color, .45))          # a thin scan line, so the panel never stands still
            if t >= when - .1:
                g = 1 if shot.end - when < .8 else out(t, when - .1, .6)          # no time left to count
                rise(c, tx, 600, first.upper(), 'number', 110, color, t, when - .1, fit=room)
                rise(c, tx, 710, last.upper(), 'number', 110, INK, t, when, fit=room)
                c.text(tx, 1110, s.show(g), 'number', 380, color)
                rise(c, tx, 1180, 'points a game', 'label', 36, MUTED, t, when + .2)


# --- 13: every scorer as a row of dots, a dot a point ---

@dataclass
class Dots:
    rows: tuple                 # (name, stat)
    count: object               # how many score ten or more
    lit: str                    # the name that turns gold
    lit_at: float
    note: object                # a callout for the lit row
    note_at: float
    chip: str
    chip_at: float
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, 'Points per game · 2026-27 · a dot is a point', t, a)
        rise(c, L, 370, say('{} players scoring 10+', self.count).upper(), 'number', 120, INK, t, a - .1, fit=R - L)
        for i, (name, s) in enumerate(self.rows):
            y = 470 + i * 134; when = a + .05 + i * .14
            if t < when: continue
            g = out(t, when, .8); lit = name == self.lit and t >= self.lit_at; color = ACCENT if lit else INK
            w = c.text(L, y, name, 'label', 42, color)
            c.text(R, y + 10, s.show(g), 'number', 80, color, 'rs')
            if lit and t >= self.note_at:
                q = out(t, self.note_at, .35); px = L + w + 26; pw = c.measure(say('Career high {}', self.note), 'label', 28) + 36
                c.rect(px, y - 34, px + pw * q, y + 6, ACCENT, 20)
                if q > .8: c.text(px + 18, y - 5, say('Career high {}', self.note), 'label', 28, BG)
            shown = s.value * g
            for j in range(19):
                x = L + 17 + j * 44; cy = y + 50; c.circle(x, cy, 17, PANEL)
                part = sat(shown - j)
                if part <= 0: continue
                hue = color if not lit else blend(ACCENT, INK, .6 * max(0, math.sin(t * 5 - j * .55)))
                c.circle(x, cy, 17 * math.sqrt(part), hue)
        if t >= self.chip_at:
            q = out(t, self.chip_at, .4); w = c.measure(self.chip, 'label', 32) + 48
            c.rect(L, 1290, L + w * q, 1350, PANEL, 30)
            if q > .7: c.text(L + 24, 1331, self.chip, 'label', 32, INK)


# --- 14: the season as a tall meter, a third of it filled ---

@dataclass
class Meter:
    played: object
    season: object
    lines: tuple                # (text, when, colour, size)
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, "It's only December", t, a)
        x0, x1, y0, y1 = L, 230, 300, 1350; slot = (y1 - y0) / self.season.value; g = out(t, a, 1.0)
        c.rect(x0, y0, x1, y1, PANEL, 10); filled = y1 - slot * self.played.value * g
        hatch(c, x0 + 6, y0 + 6, x1 - 6, filled - 6, QUIET, t, 22, 3, 30)
        for k in range(math.ceil(self.played.value * g)):
            yy = y1 - (k + 1) * slot; c.rect(x0 + 6, yy + 2, x1 - 6, min(y1 - 6, yy + slot - 1), ACCENT, 2)
        c.text(300, 760, self.played.show(g), 'number', 460, ACCENT)
        c.text(300, 840, say('of {} games played', self.season), 'label', 44, MUTED, fit=660)
        for text, when, color, size, y in self.lines: rise(c, 300, y, text, 'number', size, color, t, when, fit=660)


# --- 15: the question as a poll ---

@dataclass
class Poll:
    question: str
    options: tuple              # (letter, text, when)
    ask: str
    ask_at: float
    def draw(self, c, t, shot):
        a = shot.start; kicker(c, 'Your call', t, a)
        if t >= a - .1: c.wrapped(L, 390 + 20 * (1 - out(t, a - .1, .45)), self.question, 'number', 150, INK, R - L, 2, .9)
        both = t >= self.options[-1][2]
        for i, (letter, text, when) in enumerate(self.options):
            y0 = 720 + i * 250; y1 = y0 + 200
            if t < when: continue
            g = out(t, when, .45); pick = (int((t - self.options[-1][2]) / .7) % 2 == i) if both else i == 0
            if pick: c.rect(L - 6, y0 - 6, L + (R - L) * g + 6, y1 + 6, ACCENT, 34)
            c.rect(L, y0, L + (R - L) * g, y1, PANEL, 30)
            if g > .6:
                c.circle(L + 90, (y0 + y1) / 2, 50, ACCENT if pick else INK); c.text(L + 90, (y0 + y1) / 2 + 26, letter, 'number', 76, BG, 'ms')
                c.text(L + 180, (y0 + y1) / 2 + 42, text, 'number', 120, INK, fit=R - L - 220)
        if t >= self.ask_at:
            g = out(t, self.ask_at, .4); y = 1300
            c.rect(L, y - 44, L + 64, y + 2, ACCENT, 12); c.area([(L + 12, y), (L + 30, y), (L + 10, y + 20)], ACCENT)
            w = rise(c, L + 90, y - 2, self.ask, 'label', 44, INK, t, self.ask_at, fit=R - L - 130)
            if (t * 2.5) % 1 < .5 and g >= 1: c.rect(L + 98 + w, y - 40, L + 104 + w, y + 4, ACCENT)
