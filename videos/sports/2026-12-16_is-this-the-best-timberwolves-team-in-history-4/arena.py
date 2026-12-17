"""This film's own components (v5). A broadcast frame (a slanted tag at the top, a white lower-third band with the headline,
and a ticker under it that always runs) around real things from a night at the arena, in the colours they have in real life:
maple hardwood, an orange ball, white court paint, a steel locker, a whiteboard, paper tickets, cardboard signs.
Team colours are the Wolves' own: midnight navy, aurora green for this season, moonlight grey for 2003-04 and 2023-24.
They draw on the Canvas from draw.py. Numbers only come in as stats, through stat() and say()."""
import math
from dataclasses import dataclass
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, ease, mix, out, sat
from stats import say
PI = math.pi
SKEW = .27                      # how far a band leans: x per unit of height

# what things look like in real life
WOOD, WOOD2, GRAIN = '#C99A61', '#B98A51', '#9A6936'          # maple court boards
PAINT = '#F4F1EA'                                              # court lines
LAKE = '#236192'                                               # Wolves lake blue, the paint in the key
BALL, SEAM = '#D2691E', '#3A2414'
PAPER, PEN = '#F3EFE5', '#1F2A3A'
STEEL, STEEL2, DARK = '#8F99A3', '#5E666E', '#262C33'
CARD, STICK = '#B88A57', '#8A6338'                             # cardboard, a wooden stick
GREEN_PEN, RED_PEN = '#3C8D1B', '#C0392B'                      # markers on white
NOTE = '#F3D86A'                                               # sticky note
LED = '#FFB23F'                                                # amber scoreboard bulbs
SHADOW = '#081221'


# --- the frame every shot shares ---

def slant(c, x0, y0, x1, y1, color):
    """A parallelogram that leans to the right, like a broadcast graphic."""
    if x1 - x0 < 1: return
    d = (y1 - y0) * SKEW
    c.area([(x0 + d, y0), (x1 + d, y0), (x1, y1), (x0, y1)], color)

def tag(c, text, t, at, color=ACCENT):
    """The small slanted tag at the top left, with a glint that runs over it."""
    g = out(t, at - .15, .45); text = text.upper(); w = c.measure(text, 'label', 30) + 150
    slant(c, -40, 176, -40 + w * g, 236, color)
    if g > .6:
        x = (t - at) * 520 % 1500 - 200
        if x < w - 120: slant(c, max(-40, x), 176, min(w - 60, x + 26), 236, blend(color, INK, .55))
        c.text(80, 218, text, 'label', 30, BG)

def ticker(c, t, y=1282):
    """A strip of slanted dashes under the band that never stops."""
    c.rect(0, y, 1080, y + 12, blend(BG, LAKE, .6))
    x = (t * 60) % 80 - 80
    while x < 1080:
        c.area([(x + 4, y), (x + 44, y), (x + 40, y + 12), (x, y + 12)], SECOND); x += 80

def lower(c, head, t, at, sub=None, color=ACCENT):
    """The white lower-third band with the headline, with a coloured edge. sub is a text or a list of (text, from)."""
    ticker(c, t)
    if head and t >= at - .2:
        g = out(t, at - .2, .45); size = 108; w = min(c.measure(head, 'number', size), 800)
        slant(c, -40, 1168, -40 + (w + 200) * g, 1282, INK)
        slant(c, -40, 1168, mix(-40, 58, g), 1282, color)
        if g > .5: c.text(96 + 30 * (1 - g), 1262, head, 'number', size, BG, fit=800)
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

def oval(cx, cy, rx, ry, n=48):
    return [(cx + rx * math.cos(2 * PI * i / n), cy + ry * math.sin(2 * PI * i / n)) for i in range(n + 1)]

def part(points, q):
    """The first q of a polyline, by length."""
    if q <= 0: return points[:1]
    if q >= 1: return points
    lens = [math.dist(a, b) for a, b in zip(points, points[1:])]; left = sum(lens) * q; keep = [points[0]]
    for (a, b), n in zip(zip(points, points[1:]), lens):
        if left >= n: keep.append(b); left -= n; continue
        keep.append((mix(a[0], b[0], left / n), mix(a[1], b[1], left / n))); break
    return keep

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


# --- real things ---

