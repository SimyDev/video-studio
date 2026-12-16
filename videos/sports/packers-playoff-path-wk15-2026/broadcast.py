"""The charts of this film (v6): a TV broadcast package in red, white and blue on royal navy.
Slanted title plates, a red, white and blue rule, and a chart in every shot. Drawn with the Canvas only, and
every number comes in as a stat (stat or say), never typed.

Colours: red (the accent) is the Packers, blue (the second colour) is the other side. Where three teams share a
chart, the third is white (SNOW)."""
from dataclasses import dataclass
from math import cos, radians, sin, hypot
from typing import Optional
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, ease, mix, out, sat
from stats import say

RED, BLUE = ACCENT, SECOND
SNOW = '#E9EEF9'


# --- Drawing helpers ---

def slant(c, x0, y0, x1, y1, fill, k=14):
    """A parallelogram leaning right, the shape of every plate in this film."""
    if x1 - x0 < 1: return
    k = min(k, (x1 - x0) / 2); c.area([(x0 + k, y0), (x1, y0), (x1 - k, y1), (x0, y1)], fill)

def plate(c, x, y, text, size=30, fill=RED, ink=INK, g=1., font='label', pad=24):
    """A slanted label with its left edge at x and its top at y. Returns its width."""
    h = size * 1.6; w = c.measure(text, font, size) + 2 * pad
    slant(c, x, y, x + w * g, y + h, fill, h * .3)
    if g > .55: c.text(x + pad, y + h / 2 + size * .36, text, font, size, ink)
    return w

def plate_mid(c, cx, y, text, size=30, fill=RED, ink=INK, g=1., font='label', pad=24):
    w = c.measure(text, font, size) + 2 * pad; plate(c, cx - w / 2, y, text, size, fill, ink, g, font, pad)

def ring(c, cx, cy, r0, r1, a0, a1, fill):
    """A piece of a ring. Angles in degrees, clockwise from the top."""
    if a1 - a0 < .3: return
    n = max(2, int((a1 - a0) / 2.5) + 1); angles = [radians(mix(a0, a1, i / n)) for i in range(n + 1)]
    c.area([(cx + r1 * sin(a), cy - r1 * cos(a)) for a in angles] + [(cx + r0 * sin(a), cy - r0 * cos(a)) for a in reversed(angles)], fill)

def dashed(c, p, q, fill, width, dash=22, gap=14, upto=1.):
    (x0, y0), (x1, y1) = p, q; n = hypot(x1 - x0, y1 - y0); s = 0.
    while s < n * upto:
        e = min(s + dash, n * upto); c.line([(mix(x0, x1, s / n), mix(y0, y1, s / n)), (mix(x0, x1, e / n), mix(y0, y1, e / n))], fill, width); s += dash + gap

def pulse(c, x, y, r, t, since, color, period=1.1):
    """A ring that keeps spreading out from a point, from `since` on."""
    if t < since: return
    beat = (t - since) % period / period; c.circle(x, y, r + 40 * beat, ring=blend(color, BG, beat), width=5)

def token(c, x, y, r, abbr, fill, g=1.):
    """A team as a disc with its letters. No logos."""
    if g <= 0: return
    c.circle(x, y, r * g, fill)
    if g > .6: c.text(x, y + r * .25, abbr, 'number', r * .72, BG if fill in (SNOW, INK) else INK, 'ms')


# --- Shared by every shot ---

@dataclass
class Backdrop:
    """Pinstripes that drift along the top, as on a sports broadcast, so no frame is ever quite still."""
    def draw(self, c, t, shot):
        drift = t * 26 % 46
        for i in range(-1, 10):
            x = 600 + i * 46 + drift; q = min(sat((x - 600) / 90), sat((960 - x) / 90))
            if q > 0: c.line([(x, 236), (x + 30, 186)], blend(BG, LINE, q), 6)

@dataclass
class Title:
    """A red kicker plate, the headline, and the red, white and blue rule under it."""
    kicker: str
    text: str
    at: Optional[float] = None
    color: str = RED
    def draw(self, c, t, shot):
        a = shot.start if self.at is None else self.at
        plate(c, 60, 186, self.kicker.upper(), 30, self.color, g=out(t, a - .2, .4))
        h = out(t, a - .1, .5)
        c.text(60 + 40 * (1 - h), 338, self.text.upper(), 'number', 118, blend(BG, INK, h), fit=860)
        for k, col in enumerate((RED, INK, BLUE)):
            x = 60 + k * 64; c.rect(x, 360, x + 56 * out(t, a + .08 * k, .4), 368, col)