def floor(c, x0, y0, x1, y1, plank=28, along='x'):
    """Maple boards. along='x' runs them across the screen, 'y' up and down (a court seen from above)."""
    c.rect(x0, y0, x1, y1, WOOD)
    i = 0
    if along == 'x':
        y = y0
        while y < y1:
            h = min(plank, y1 - y); c.rect(x0, y, x1, y + h, blend(WOOD, WOOD2, .5 + .5 * math.sin(i * 2.7)))
            c.line([(x0, y + h), (x1, y + h)], GRAIN, 1.5); xx = x0 + (i * 137) % 260
            while xx < x1: c.line([(xx, y), (xx, y + h)], GRAIN, 1.5); xx += 260
            y += plank; i += 1
    else:
        x = x0
        while x < x1:
            w = min(plank, x1 - x); c.rect(x, y0, x + w, y1, blend(WOOD, WOOD2, .5 + .5 * math.sin(i * 2.7)))
            c.line([(x + w, y0), (x + w, y1)], GRAIN, 1.5); yy = y0 + (i * 137) % 300
            while yy < y1: c.line([(x, yy), (x + w, yy)], GRAIN, 1.5); yy += 300
            x += plank; i += 1

def ball(c, x, y, r, rot=0., color=BALL, seam=SEAM):
    """A basketball with its seams, turned by rot."""
    c.circle(x, y, r, color)
    cs, sn = math.cos(rot), math.sin(rot); w = max(2, r * .07)
    R = lambda px, py: (x + px * cs - py * sn, y + px * sn + py * cs)
    c.line([R(-r * .97, 0), R(r * .97, 0)], seam, w); c.line([R(0, -r * .97), R(0, r * .97)], seam, w)
    for s in (-1, 1):
        c.line([R(s * (r * 1.25 - r * .95 * math.cos(u)), r * .95 * math.sin(u)) for u in (mix(-.82, .82, i / 12) for i in range(13))], seam, w)

def person(c, x, y, s, color):
    """A plain silhouette: no likeness of anyone."""
    c.circle(x, y - .42 * s, .26 * s, color)
    c.rect(x - .46 * s, y - .08 * s, x + .46 * s, y + .5 * s, color, .3 * s, (True, True, False, False))

def stands(c, t, y0, y1, color=None):
    """The seats far back in the dark, with a few phone lights blinking."""
    color = color or blend(BG, QUIET, .45); row = 0; y = y0
    while y < y1:
        off = 18 if row % 2 else 0
        for i in range(31):
            x = off + i * 36; k = (i * 7 + row * 13) % 23
            lit = k == 0 and math.sin(t * 2.3 + i + row) > .2
            c.circle(x, y, 8, PAINT if lit else color)
        y += 34; row += 1

def marker(c, points, color, width=7):
    c.line(points, color, width)


# --- 1: the bench, and the best player's chair goes empty ---

@dataclass
class Bench:
    head: str
    notes: tuple                # (text, from) for the line under the band
    gone_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Minnesota · 2026-27', t, a)
        stands(c, t, 330, 600)
        floor(c, 0, 880, 1080, 1130)
        sx = 540 + 380 * math.sin(t * .7)                      # a spotlight wandering over the floor
        c.area(oval(sx, 1030, 240, 55), blend(WOOD, '#FFF3D6', .4))
        c.rect(0, 902, 1080, 912, PAINT)                       # the sideline
        base = 960
        for i, x in enumerate((150, 345, 540, 735, 930)):
            seat = '#1D3C61'
            c.line([(x - 60, base - 110), (x - 72, base)], STEEL2, 8); c.line([(x + 60, base - 110), (x + 72, base)], STEEL2, 8)
            c.rect(x - 70, base - 330, x + 70, base - 128, seat, 18); c.rect(x - 70, base - 302, x + 70, base - 290, ACCENT)
            c.rect(x - 80, base - 134, x + 80, base - 106, blend(seat, INK, .1), 8)
            bob = 4 * math.sin(t * 1.8 + i * 1.3)
            if i != 2: person(c, x, base - 200 + bob, 150, SECOND); continue
            gone = out(t, self.gone_at, .6)
            if gone < 1: person(c, x, base - 200 + bob, 150, blend(ACCENT, seat, gone))
            if gone > 0:
                c.rect(x - 56, base - 140, x + 36, base - 140 + 74 * gone, PAINT, 6)       # a towel left on the seat
                c.rect(x - 56, base - 112, x + 36, base - 104, blend(PAINT, STEEL, .5))
                if gone > .5: c.text(x, base - 372, 'BEST PLAYER: OUT', 'label', 32, ACCENT, 'ms')
        lower(c, self.head, t, a - 1, self.notes)


# --- 2: a ball rack, a ball a game: wins in orange, losses flat ---

@dataclass
class Rack:
    wins: object
    losses: object
    rate: object
    rate_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Record · 2026-27', t, a)
        q = count(t, a, shot, 1.1); n = (self.wins.value + self.losses.value) * q
        c.text(380, 560, self.wins.show(q), 'number', 240, ACCENT, 'rs'); c.rect(402, 466, 458, 484, MUTED)
        c.text(480, 560, self.losses.show(q), 'number', 240, INK)
        c.text(380, 608, 'WINS', 'label', 30, MUTED, 'rs'); c.text(480, 608, 'LOSSES', 'label', 30, MUTED)
        for x in (80, 1000): c.rect(x - 8, 700, x + 8, 1110, STEEL, 6)
        for y in (760, 870, 980): c.rect(72, y + 48, 1008, y + 58, STEEL, 5)
        c.rect(60, 1100, 140, 1112, STEEL2, 4); c.rect(940, 1100, 1020, 1112, STEEL2, 4)
        lit = t >= self.rate_at - .1
        for i in range(math.ceil(n)):
            x, y = 148 + 98 * (i % 9), 760 + 110 * (i // 9); g = sat(n - i)
            win = i < self.wins.value
            if win and lit: c.circle(x, y, 51 + 3 * math.sin(t * 4 - i * .4), ACCENT)
            ball(c, x, y - 30 * (1 - g), 44, .3 * math.sin(t * .9 + i), BALL if win else '#6E6258', SEAM if win else '#4A4038')
        if lit:
            g = count(t, self.rate_at, shot, .7)
            c.text(960, 560, say('{}%', self.rate.show(g)), 'number', 240, ACCENT, 'rs')
            c.text(960, 608, 'WIN RATE', 'label', 30, MUTED, 'rs')
        lower(c, 'WIN RATE' if lit else 'THE RECORD', t, self.rate_at if lit else a, 'Wins as a share of games played' if lit else 'A ball for every game')


# --- 3: a flip counter rolls from wins so far to the pace, over the season's boards ---

@dataclass
class Flip:
    now: object                 # wins so far
    played: object              # games so far
    goal: object                # wins on pace
    season: object              # games in a season
    roll: float
    land: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'If they keep this up', t, a)
        p = ease(t, self.roll, self.land); v = math.floor(mix(self.now.value, self.goal.value, p))
        text = self.goal.show() if p >= 1 else self.goal.at(v) if p > 0 else self.now.show()
        w = max(c.measure(text, 'number', 330), 200); g = out(t, a - .1, .4)
        c.text(540, 350, 'WIN PACE' if p > 0 else 'WINS SO FAR', 'label', 32, MUTED, 'ms')
        for x0, x1 in ((540 - w / 2 - 40, 534), (546, 540 + w / 2 + 40)):
            c.rect(x0, 390 + 40 * (1 - g), x1, 760, '#16181B', 22)
        c.text(540, 712, text, 'number', 330, blend(INK, ACCENT, p), 'ms')
        flap = (mix(self.now.value, self.goal.value, p) % 1) if 0 < p < 1 else 1
        c.rect(540 - w / 2 - 40, 571, 540 + w / 2 + 40, 579, '#0B0C0E')
        if flap < .5: c.rect(540 - w / 2 - 40, 390 + 180 * flap * 2, 540 + w / 2 + 40, 575, blend('#16181B', INK, .08))
        for x in (540 - w / 2 - 52, 540 + w / 2 + 40): c.rect(x, 545, x + 12, 605, STEEL, 4)
        x0, x1, y0, y1 = 90, 960, 880, 1060; step = (x1 - x0) / self.season.value
        for i in range(int(self.season.value)):
            xa = x0 + i * step
            played = i < self.played.value
            c.rect(xa, y0, xa + step - 1.5, y1, blend(WOOD, WOOD2, .5 + .5 * math.sin(i * 2.7)) if played else blend(WOOD, PAINT, .55))
            if i < self.now.value * out(t, a, .8): c.rect(xa, y0, xa + step - 1.5, y0 + 30, ACCENT)
            elif i < mix(self.now.value, self.goal.value, p): c.rect(xa, y0, xa + step - 1.5, y0 + 30, blend(BG, ACCENT, .55))
        hatch(c, x0 + self.played.value * step, y0 + 30, x1, y1, blend(WOOD, PAINT, .3), t)
        c.text(x0, y1 + 48, say('{} wins so far', self.now), 'label', 30, INK)
        c.text(x1, y1 + 48, say('Game {}', self.season), 'label', 30, MUTED, 'rs')
        lower(c, 'ON PACE FOR', t, self.roll, say('Wins on an {}-game pace', self.season))


# --- 4: marks on a door frame, like a growth chart ---