@dataclass
class From:
    """Draws a part only from a moment on, so a second chart can cut into a shot on its word."""
    part: object
    at: float
    def draw(self, c, t, shot):
        if t >= self.at: self.part.draw(c, t, shot)

@dataclass
class Snow:
    """A few flakes for the Christmas game."""
    def draw(self, c, t, shot):
        for i in range(22):
            x = 80 + (i * 389) % 880 + 14 * sin(t * 1.3 + i); y = 400 + (i * 263 + t * 70) % 960
            c.circle(x, y, 3 + i % 3, blend(BG, INK, .45))


# --- Shot by shot ---

@dataclass
class Hook:
    """The Packers' place in big numbers, beside a ladder of NFC seeds with the playoff line under the last spot."""
    place: object                   # say('{}TH', …)
    gap: object                     # a line about the gap to the last spot
    seeds: dict                     # {'SEA': rank stat, 'LAR': …, 'GB': …}. GB's rank is also the number of slots
    times: tuple                    # out, dead, yet
    def draw(self, c, t, shot):
        out_at, dead_at, yet_at = self.times; gb = self.seeds['GB']; last = self.seeds['SEA']
        c.text(60, 520, 'PACKERS IN THE NFC', 'label', 36, MUTED)
        c.text(60, 880, self.place, 'number', 380, RED, fit=470)
        c.wrapped(60, 972, self.gap, 'label', 44, INK, 470, 2)
        plate(c, 60, 1176, 'NOT DEAD', 56, INK, BG, out(t, dead_at, .3), 'number')
        plate(c, 60, 1276, 'NOT YET', 56, RED, INK, out(t, yet_at, .3), 'number')
        n = int(gb.value); x0, x1, y0 = 620, 960, 430; high = 900 / n
        where = {int(s.value): (abbr, s) for abbr, s in self.seeds.items()}
        for i in range(1, n + 1):
            y = y0 + (i - 1) * high; g = out(t, -.9 + i * .05, .4)
            fill = RED if i == gb.value else blend(PANEL, BLUE, .45) if i <= last.value else PANEL
            c.rect(x1 - (x1 - x0) * g, y + 8, x1, y + high - 8, fill, 12)
            if i in where and g > .7:
                abbr, s = where[i]; c.text(x0 + 30, y + high / 2 + 13, abbr, 'label', 36, INK)
                c.text(x1 - 24, y + high / 2 + 22, say('{}', s), 'number', 62, INK, 'rs')
        line_y = y0 + last.value * high; u = out(t, out_at, .5)
        c.rect(960 - 540 * u, line_y - 4, 960, line_y + 4, INK)
        if u > .5: c.text(420, line_y - 18, 'PLAYOFF LINE', 'label', 26, INK)
        gy = y0 + (gb.value - .5) * high; pulse(c, 600, gy, 12, t, dead_at, RED)
        if t >= dead_at: c.circle(600, gy, 12, RED)

@dataclass
class Waffle:
    """Every game played as a square: wins in red, then losses. Grouped, not in the order they were played."""
    wins: object
    losses: object
    at: float
    box: tuple = (60, 1110, 960, 1340)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; w, l = int(self.wins.value), int(self.losses.value); n = w + l; gap = 10
        side = min(90, (x1 - x0 - gap * (n - 1)) / n)
        c.text(x0, y0 + 40, say('{} WINS · {} LOSSES', self.wins, self.losses), 'label', 34, INK)
        c.text(x1, y0 + 40, 'Grouped, not in order played', 'plain', 26, MUTED, 'rs')
        for i in range(n):
            x = x0 + i * (side + gap); y = y0 + 80; g = out(t, self.at + i * .05, .3); win = i < w
            c.rect(x, y, x + side, y + side, PANEL, 8)
            if g > 0:
                s = side * g; c.rect(x + (side - s) / 2, y + (side - s) / 2, x + (side + s) / 2, y + (side + s) / 2, RED if win else BLUE, 8)
            if g > .6: c.text(x + side / 2, y + side / 2 + 15, 'W' if win else 'L', 'number', 44, INK, 'ms')