@dataclass
class Doorframe:
    pace: object
    record: object
    last: object
    head_at: float
    record_at: float
    last_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Wins in a season', t, a)
        c.rect(0, 300, 1080, 1120, PANEL)
        for r, y in enumerate(range(300, 1120, 62)):                  # a painted block wall
            c.line([(0, y), (1080, y)], blend(PANEL, BG, .5), 3)
            for x in range(-80 if r % 2 else 0, 1080, 160): c.line([(x, y), (x, min(1120, y + 62))], blend(PANEL, BG, .5), 3)
        floor(c, 0, 1120, 1080, 1160, 20)
        c.rect(200, 300, 330, 1120, WOOD); c.rect(310, 300, 330, 1120, WOOD2)
        for x in (216, 238, 290): c.line([(x, 300), (x + 4, 1120)], GRAIN, 2)
        c.rect(248, 300, 282, 1120, '#E3C04A')                        # a tape measure down the frame
        Y = lambda v: 1120 - v * 12.3
        for k in range(0, 66):
            c.line([(248, Y(k)), (258 + 8 * (k % 5 == 0), Y(k))], PEN, 2)
        marks = ((self.pace, '2026-27', 'PACE', self.head_at, ACCENT, 470), (self.record, '2003-04', 'FRANCHISE RECORD', self.record_at, SECOND, 700),
                 (self.last, '2023-24', '', self.last_at, SECOND, 930))
        for s, season, small, when, color, ly in marks:
            if t < when - .2: continue
            g = out(t, when - .2, .45); y = Y(s.value)
            c.line([(196, y), (mix(196, 345, g), y)], PEN if color != ACCENT else GREEN_PEN, 6)
            if g < .5: continue
            c.line([(345, y), (400, ly - 50)], blend(PANEL, color, .7), 3)
            w = c.text(420, ly, s.show(count(t, when, shot, .6)), 'number', 150, color)
            c.text(450 + w, ly - 60, season, 'label', 36, INK)
            if small: c.text(450 + w, ly - 16, small, 'label', 28, MUTED)
        lower(c, 'FRANCHISE RECORD?', t, self.head_at, 'This season on pace, and the best before it')


# --- 5: two conference finals tickets, back to back ---

def ticket(c, x0, y0, x1, y1, season):
    xm = (x0 + x1) / 2; yp = y1 - 190
    c.rect(x0, y0, x1, y1, PAPER, 16)
    c.rect(x0, y0, x1, y0 + 110, LAKE, 16, (True, True, False, False))
    c.text(xm, y0 + 76, 'WEST FINALS', 'number', 64, INK, 'ms', fit=x1 - x0 - 50)
    c.text(xm, y0 + 270, season, 'number', 130, BG, 'ms', fit=x1 - x0 - 60)
    c.text(xm, y0 + 330, 'CONFERENCE FINALS', 'label', 26, '#55606B', 'ms', fit=x1 - x0 - 60)
    for k in range(int((x1 - x0 - 40) / 22)): c.circle(x0 + 30 + 22 * k, yp, 4, blend(PAPER, PEN, .35))
    c.circle(x0, yp, 20, BG); c.circle(x1, yp, 20, BG)
    x = x0 + 40; k = 0
    while x < x1 - 40:
        wd = 3 + 5 * (math.sin(k * 2.9) > .3); c.rect(x, yp + 40, x + wd, yp + 130, PEN); x += wd + 6 + 4 * (math.sin(k * 1.7) > 0); k += 1
    c.text(xm, y1 - 24, 'GENERAL ADMISSION', 'label', 22, '#55606B', 'ms')

@dataclass
class Tickets:
    times: tuple                # when the left and the right ticket come in
    back_at: float              # when they slide back to back
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Playoffs', t, a, SECOND)
        stands(c, t, 330, 1120, blend(BG, QUIET, .25))
        slide = 50 * out(t, self.back_at, .5)
        for i, (x0, season, when) in enumerate(((110, '2003-04', self.times[0]), (590, '2023-24', self.times[1]))):
            if t < when - .1: continue
            g = out(t, when - .1, .6); y = 400 + 160 * (1 - g) + 8 * math.sin(t * 1.5 + i * 2)
            dx = slide if i == 0 else -slide
            ticket(c, x0 + dx, y, x0 + dx + 380, y + 700, season)
        if t >= self.back_at:
            p = (t - self.back_at) % 1.1 / 1.1
            c.circle(540, 330, 14 + 60 * p, ring=blend(INK, BG, p), width=5)
        lower(c, 'CONFERENCE FINALS', t, a, 'West finals in 2003-04 and 2023-24', SECOND)


# --- 6: dice for luck get crossed out, and a foam finger says #1 ---

def die(c, x, y, s, ang, n):
    cs, sn = math.cos(ang), math.sin(ang); R = lambda px, py: (x + px * cs - py * sn, y + px * sn + py * cs)
    c.area([R(-s, -s), R(s, -s), R(s, s), R(-s, s)], '#F7F5F0')
    pips = {3: ((-.5, -.5), (0, 0), (.5, .5)), 4: ((-.5, -.5), (.5, -.5), (-.5, .5), (.5, .5)), 5: ((-.5, -.5), (.5, -.5), (0, 0), (-.5, .5), (.5, .5))}[n]
    for px, py in pips: c.circle(*R(px * s, py * s), s * .17, PEN)