@dataclass
class Standings:
    """NFC seeds around the cut: seed, team, record and a win-rate bar, with the playoff line under the last spot.
    rows are (seed stat, name, record say, win % stat, colour)."""
    rows: list
    lit: float                      # when the team in the last spot lights up
    tag: str
    tag_at: float
    gap: tuple                      # (a's wins, b's wins, the lead, when): the lead as two bars
    at: Optional[float] = None
    def draw(self, c, t, shot):
        a = shot.start if self.at is None else self.at
        tops = [460, 740, 940]
        for i, (seed, name, record, pct, color) in enumerate(self.rows):
            y = tops[i]; g = out(t, a + i * .18, .45); high = 180
            if g <= 0: continue
            on = i == 0 and t >= self.lit
            c.rect(60, y, mix(60, 960, g), y + high, blend(PANEL, color, .3 * out(t, self.lit, .4)) if on else PANEL, 18)
            c.rect(60, y, 72, y + high * g, color)
            if g < .6: continue
            c.text(96, y + 120, say('{}', seed), 'number', 110, INK if on or i == 2 else MUTED)
            c.text(220, y + 76, name, 'label', 46, INK)
            c.text(936, y + 100, record, 'number', 96, INK, 'rs')
            u = out(t, a + .3 + i * .18, .8); c.rect(220, y + 124, 780, y + 142, blend(BG, PANEL, .6), 9)
            c.rect(220, y + 124, 220 + 560 * pct.value / 100 * u, y + 142, color, 9)
            c.text(220 + 560 * pct.value / 100 * u + 14, y + 145, pct.show(u), 'plain', 28, MUTED)
            if i == 0: plate(c, 410, y + 46, self.tag, 24, INK, BG, out(t, self.tag_at, .35))
        u = out(t, a + .4, .5); c.rect(960 - 900 * u, 698, 960, 704, INK)
        if u > .5: plate_mid(c, 510, 682, 'PLAYOFF LINE', 26, RED)
        wa, wb, lead, when = self.gap; most = max(wa.value, wb.value); g = out(t, when, .5)
        if g <= 0: return
        for k, (w, color) in enumerate(((wa, self.rows[0][4]), (wb, self.rows[2][4]))):
            y = 1170 + k * 56; c.rect(60, y, 60 + 620 * w.value / most * g, y + 40, color, 8)
            c.text(60 + 620 * w.value / most * g + 14, y + 34, say('{} WINS', w), 'label', 30, INK)
        x = 60 + 620 * wb.value / most; c.rect(x, 1160, 60 + 620, 1166, INK)
        if g > .8: c.text(60, 1340, say('Seattle is {} game ahead', lead), 'label', 34, MUTED)

@dataclass
class RecordPair:
    """Two teams' records as bars split into wins and losses, one above the other."""
    rows: list                      # (name, wins, losses, colour)
    at: float
    box: tuple = (60, 420, 960, 640)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box
        for i, (name, w, l, color) in enumerate(self.rows):
            y = y0 + i * 110; g = out(t, self.at + i * .25, .6); n = w.value + l.value; left, right = x0 + 260, x1 - 150
            if g <= 0: continue
            c.text(x0, y + 56, name, 'label', 40, INK)
            split = mix(left, right, w.value / n)
            c.rect(left, y + 20, mix(left, split, g), y + 70, color, 8, (True, False, False, True))
            c.rect(split, y + 20, mix(split, right, g), y + 70, QUIET, 8, (False, True, True, False))
            if g > .7: c.text(x1, y + 68, say('{}-{}', w, l), 'number', 72, INK, 'rs')

@dataclass
class TieBreak:
    """Who wins a two-way tie, and why."""
    team: str
    why: object
    at: float
    top_at: float
    color: str = BLUE
    box: tuple = (60, 1040, 960, 1330)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; g = out(t, self.at, .45)
        if g <= 0: return
        c.rect(x0, y0, mix(x0, x1, g), y1, PANEL, 22); c.rect(x0, y0, x0 + 12, y1, self.color)
        if g < .7: return
        plate(c, x0 + 40, y0 + 34, 'TIEBREAKER', 28, INK, BG)
        c.text(x0 + 40, y0 + 200, self.team.upper(), 'number', 130, INK)
        c.text(x0 + 40, y0 + 256, self.why, 'label', 32, MUTED, fit=800)
        h = out(t, self.top_at, .35)
        if h > 0: plate(c, x1 - 260, y0 + 110, 'ON TOP', 52, self.color, INK, h, 'number')