@dataclass
class FoamFinger:
    place: object
    rating: object
    luck_at: float
    at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Defense · 2026-27', t, a)
        stands(c, t, 330, 700)
        fall = 900 * ease(t, self.at - .1, self.at + .45) ** 2
        if fall < 800:
            for (X, Y, n, k) in ((380, 760, 5, 0), (690, 790, 3, 1)):
                p = out(t, a - .4 + .1 * k, 1.0); x = mix(-150, X, p); y = Y - 130 * abs(math.sin(p * 3 * PI)) * (1 - p) + fall
                die(c, x, y, 95, (1 - p) * 7 + .12 * (k - .5), n)
            if t >= self.luck_at - .1:
                g = out(t, self.luck_at - .1, .35)
                c.line(part([(230, 620 + fall), (850, 930 + fall)], g), RED_PEN, 24); c.line(part([(850, 620 + fall), (230, 930 + fall)], g), RED_PEN, 24)
        if t >= self.at - .15:
            g = out(t, self.at - .15, .5); cx = 540 + 10 * math.sin(t * 2); b = 1130 + 520 * (1 - g)
            green, shade = ACCENT, blend(ACCENT, BG, .25)
            c.rect(cx - 60, b - 810, cx + 80, b - 360, green, 70)
            c.rect(cx - 230, b - 400, cx - 120, b - 260, green, 50)
            for k in range(3): c.circle(cx + 125, b - 430 + 70 * k, 52, shade)
            c.rect(cx - 170, b - 430, cx + 170, b - 130, green, 60)
            c.line([(cx - 60, b - 420), (cx + 80, b - 420)], shade, 5)
            c.rect(cx - 150, b - 140, cx + 150, b, '#1D3C61'); c.rect(cx - 150, b - 96, cx + 150, b - 80, PAINT)
            c.text(cx, b - 170, self.place.show(), 'number', 230, BG, 'ms')
        on = t >= self.at
        lower(c, 'BEST DEFENSE IN THE NBA' if on else 'NOT BY LUCK', t, self.at if on else self.luck_at,
              say('Defensive rating {}', self.rating) if on else None)


# --- 7: balls roll down two hardwood lanes, as far as the margin ---

@dataclass
class Lanes:
    rows: tuple                 # (season, stat, colour, when, lane top)
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Point margin per game', t, a)
        X = lambda v: 140 + v * 82
        for season, s, color, when, y0 in self.rows:
            y1 = y0 + 150; ym = (y0 + y1) / 2
            floor(c, 60, y0, 1020, y1, 30)
            c.rect(60, y0 - 8, 1020, y0, color); c.rect(60, y1, 1020, y1 + 8, color)
            for k in range(11): c.rect(X(k) - 2, y0, X(k) + 2, y0 + 22, PAINT); c.rect(X(k) - 2, y1 - 22, X(k) + 2, y1, PAINT)
            c.text(140, y0 - 26, season, 'label', 34, color)
            p = out(t, when - .7, .9)
            if p <= 0: ball(c, 140, ym, 55, 0); continue
            x = mix(X(0), X(s.value), p)
            c.rect(X(0), ym - 9, x, ym + 9, color, 9)
            ball(c, x, ym, 55, (x - 140) / 55)
            v = s.show() if p >= 1 else s.at(round(mix(0, s.value, p), 1))
            c.text(x, y0 - 26, v, 'number', 110, color if color == ACCENT else INK, 'ms')
        lower(c, 'WINNING BY', t, a, 'Points a game, this season and 2003-04')


# --- 8: a felt pennant for the 2023-24 defense, and its margin in scoreboard bulbs ---

@dataclass
class Pennant:
    place: object
    margin: object
    badge_at: float
    margin_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'The 2023-24 team', t, a, SECOND)
        stands(c, t, 330, 640)
        c.rect(140, 330, 156, 1110, STEEL); c.circle(148, 330, 14, STEEL)
        if t >= self.badge_at - .2:
            g = out(t, self.badge_at - .2, .6); tip = mix(200, 960, g); n = 24
            wave = lambda u: 16 * math.sin(u * 6 - t * 4) * u
            top = [(mix(170, tip, i / n), mix(380, 600, i / n) + wave(i / n)) for i in range(n + 1)]
            bot = [(mix(tip, 170, i / n), mix(600, 820, i / n) + wave(1 - i / n)) for i in range(n + 1)]
            c.area(top + bot, LAKE); c.rect(156, 380, 196, 820, PAINT)
            if g > .9:
                c.text(214, 470, '2023-24', 'label', 34, INK)
                w = c.text(214, 690, self.place.show(), 'number', 220, INK)
                c.text(236 + w, 640, 'DEFENSE', 'number', 80, INK)
        if t >= self.margin_at - .15:
            g = out(t, self.margin_at - .15, .45)
            c.rect(190, 940, mix(190, 930, g), 1090, '#121416', 12)
            for y in range(948, 1090, 8): c.line([(190, y), (mix(190, 930, g), y)], '#1B1E21', 2)
            if g > .6:
                w = c.text(230, 1060, say('+{}', self.margin.show(count(t, self.margin_at, shot, .6))), 'number', 120, LED)
                c.text(256 + w, 1048, 'POINTS A GAME', 'label', 34, blend(LED, PAPER, .3))
        lower(c, "LEAGUE'S BEST DEFENSE, TOO", t, self.badge_at, 'Winning margin per game, 2023-24', SECOND)


# --- 9: the margins painted as arcs around the rim, this season's reaching furthest ---

@dataclass
class Range:
    now: object
    others: tuple               # (season, stat)
    at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Point margin per game', t, a)
        floor(c, 40, 320, 1040, 1130, 34, 'y')
        cx, cy, k = 540, 1050, 52
        c.rect(400, 880, 680, 1110, blend(WOOD, LAKE, .85))
        for pts in ([(400, 1110), (400, 880), (680, 880), (680, 1110)], arc(540, 880, 140, 0, PI, 30), [(40, 1110), (1040, 1110)]):
            c.line(pts, PAINT, 6)
        c.line([(470, 1088), (610, 1088)], PAINT, 9); c.circle(cx, cy, 26, ring='#E2562B', width=7)
        p = ease(t, self.at, self.at + 1.3); r = k * self.now.value * p
        if p > 0: c.line(arc(cx, cy, r, 0, PI, 80), ACCENT, 14)
        for i, (season, s) in enumerate(self.others):
            when = a - .3 + .15 * i
            if t < when: continue
            g = out(t, when, .6); rr = k * s.value
            c.line(part(arc(cx, cy, rr, PI, 0, 80), g), PAINT, 9)
            if g > .8:
                text = say('{}  ·  {}', s, season); w = c.measure(text, 'label', 32)
                c.rect(cx - w / 2 - 18, cy - rr - 24, cx + w / 2 + 18, cy - rr + 24, BG, 24)
                c.text(cx, cy - rr + 11, text, 'label', 32, SECOND, 'ms')
        if p > 0:
            v = self.now.show() if p >= 1 else self.now.at(round(mix(0, self.now.value, p), 1))
            c.rect(cx - 170, cy - r - 60, cx + 170, cy - r + 60, BG, 30)
            w = c.text(cx - 150, cy - r + 40, v, 'number', 110, ACCENT)
            c.text(cx - 130 + w, cy - r + 18, 'THIS SEASON', 'label', 26, INK, fit=320 - w - 40)
        lower(c, 'WIDER THAN BOTH', t, a, 'This season against 2003-04 and 2023-24')


# --- 10: Edwards' locker closes ---

@dataclass
class Locker:
    name: str
    initials: str
    games: object
    last: object
    games_at: float
    out_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Minnesota · Guard', t, a)
        c.rect(120, 330, 540, 1110, STEEL2, 6); c.rect(140, 340, 520, 1110, STEEL)
        c.rect(190, 352, 470, 404, PAPER, 6); c.text(330, 390, self.name, 'label', 32, PEN, 'ms')
        c.rect(160, 420, 500, 1090, DARK); c.line([(170, 452), (490, 452)], STEEL2, 6)
        cx, top, bot = 330, 500, 900; sway = 6 * math.sin(t * 1.3)
        c.line([(cx, 452), (cx + sway * .3, top - 10)], STEEL, 4)
        jersey = [(cx - 100, top), (cx - 52, top), *[(cx + 52 * math.cos(u), top + 46 * math.sin(u)) for u in (PI - PI * i / 12 for i in range(13))],
                  (cx + 100, top), (cx + 106, top + 50), (cx + 126, top + 104), (cx + 158, top + 134), (cx + 158, bot),
                  (cx - 158, bot), (cx - 158, top + 134), (cx - 126, top + 104), (cx - 106, top + 50)]
        c.area([(x + sway, y) for x, y in jersey], PAPER)
        c.line([(x + sway, y) for x, y in jersey[1:16]], BG, 8)
        c.text(cx + sway, 760, self.initials, 'number', 170, BG, 'ms')
        k = ease(t, self.out_at, self.out_at + .7); fx = mix(650, 160, k); dy = 40 * (1 - k)
        door = [(500, 420), (fx, 420 - dy), (fx, 1090 + dy), (500, 1090)]
        c.area(door, '#A3ACB5' if fx < 500 else '#7D868F')
        if fx < 480:
            for y in range(470, 580, 22): c.rect(fx + 30, y, 480, y + 8, STEEL2, 4)
            c.rect(fx + 22, 730, fx + 40, 820, STEEL2, 6)
        for x0, x1, y0, label, s, when in ((680, 950, 430, 'GAMES PLAYED', self.games, self.games_at), (680, 950, 700, 'LAST GAME', self.last, self.out_at)):
            if t < when - .15: continue
            q = out(t, when - .15, .35); yy = y0 - 60 * (1 - q)
            c.rect(x0 + 6, yy + 8, x1 + 6, yy + 218, blend(BG, SHADOW, .6)); c.rect(x0, yy, x1, yy + 210, NOTE)
            if q > .7:
                c.text(x0 + 26, yy + 54, label, 'label', 28, PEN)
                c.text(x0 + 26, yy + 180, s.show(count(t, when, shot, .5)), 'number', 120, PEN)
        lower(c, 'ANTHONY EDWARDS', t, a, [('This season', a), ('Out since his last game', self.out_at)])