@dataclass
class Big:
    """One number, very big, with what it counts beside it."""
    value: object
    label: str
    sub: object
    at: float
    color: str = RED
    y: float = 820
    def draw(self, c, t, shot):
        g = out(t, self.at, .5)
        if g <= 0: return
        c.text(60, self.y + 40 * (1 - g), self.value, 'number', 400, self.color)
        x = 60 + c.measure(self.value, 'number', 400) + 50
        c.text(x, self.y - 150, self.label, 'number', 110, INK, fit=900 - x)
        c.wrapped(x, self.y - 80, self.sub, 'label', 38, MUTED, 960 - x, 2)

@dataclass
class Road:
    """The games left as stops on one line to the playoffs. Each stop turns into a W as the line passes it."""
    stops: list                     # labels
    at: float                       # the stops come up
    go: float                       # the line starts
    end: float                      # and reaches the playoffs
    y: float = 1150
    def draw(self, c, t, shot):
        n = len(self.stops); xs = [mix(150, 700, i / (n - 1)) for i in range(n)]; u = ease(t, self.go, self.end)
        tip = mix(80, 790, u); c.rect(80, self.y - 6, 790, self.y + 6, PANEL, 6); c.rect(80, self.y - 6, tip, self.y + 6, RED, 6)
        for i, (x, name) in enumerate(zip(xs, self.stops)):
            g = out(t, self.at + i * .12, .4); won = tip >= x
            if g <= 0: continue
            c.circle(x, self.y, 52 * g, RED if won else PANEL); c.circle(x, self.y, 52 * g, ring=RED if won else QUIET, width=4)
            if g > .6:
                c.text(x, self.y + 112, name, 'label', 32, INK if won else MUTED, 'ms')
                if won: c.text(x, self.y + 18, 'W', 'number', 56, INK, 'ms')
        h = out(t, self.end, .4)
        if h > 0: plate(c, 790, self.y - 34, 'PLAYOFFS', 30, INK, BG, h, pad=14)

@dataclass
class Gauntlet:
    """The four games left as a schedule that fills in one row per shot, each with the opponent's win rate,
    and the opponent of this shot as a donut of its win rate. rows are (venue, nickname, wins, losses, win %, tag)."""
    rows: list
    now: int
    at: float
    record_at: float
    def draw(self, c, t, shot):
        for i, (venue, nick, w, l, pct, tag) in enumerate(self.rows):
            y = 420 + i * 140; high = 128
            if i > self.now: c.rect(60, y, 960, y + high, blend(BG, PANEL, .55), 16); continue
            new = i == self.now; g = out(t, self.at, .45) if new else 1.
            fill = blend(PANEL, RED, .22) if new else PANEL
            c.rect(60, y, mix(60, 960, g), y + high, fill, 16); c.rect(60, y, 70, y + high, RED if new else QUIET)
            if g < .6: continue
            ink = INK if new else MUTED
            width = c.text(96, y + 56, venue, 'label', 42, ink)
            if tag: plate(c, 96 + width + 20, y + 18, tag, 22, INK, BG)
            u = out(t, self.at + .1, .7) if new else 1.; bar = 96 + 520 * pct.value / 100 * u
            c.rect(96, y + 78, 616, y + 94, blend(BG, PANEL, .5), 8); c.rect(96, y + 78, bar, y + 94, BLUE if new else QUIET, 8)
            c.text(bar + 14, y + 98, pct.show(u), 'plain', 26, ink)
            c.text(936, y + 98, say('{}-{}', w, l), 'number', 88, ink, 'rs')
        venue, nick, w, l, pct, tag = self.rows[self.now]; g = out(t, self.at, .7)
        ring(c, 220, 1180, 108, 150, 0, 360, PANEL); ring(c, 220, 1180, 108, 150, 0, 360 * pct.value / 100 * g, BLUE)
        c.text(220, 1206, pct.show(g), 'number', 72, INK, 'ms')
        c.text(420, 1080, 'WIN RATE THIS SEASON', 'label', 28, MUTED)
        c.text(420, 1196, nick.upper(), 'number', 120, INK, fit=540)
        if t >= self.record_at: c.text(420 + 30 * (1 - out(t, self.record_at, .3)), 1258, say('{} WINS · {} LOSSES', w, l), 'label', 36, INK)