# --- 11: tally marks on the coach's whiteboard ---

def tallies(c, x, y, n, color, t0, t1, t):
    """n tally marks in groups of five, drawn one after another between t0 and t1. Returns how many are drawn."""
    marks = []
    for i in range(n):
        g, k = divmod(i, 5); gx = x + g * 150
        if k < 4: marks.append([(gx + 30 * k + 4 * math.sin(i * 1.7), y), (gx + 30 * k - 3, y + 120)])
        else: marks.append([(gx - 16, y + 104), (gx + 108, y + 14)])
    done = mix(0, len(marks), sat((t - t0) / max(.01, t1 - t0)))
    for i, m in enumerate(marks):
        if i < done: marker(c, part(m, sat(done - i)), color, 8)
    return min(n, done)

@dataclass
class Whiteboard:
    wins: object
    losses: object
    since: object
    wins_at: float
    losses_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Without their star', t, a)
        c.rect(78, 348, 1002, 1122, STEEL, 10); c.rect(92, 362, 988, 1108, '#F4F5F2', 4)
        c.rect(300, 1108, 780, 1132, STEEL2, 6); c.rect(560, 1112, 660, 1126, GREEN_PEN, 6)
        c.text(140, 460, say('SINCE {}', self.since), 'number', 72, PEN)
        marker(c, [(140, 478), (300, 482), (460, 476)], PEN, 5)
        for label, s, color, y, t0, t1 in (('W', self.wins, GREEN_PEN, 560, a - .1, self.wins_at + .1), ('L', self.losses, RED_PEN, 840, self.wins_at + .15, self.losses_at + .1)):
            if t < t0: continue
            c.text(140, y + 100, label, 'number', 100, color)
            n = tallies(c, 230, y, int(s.value), color, t0, t1, t)
            c.text(950, y + 120, s.show() if n >= s.value else s.at(math.floor(n)), 'number', 170, color, 'rs')
        lower(c, 'WITHOUT EDWARDS', t, a)


# --- 12: two players under spotlights on the hardwood ---

@dataclass
class Spotlights:
    players: tuple              # (first, last, stat, when, colour, x)
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Points per game · 2026-27', t, a)
        floor(c, 0, 900, 1080, 1130)
        for first, last, s, when, color, x in self.players:
            on = out(t, when - .25, .3); x += 6 * math.sin(t * 1.1 + x)
            if on > 0:
                c.area([(x - 40, 300), (x + 40, 300), (x + 215, 1010), (x - 215, 1010)], blend(BG, '#FFF3D6', .13 * on))
                c.area(oval(x, 1010, 215, 50), blend(WOOD, '#FFF6E0', .45 * on))
            person(c, x, 830, 200, blend(blend(BG, QUIET, .4), SHADOW, on))
            c.rect(x - 70, 930, x - 14, 1012, blend(blend(BG, QUIET, .4), SHADOW, on)); c.rect(x + 14, 930, x + 70, 1012, blend(blend(BG, QUIET, .4), SHADOW, on))
            if on > .6:
                c.text(x, 400, first.upper(), 'label', 36, MUTED, 'ms')
                c.text(x, 490, last.upper(), 'number', 96, INK, 'ms', fit=400)
                c.text(x, 625, s.show(count(t, when, shot, .5)), 'number', 140, color, 'ms')
                c.text(x, 662, 'PPG', 'label', 26, MUTED, 'ms')
        lower(c, 'HELLA DEEP', t, a, 'Scorers carrying the load')


# --- 13: the depth chart on a clipboard ---

@dataclass
class Clipboard:
    rows: tuple                 # (name, stat), best first
    count: object
    lit: str
    lit_at: float
    note: object
    note_at: float
    extra: str
    extra_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'The supporting cast', t, a)
        c.rect(150, 330, 930, 1140, '#8A5A33', 24); c.rect(190, 390, 890, 1110, PAPER, 4)
        c.rect(400, 306, 680, 400, STEEL, 14); c.rect(440, 330, 640, 370, STEEL2, 10)
        c.text(230, 470, 'DEPTH CHART', 'number', 66, PEN)
        c.text(230, 510, 'Points per game · 2026-27', 'label', 26, '#6A7380')
        for i, (name, s) in enumerate(self.rows):
            y = 600 + 85 * i; c.line([(220, y + 24), (860, y + 24)], '#B9CFE3', 2)
            g = out(t, a - .45 + .12 * i, .4)
            if g <= 0: continue
            ink = blend(PAPER, PEN, g)
            c.text(240, y, name, 'label', 40, ink)
            c.text(860, y, s.show(count(t, a - .45 + .12 * i, shot, .5)), 'number', 64, ink, 'rs')
            if name == self.lit and t >= self.lit_at - .1:
                q = out(t, self.lit_at - .1, .5)
                marker(c, part(oval(540, y - 14, 340, 46, 60), q), GREEN_PEN, 6)
                if t >= self.note_at - .1:
                    marker(c, [(452, y - 12), (470, y - 12)], GREEN_PEN, 4)
                    c.text(478, y - 2, say('Career high {}', self.note), 'label', 28, GREEN_PEN)
        if t >= self.extra_at - .1:
            c.text(240, 1078, self.extra, 'label', 30, GREEN_PEN, fit=620)
        lower(c, say('{} DOUBLE-FIGURE SCORERS', self.count), t, a)


# --- 14: the season as a court, and the ball is not yet at half court ---

@dataclass
class CourtRun:
    played: object
    season: object
    swap_at: float              # when the band turns to the "scary" line
    def draw(self, c, t, shot):
        a = shot.start; tag(c, "It's only December", t, a)
        x0, x1, y0, y1 = 110, 510, 330, 1130; xm = (x0 + x1) / 2; ym = (y0 + y1) / 2
        floor(c, x0, y0, x1, y1, 25, 'y')
        for ky, sgn in ((y1, -1), (y0, 1)):
            c.rect(xm - 60, min(ky, ky + sgn * 190), xm + 60, max(ky, ky + sgn * 190), blend(WOOD, LAKE, .85))
            c.line(arc(xm, ky + sgn * 45, 200, 0 if sgn < 0 else PI, PI if sgn < 0 else 2 * PI, 40), PAINT, 4)
            c.circle(xm, ky + sgn * 45, 9, ring='#E2562B', width=4)
        c.line([(x0, ym), (x1, ym)], PAINT, 5); c.circle(xm, ym, 60, ring=PAINT, width=5)
        c.line([(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)], PAINT, 6)
        f = self.played.value / self.season.value * out(t, a, 1.2); by = y1 - (y1 - y0) * f
        dashes(c, xm, by, xm, y0, PAINT, t, 16, 12, 4, 30)
        c.line([(xm, y1), (xm, by)], ACCENT, 12)
        bounce = abs(math.sin(t * 5)); ball(c, xm, by - 22 * bounce, 28, t * 2)
        if t >= self.swap_at - .1:
            g = out(t, self.swap_at - .1, .6); person(c, x0 + 90, mix(1260, 1000, g), 120, ACCENT)
        c.text(580, 760, self.played.show(count(t, a, shot, 1.0)), 'number', 300, ACCENT)
        c.text(580, 830, say('of {} games', self.season), 'label', 42, INK)
        c.text(580, 885, 'played so far', 'label', 34, MUTED)
        swap = t >= self.swap_at
        lower(c, 'EDWARDS BACK = SCARY' if swap else 'A SMALL SAMPLE', t, self.swap_at if swap else a)


# --- 15: two cardboard signs go up in the crowd ---

@dataclass
class Signs:
    signs: tuple                # (text, when, box)
    prompt: str
    prompt_at: float
    def draw(self, c, t, shot):
        a = shot.start; tag(c, 'Minnesota · 2026-27', t, a)
        stands(c, t, 330, 560)
        crowd = lambda rows: [person(c, 40 + 82 * i + 40 * (r % 2), y + 5 * math.sin(t * 3 + i * 1.7 + r), 110, blend(BG, QUIET, .35 + .12 * r))
                              for y, r in rows for i in range(13)]
        crowd(((930, 0), (1010, 1)))
        for i, (text, when, (x0, y0, x1, y1)) in enumerate(self.signs):
            if t < when - .2: continue
            g = out(t, when - .2, .5); dy = 320 * (1 - g) + 10 * math.sin(t * 2.4 + i * 2); tilt = 14 * (1 if i else -1)
            xm = (x0 + x1) / 2
            c.rect(xm - 9, y1 + dy - 10, xm + 9, 1150, STICK)
            c.area([(x0, y0 + dy - tilt), (x1, y0 + dy + tilt), (x1, y1 + dy + tilt), (x0, y1 + dy - tilt)], CARD)
            c.text(xm, (y0 + y1) / 2 + dy + 44, text, 'number', 120, PEN, 'ms', fit=x1 - x0 - 60)
        crowd(((1090, 2),))
        lower(c, 'YOUR CALL', t, a, [(self.prompt, self.prompt_at)])