@dataclass
class Pie:
    """The games left as slices of a donut: home in red, away in blue. slices are (label, home)."""
    slices: list
    middle: object
    at: float
    def draw(self, c, t, shot):
        cx, cy, n = 540, 860, len(self.slices); step = 360 / n
        ring(c, cx, cy, 190, 300, 0, 360, blend(BG, PANEL, .7))
        for i, (name, home) in enumerate(self.slices):
            g = out(t, self.at + i * .18, .5); a0 = i * step + 2
            ring(c, cx, cy, 190, 300 + 16 * home * g, a0, a0 + (step - 4) * g, RED if home else BLUE)
            if g > .5:
                mid = radians(a0 + step / 2 - 2); c.text(cx + 365 * sin(mid), cy - 365 * cos(mid) + 13, name, 'label', 36, INK if home else MUTED, 'ms')
        h = out(t, self.at + .6, .4)
        c.text(cx, cy + 40, self.middle, 'number', 150, blend(BG, INK, h), 'ms')
        c.text(cx, cy + 96, 'AT HOME', 'label', 34, blend(BG, MUTED, h), 'ms')
        for k, (label, color) in enumerate((('Lambeau Field', RED), ('On the road', BLUE))):
            x = 250 + k * 330; c.rect(x, 1262, x + 34, 1296, color, 6); c.text(x + 50, 1292, label, 'label', 34, INK)

@dataclass
class Steps:
    """The two steps as cards: what the Packers do themselves, and what they need from others."""
    games: object
    rivals: list                    # (abbr, colour)
    second: float                   # step 2 comes in
    rivals_at: float
    help_at: float
    def draw(self, c, t, shot):
        for k, (top, label, head, sub, when) in enumerate(((430, 'STEP 1', 'WIN OUT', 'In their own hands', shot.start), (760, 'STEP 2', 'GET HELP', 'Out of their hands', self.second))):
            g = out(t, when - (.3 if k == 0 else 0), .45)
            if g <= 0: continue
            now = k == 1 or t < self.second
            c.rect(60, top, mix(60, 960, g), top + 290, PANEL if now else blend(BG, PANEL, .6), 22)
            c.rect(60, top, 72, top + 290, RED if k == 0 else INK)
            if g < .6: continue
            plate(c, 96, top + 32, label, 28, RED if k == 0 else INK, INK if k == 0 else BG)
            c.text(96, top + 190, head, 'number', 110, INK if now else MUTED)
            c.text(96, top + 248, sub, 'label', 34, MUTED)
        n = int(self.games.value)
        for i in range(n):
            g = out(t, shot.start + .3 + i * .1, .3); x = 600 + i * 84
            c.rect(x + 35 * (1 - g), 480 + 35 * (1 - g), x + 70 - 35 * (1 - g), 550 - 35 * (1 - g), RED, 8)
        if t >= shot.start + .5: c.text(918, 610, say('{} GAMES', self.games), 'label', 30, MUTED, 'rs')
        for i, (abbr, color) in enumerate(self.rivals):
            x = 700 + i * 150; token(c, x, 850, 58, abbr, color, out(t, self.rivals_at + i * .15, .4))
        if t >= self.rivals_at + .3: c.text(918, 960, 'They need to lose', 'label', 30, MUTED, 'rs')
        pulse(c, 700, 850, 58, t, self.help_at, BLUE); pulse(c, 850, 850, 58, t, self.help_at + .3, SNOW)

@dataclass
class Calendar:
    """How many times two teams still meet, and in which of the last weeks."""
    games: object
    weeks: object                   # how many weeks
    first: object
    last: object
    teams: tuple                    # (abbr, colour), (abbr, colour)
    at: float
    cal_at: float
    fill_at: float
    def draw(self, c, t, shot):
        g = out(t, self.at, .5)
        if g > 0:
            c.text(60, 720 + 30 * (1 - g), say('{}X', self.games), 'number', 300, RED)
            x = 60 + c.measure(say('{}X', self.games), 'number', 300) + 44
            c.text(x, 610, 'HEAD TO HEAD', 'number', 96, INK); c.text(x, 670, 'Seahawks vs Rams', 'label', 38, MUTED)
        h = out(t, self.cal_at, .4)
        if h <= 0: return
        c.text(60, 840, say('THE LAST {} WEEKS', self.weeks).upper(), 'label', 32, MUTED)
        for k, head in enumerate((self.first.show(), None, self.last.show())):
            x0 = 60 + k * 310; x1 = x0 + 280; y0 = 870; q = out(t, self.cal_at + k * .12, .4)
            c.rect(x0, y0, x1, mix(y0, 1340, q), PANEL if head else blend(BG, PANEL, .5), 18)
            if q < .6: continue
            cx = (x0 + x1) / 2
            if head is None: c.text(cx, 952, 'No meeting', 'label', 30, QUIET, 'ms'); continue
            c.text(cx, 950, head.upper(), 'number', 64, INK, 'ms')
            f = out(t, self.fill_at + k * .1, .4)
            (a, ca), (b, cb) = self.teams
            token(c, cx, 1060, 62, a, ca, f); token(c, cx, 1250, 62, b, cb, f)
            if f > .6: c.text(cx, 1166, 'VS', 'label', 30, MUTED, 'ms')

@dataclass
class Duel:
    """Two teams that have to play each other: a game with no score yet, and a tug of war between them."""
    week: object
    a: tuple                        # (abbr, name, colour)
    b: tuple
    def draw(self, c, t, shot):
        plate_mid(c, 540, 420, self.week.upper(), 34, INK, BG, out(t, shot.start - .2, .4))
        for (abbr, name, color), x in ((self.a, 290), (self.b, 790)):
            g = out(t, shot.start - .1 + (x > 540) * .1, .45); token(c, x, 740, 170, abbr, color, g)
            if g > .6: c.text(x, 980, name.upper(), 'label', 36, INK, 'ms')
        c.text(540, 772, 'VS', 'number', 90, MUTED, 'ms')
        seam = 540 + 150 * sin((t - shot.start) * 6.5) * (1 - .3 * sat(t - shot.start))
        c.rect(100, 1110, seam, 1160, self.a[2], 10, (True, False, False, True)); c.rect(seam, 1110, 980, 1160, self.b[2], 10, (False, True, True, False))
        c.rect(seam - 4, 1086, seam + 4, 1184, INK)
        c.text(540, 1270, 'No result yet', 'label', 34, MUTED, 'ms')

@dataclass
class Projection:
    """Green Bay's wins if they win out, one game at a time, against Seattle's wins today.
    Only the start and the end are labelled, because those are the stats."""
    now: object                     # say of the record today
    best: object                    # say of the record at best
    wins: object
    most: object                    # wins at best
    sea: object                     # Seattle's wins today
    stops: list
    go: float
    end: float
    best_at: float
    def draw(self, c, t, shot):
        lo, hi = self.wins.value - 1, self.most.value + .6; n = len(self.stops)
        x = lambda i: mix(170, 900, i / (n - 1)); y = lambda v: mix(1180, 620, (v - lo) / (hi - lo))
        for v in range(int(lo), int(hi) + 1): c.rect(120, y(v) - 1, 960, y(v) + 1, LINE)
        sy = y(self.sea.value); dashed(c, (120, sy), (960, sy), BLUE, 5)
        for i, name in enumerate(self.stops): c.text(x(i), 1250, name, 'label', 30, MUTED, 'ms')
        u = ease(t, self.go, self.end) * (n - 1); k = min(int(u), n - 2)
        pts = [(x(i), y(self.wins.value + i)) for i in range(k + 1)] + [(mix(x(k), x(k + 1), u - k), y(self.wins.value + u))]
        c.area([(pts[0][0], 1180), *pts, (pts[-1][0], 1180)], blend(BG, RED, .2)); c.line(pts, RED, 9)
        for i in range(n):
            if i <= u + 1e-6: c.circle(x(i), y(self.wins.value + i), 22, RED if i else INK); c.circle(x(i), y(self.wins.value + i), 22, ring=INK, width=4)
        c.text(960, sy + 44, say('Seattle today: {} wins', self.sea), 'label', 30, blend(BLUE, INK, .45), 'rs')
        c.text(x(0) - 30, y(self.wins.value) - 44, self.now, 'number', 72, INK)
        g = out(t, self.best_at, .4)
        if g > 0: c.text(x(n - 1) + 40, y(self.most.value) - 44 - 20 * (1 - g), self.best, 'number', 110, blend(BG, INK, g), 'rs')

@dataclass
class WinBars:
    """Wins today as columns. Then the rivals' losses are stamped on them and Green Bay's column lights up.
    cols are (name, abbr, wins, colour, when its stamp comes)."""
    cols: list
    at: float
    def draw(self, c, t, shot):
        most = max(w.value for _, _, w, _, _ in self.cols); c.text(60, 450, 'WINS TODAY', 'label', 30, MUTED)
        for i, (name, abbr, w, color, when) in enumerate(self.cols):
            cx = 210 + i * 330; g = out(t, self.at + i * .15, .7); top = 1180 - 600 * w.value / most * g
            lit = t >= when; mine = color == RED
            c.rect(cx - 110, top, cx + 110, 1180, color if (mine and lit) or not mine else blend(BG, color, .55), 12, (True, True, False, False))
            c.text(cx, top - 26, w.show(g), 'number', 110, INK, 'ms')
            c.text(cx, 1240, name.upper(), 'label', 34, INK, 'ms')
            h = out(t, when, .3)
            if h > 0: plate_mid(c, cx, 1010, 'W' if mine else 'L', 64, INK, RED, h, 'number')

@dataclass
class Gauge:
    """Room for error as a gauge whose needle drops to none."""
    games: object
    drop: float                     # the needle falls
    stamp: float
    def draw(self, c, t, shot):
        g = out(t, shot.start - .1, .5)
        c.text(540, 640 + 30 * (1 - g), say('{} GAMES', self.games), 'number', 200, INK, 'ms')
        c.text(540, 710, say('{} WINS NEEDED', self.games).upper(), 'label', 38, MUTED, 'ms')
        cx, cy = 540, 1130
        for k in range(12):
            a0 = -90 + k * 15; ring(c, cx, cy, 260, 320, a0 + .8, a0 + 14.2, blend(RED, BLUE, k / 11))
        fall = ease(t, self.drop, self.drop + .5); angle = mix(20 + 8 * sin(t * 3), -84 + 3 * sin(t * 9), fall)
        tip = (cx + 240 * sin(radians(angle)), cy - 240 * cos(radians(angle)))
        c.line([(cx, cy), tip], INK, 12); c.circle(cx, cy, 28, INK); c.circle(cx, cy, 12, RED)
        c.text(230, 1192, 'NONE', 'label', 30, INK, 'ms'); c.text(850, 1192, 'PLENTY', 'label', 30, MUTED, 'ms')
        c.text(540, 1192, 'Room for error', 'label', 30, MUTED, 'ms')
        plate_mid(c, 540, 1236, 'ZERO ROOM FOR ERROR', 50, RED, INK, out(t, self.stamp, .35), 'number')

@dataclass
class Poll:
    """Where they are, where they could be, and the question for the comments."""
    now: object
    best: object
    def draw(self, c, t, shot):
        for k, (label, rec, color) in enumerate((('NOW', self.now, INK), ('IF THEY WIN OUT', self.best, RED))):
            g = out(t, shot.start - .1 + k * .2, .45); x0 = 60 + k * 470; x1 = x0 + 430
            c.rect(x0, 430, mix(x0, x1, g), 700, PANEL, 22)
            if g > .6: c.text(x0 + 36, 492, label, 'label', 30, MUTED); c.text(x0 + 36, 660, rec, 'number', 170, color)
        for k, (word, fill) in enumerate((('YES', RED), ('NO', BLUE))):
            g = out(t, shot.start + .3 + k * .2, .45); y = 780 + k * 230
            c.rect(60, y, mix(60, 960, g), y + 190, fill, 28)
            if g > .6: c.text(540, y + 130, word, 'number', 130, INK, 'ms')
            pulse(c, 540 + 280 * (k * 2 - 1), y + 95, 36, t, shot.start + .6 + k * .55, INK, 1.1)
        c.text(540, 1300, 'Drop your prediction', 'label', 44, INK, 'ms')
