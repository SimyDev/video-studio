"""v5: a coach's chalkboard. Green board, chalk-white strokes and Packers gold; opponents in chalk red.
Teams are X's and O's (the Packers an O, opponents X's), records are tally marks, the path is a play drawn with an arrow.
Everything is drawn with the house Canvas. Strokes are drawn in over time and wobble a little, like chalk by hand.
Helpers first (stroke, ring, arrow, dashed, tally, write), then one component per kind of shot."""
import math
from dataclasses import dataclass, field
from draw import ACCENT, BG, INK, MUTED, PANEL, SECOND
from kit import blend, mix, out, sat

GOLD, CHALK, RED = ACCENT, INK, SECOND
DIM = blend(BG, INK, .42)
SOFT = blend(BG, GOLD, .5)
NEVER = 1e9
ROW = [180, 400, 620, 840]                      # x of the four games left, wherever they stand in a row

# --- chalk ---

def rnd(i, seed=0):
    v = math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return v - math.floor(v)

def wobble(pts, seed=0, amp=2.5, step=18):
    """A line drawn by hand: split into short pieces and nudged off the straight, the same way every frame."""
    res = []
    for k in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[k], pts[k + 1]; L = math.hypot(x1 - x0, y1 - y0); n = max(1, int(L / step))
        nx, ny = ((y0 - y1) / L, (x1 - x0) / L) if L else (0, 0)
        for i in range(n):
            j = len(res); d = amp * (.6 * math.sin(j * .9 + seed * 1.3) + .4 * math.sin(j * 2.3 + seed * .7))
            res.append((mix(x0, x1, i / n) + nx * d, mix(y0, y1, i / n) + ny * d))
    res.append(pts[-1]); return res

def length(p): return sum(math.dist(u, v) for u, v in zip(p, p[1:]))

def between(p, a, b):
    """The piece of a line from length a to length b."""
    res, run = [], 0.
    for u, v in zip(p, p[1:]):
        L = math.dist(u, v)
        if L == 0: continue
        lo, hi = max(a, run), min(b, run + L)
        if lo < hi:
            pa = (mix(u[0], v[0], (lo - run) / L), mix(u[1], v[1], (lo - run) / L)); pb = (mix(u[0], v[0], (hi - run) / L), mix(u[1], v[1], (hi - run) / L))
            if not res or math.dist(res[-1], pa) > .01: res.append(pa)
            res.append(pb)
        run += L
    return res

def part(p, q):
    if q <= 0 or len(p) < 2: return []
    return p if q >= 1 else between(p, 0, length(p) * q)

def smooth(pts, n=3):
    for _ in range(n):
        res = [pts[0]]
        for a, b in zip(pts, pts[1:]): res += [(mix(a[0], b[0], .25), mix(a[1], b[1], .25)), (mix(a[0], b[0], .75), mix(a[1], b[1], .75))]
        res.append(pts[-1]); pts = res
    return pts

def stroke(c, pts, q, color=CHALK, width=7, seed=0, amp=2.5):
    p = part(wobble(pts, seed, amp), q)
    if len(p) > 1: c.line(p, color, width)
    return p

def ring(c, x, y, rx, ry, q, color=GOLD, width=7, seed=0, turn=1.1, tilt=-2.2):
    """A circle drawn by hand: it overshoots where it started."""
    n = 72; pts = []
    for i in range(int(n * turn) + 1):
        a = tilt + 2 * math.pi * i / n; r = 1 + .025 * math.sin(i * .5 + seed) + .05 * i / n
        pts.append((x + rx * r * math.cos(a), y + ry * r * math.sin(a)))
    p = part(pts, q)
    if len(p) > 1: c.line(p, color, width)

def orbit(c, x, y, rx, ry, t, color=SOFT, width=5, dashes=16):
    """A dashed ring that keeps turning, so a picture that waits is never still."""
    for k in range(dashes):
        a0 = 2 * math.pi * k / dashes + t * .55
        c.line([(x + rx * math.cos(a0 + u * .2), y + ry * math.sin(a0 + u * .2)) for u in (0, .25, .5, .75, 1)], color, width)

def head(c, p, color, width, size=30):
    if len(p) < 2: return
    bx, by = p[-1]; k = len(p) - 2
    while k > 0 and math.dist(p[k], p[-1]) < 24: k -= 1
    ax, ay = p[k]; a = math.atan2(by - ay, bx - ax)
    for s in (1, -1): c.line([(bx, by), (bx - size * math.cos(a + s * .45), by - size * math.sin(a + s * .45))], color, width)

def arrow(c, pts, q, color=CHALK, width=8, seed=0, size=30, both=False):
    p = stroke(c, pts, q, color, width, seed, 2)
    if q >= .98:
        head(c, p, color, width, size)
        if both: head(c, p[::-1], color, width, size)

def dashed(c, pts, q, color=CHALK, width=6, dash=26, gap=18, phase=0.):
    p = part(pts, q); total = length(p); s = -(phase % (dash + gap))
    while s < total:
        seg = between(p, max(0, s), min(total, s + dash))
        if len(seg) > 1: c.line(seg, color, width)
        s += dash + gap
    return p

def ex(c, x, y, s, q, color=RED, width=11, seed=0):
    """An X on the board: an opponent."""
    stroke(c, [(x - s, y - s), (x + s, y + s)], sat(q * 2), color, width, seed, 2)
    stroke(c, [(x + s, y - s), (x - s, y + s)], sat(q * 2 - 1), color, width, seed + 1, 2)

def oh(c, x, y, r, q, color=GOLD, width=9, seed=0, name='', size=0):
    """An O on the board with the team's letters in it: the Packers."""
    ring(c, x, y, r, r, q, color, width, seed, 1.04)
    size = size or r * .8
    if name and q > .3: c.text(x, y + size * .35, name, 'number', size, blend(BG, color, sat((q - .3) / .4)), 'ms')

def tally(c, x, y, n, q, color, h=120, gap=34, group=56, width=8, seed=0):
    """n tally marks in fives, standing on y, drawn up to q (0 to 1 over all of them). Returns where the next mark goes."""
    k = q * n; xg = x
    for i in range(n):
        j = i % 5
        if j < 4: stroke(c, [(xg + j * gap, y), (xg + j * gap + 4, y - h)], sat(k - i), color, width, seed + i, 1.5)
        else: stroke(c, [(xg - 18, y - h * .18), (xg + 3 * gap + 18, y - h * .8)], sat(k - i), color, width, seed + i, 1.5); xg += 3 * gap + group
    return xg + (n % 5) * gap

def write(c, t, at, x, y, s, font, size, color=CHALK, anchor='ls', fit=None, rise=16):
    """Text that comes up on a word. Returns its width."""
    g = out(t, at, .35)
    if g <= 0: return 0
    return c.text(x, y + rise * (1 - g), s, font, size, blend(BG, color, g), anchor, fit)

def underline(c, t, at, x0, x1, y, color=GOLD, width=7, seed=0):
    stroke(c, [(x0, y), (x1, y - 6)], out(t, at, .4), color, width, seed, 2)

def box(c, x0, y0, x1, y1, q, color=CHALK, width=6, seed=0):
    stroke(c, [(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0 - 6)], q, color, width, seed, 2)

def house(c, x, y, q, color=GOLD, width=7, seed=0):
    stroke(c, [(x - 82, y + 72), (x - 82, y - 34), (x, y - 108), (x + 82, y - 34), (x + 82, y + 72), (x - 86, y + 72)], q, color, width, seed, 2)

# --- the board and the title ---

@dataclass
class Board:
    """The chalkboard: old eraser swirls, never quite clean. One per shot, drawn first."""
    seed: int = 0
    def draw(self, c, t, shot):
        for k in range(2):
            cx = 170 + 740 * rnd(k, self.seed); cy = 330 + 950 * rnd(k + 7, self.seed); r0 = 140 + 90 * rnd(k + 3, self.seed)
            for j in range(6):
                r = r0 + j * 15; a0 = 6.28 * rnd(j + 11 * k, self.seed)
                c.line([(cx + r * math.cos(a0 + u / 24 * 2.4), cy + r * .5 * math.sin(a0 + u / 24 * 2.4)) for u in range(25)], blend(BG, PANEL, .5 + .25 * (j % 2)), 4)

@dataclass
class Title:
    """What the shot is about, in chalk, underlined in gold as the shot opens."""
    text: object
    at: float = None
    until: float = NEVER
    color: str = CHALK
    y: float = 290
    def draw(self, c, t, shot):
        a = shot.start - .15 if self.at is None else self.at
        if t < a or t >= self.until: return
        w = c.text(60, self.y, self.text.upper(), 'number', 96, self.color, fit=900)
        underline(c, t, a, 56, 66 + w, self.y + 24, GOLD, 7, len(str(self.text)))

# --- the shots ---

@dataclass
class Hook:
    """9th, circled in chalk from the first frame. Out, one game back, not dead."""
    place: object
    back: object
    out_at: float
    back_at: float
    dead_at: float
    yet_at: float
    def draw(self, c, t, shot):
        c.text(110, 300, 'PACKERS · NFC', 'label', 40, MUTED)
        size = 420; w = c.text(110, 800, self.place, 'number', size, GOLD); cx, cy = 110 + w / 2, 800 - size * .36
        ring(c, cx, cy, w / 2 + 40, size * .5, out(t, .05, .8), CHALK, 9, 3)
        orbit(c, cx, cy, w / 2 + 70, size * .5 + 30, t)
        x = 110 + w + 100
        write(c, t, self.out_at - .1, x, 640, 'OUT', 'number', 150, RED, fit=960 - x)
        write(c, t, self.out_at, x, 690, 'of the playoffs', 'label', 28, MUTED, fit=960 - x)
        w2 = write(c, t, self.back_at - .1, 110, 990, self.back, 'number', 90, CHALK)
        if w2: underline(c, t, self.back_at + .1, 106, 116 + w2, 1012, CHALK, 6, 4)
        write(c, t, self.dead_at - .1, 110, 1170, 'NOT DEAD.', 'number', 150, GOLD)
        write(c, t, self.yet_at - .1, 110, 1320, 'NOT YET.', 'number', 150, CHALK)

@dataclass
class TeamCard:
    """A team as an O, its record in big chalk, and the record again as tally marks."""
    abbr: str
    name: str
    record: object
    wins: object
    losses: object
    tag: object
    record_at: float
    tag_at: float
    color: str = GOLD
    def draw(self, c, t, shot):
        oh(c, 210, 470, 120, out(t, shot.start - .25, .6), self.color, 10, 2, self.abbr, 110)
        orbit(c, 210, 470, 152, 152, t, blend(BG, self.color, .5))
        c.text(380, 420, self.name, 'label', 40, MUTED, fit=580)
        write(c, t, self.record_at - .15, 380, 580, self.record, 'number', 170, CHALK)
        q = sat((t - self.record_at + .1) / 1.1)
        write(c, t, self.record_at - .15, 110, 880, 'W', 'number', 84, self.color)
        tally(c, 230, 880, self.wins.value, sat(q * 2), self.color, 130, seed=5)
        write(c, t, self.record_at + .3, 110, 1100, 'L', 'number', 84, DIM)
        tally(c, 230, 1100, self.losses.value, sat(q * 2 - .9), DIM, 130, seed=9)
        w = write(c, t, self.tag_at - .1, 110, 1300, self.tag, 'number', 96, CHALK)
        if w: underline(c, t, self.tag_at + .1, 106, 116 + w, 1322, GOLD, 7, 6)

@dataclass
class Standings:
    """NFC places 7 to 9 written on the board, with the playoff cut chalked under the 7th."""
    rows: list                                      # (place stat, abbr, record, colour, when it comes up)
    line_at: float
    champs_at: float
    lead_at: float                                  # Seattle's record underlined
    back: object
    back_at: float
    def draw(self, c, t, shot):
        ys = [540, 800, 1060]
        for (place, abbr, record, color, at), y in zip(self.rows, ys):
            g = out(t, at, .35)
            if g <= 0: continue
            oh(c, 140, y - 48, 58, g, DIM, 6, len(abbr), place.show(), 64)
            write(c, t, at, 240, y, abbr, 'number', 140, color)
            write(c, t, at + .05, 930, y, record, 'number', 120, CHALK, 'rs')
        w = c.measure(self.rows[0][2], 'number', 120); underline(c, t, self.lead_at, 920 - w, 935, ys[0] + 20, GOLD, 7, 2)
        q = out(t, self.line_at, .8); dashed(c, [(70, 660), (950, 660)], q, GOLD, 7, 30, 16, t * 30 if q >= 1 else 0)
        if q > .5:
            write(c, t, self.line_at + .3, 950, 640, 'IN', 'label', 30, GOLD, 'rs')
            write(c, t, self.line_at + .4, 950, 700, 'OUT', 'label', 30, DIM, 'rs')
        write(c, t, self.champs_at - .1, 240, 596, 'DEFENDING CHAMPS', 'label', 30, GOLD)
        w = write(c, t, self.back_at - .1, 110, 1250, self.back, 'number', 90, GOLD)
        if w: arrow(c, [(130 + w, 1210), (420 + w * .3, 1160), (560, 1120)], out(t, self.back_at + .1, .5), GOLD, 7, 3, 26)

@dataclass
class Rematch:
    """The Rams' record, then the November score on a scoreboard drawn in chalk."""
    also: object
    also_at: float
    board_at: float
    score_at: float
    a: object                                       # Rams points
    b: object                                       # Packers points
    def draw(self, c, t, shot):
        w = c.text(60, 400, 'LAR', 'number', 150, RED)
        write(c, t, self.also_at - .1, 60 + w + 40, 400, self.also, 'number', 110, CHALK)
        q = out(t, self.board_at - .1, .7)
        if q <= 0: return
        box(c, 70, 500, 950, 1180, q, CHALK, 7, 1); stroke(c, [(510, 640), (512, 1150)], out(t, self.board_at + .3, .5), DIM, 6, 2)
        write(c, t, self.board_at + .1, 510, 580, 'NOVEMBER · FINAL', 'label', 36, MUTED, 'ms')
        write(c, t, self.board_at + .2, 290, 700, 'RAMS', 'label', 48, RED, 'ms')
        write(c, t, self.board_at + .25, 730, 700, 'PACKERS', 'label', 48, GOLD, 'ms')
        if t >= self.score_at - .1:
            g = out(t, self.score_at - .1, .6)
            c.text(290, 1090, self.a.show(g), 'number', 330, CHALK, 'ms'); c.text(730, 1090, self.b.show(g), 'number', 330, DIM, 'ms')
            ring(c, 290, 975, 170, 150, out(t, self.score_at + .5, .6), GOLD, 7, 4)

@dataclass
class Tiebreak:
    """Level on the same line at the same record, until the head-to-head lifts the Rams a step."""
    lar: object                                     # record
    gb: object
    h2h: object
    up_at: float
    def draw(self, c, t, shot):
        stroke(c, [(100, 1000), (920, 1000)], out(t, shot.start - .25, .4), CHALK, 7, 1)
        r = out(t, self.up_at, .6); h = 230 * r
        if r > 0: stroke(c, [(165, 1000), (165, 1000 - h), (435, 1000 - h), (435, 1000)], 1, CHALK, 7, 3)
        ex(c, 300, 900 - h, 70, out(t, shot.start - .25, .5), RED, 12, 1)
        oh(c, 720, 900, 76, out(t, shot.start - .15, .5), GOLD, 10, 2, 'GB', 70)
        eq = blend(CHALK, BG, r)
        for y in (885, 920): c.line([(475, y), (545, y)], eq, 9)
        c.text(300, 1120, self.lar, 'number', 90, CHALK, 'ms'); c.text(720, 1120, self.gb, 'number', 90, CHALK, 'ms')
        write(c, t, self.up_at + .1, 300, 1190, self.h2h, 'label', 34, RED, 'ms')
        write(c, t, self.up_at + .2, 300, 560, 'ON TOP', 'number', 84, RED, 'ms')
        if r >= 1: orbit(c, 300, 670, 110, 110, t, blend(BG, RED, .5))

SPOTS = [(300, 1060), (710, 900), (320, 740), (690, 590)]
ROUTE = smooth([(510, 1190), (440, 1080), (520, 975), (600, 900), (470, 805), (450, 740), (560, 650), (550, 580), (510, 525)], 3)

@dataclass
class Play:
    """Step 1 as a play: the Packers' O runs a route past four X's into the end zone."""
    names: list
    route_at: float
    foes_at: float
    games: object
    games_at: float
    def draw(self, c, t, shot):
        c.rect(70, 400, 950, 500, blend(BG, GOLD, .12))
        for k in range(12): c.line([(80 + k * 74, 492), (120 + k * 74, 408)], blend(BG, GOLD, .26), 4)
        c.text(510, 475, 'PLAYOFFS', 'number', 72, GOLD, 'ms')
        for i, ((x, y), name) in enumerate(zip(SPOTS, self.names)):
            g = out(t, self.foes_at + i * .14, .35)
            ex(c, x, y, 40, 1, blend(DIM, RED, g), 10, i)
            write(c, t, self.foes_at + i * .14, x, y + 92, name, 'label', 32, CHALK, 'ms')
        oh(c, 510, 1250, 55, out(t, shot.start - .2, .5), GOLD, 9, 1, 'GB', 52)
        q = out(t, self.route_at, 1.3); arrow(c, ROUTE, q, GOLD, 9, 7, 32)
        if q >= 1: dashed(c, ROUTE, 1, blend(BG, GOLD, .55), 3, 14, 30, -t * 60)
        write(c, t, self.games_at - .1, 90, 1320, self.games, 'number', 90, CHALK)

@dataclass
class Game:
    """One of the four games: the row of X's with this one circled, the opponent, and its record in tally marks."""
    i: int
    names: list
    city: str
    record: object
    wins: object
    losses: object
    record_at: float
    tags: list = field(default_factory=list)        # (text, when, colour)
    def draw(self, c, t, shot):
        for k, (x, name) in enumerate(zip(ROW, self.names)):
            lit = k == self.i; ex(c, x, 330, 50 if lit else 34, 1, RED if lit else DIM, 11 if lit else 8, k)
            c.text(x, 440, name, 'label', 32, CHALK if lit else MUTED, 'ms')
            if k < 3: arrow(c, [(x + 62, 330), (ROW[k + 1] - 62, 330)], 1, DIM, 5, k, 18)
        x = ROW[self.i]; ring(c, x, 345, 92, 112, out(t, shot.start - .25, .5), GOLD, 7, self.i); orbit(c, x, 345, 112, 132, t)
        c.text(60, 700, self.city, 'number', 170, RED, fit=560)
        write(c, t, self.record_at - .15, 960, 700, self.record, 'number', 150, CHALK, 'rs')
        x = 60
        for k, (text, at, color) in enumerate(self.tags):
            w = write(c, t, at - .1, x + 20, 800, text, 'label', 34, color)
            if w: box(c, x, 750, x + w + 40, 820, out(t, at, .4), color, 5, k); x += w + 70
        q = sat((t - self.record_at + .3) / .9)
        write(c, t, self.record_at - .3, 60, 1030, 'W', 'number', 84, RED)
        tally(c, 170, 1030, self.wins.value, sat(q * 1.8), RED, 130, seed=3 + self.i)
        write(c, t, self.record_at, 60, 1260, 'L', 'number', 84, DIM)
        tally(c, 170, 1260, self.losses.value, sat(q * 1.8 - .7), DIM, 130, seed=7 + self.i)

@dataclass
class Home:
    """Three of the four X's get a house: home at Lambeau."""
    names: list
    home: list                                      # True for a home game
    three_at: float
    four_at: float
    lambeau_at: float
    share: object
    def draw(self, c, t, shot):
        n = 0
        for k, (x, name, home) in enumerate(zip(ROW, self.names, self.home)):
            ex(c, x, 600, 46, 1, RED if home or t < self.four_at else DIM, 10, k)
            c.text(x, 740, name, 'label', 32, CHALK, 'ms')
            if home: house(c, x, 600, out(t, self.three_at + n * .18, .45), GOLD, 7, k); n += 1
            else: write(c, t, self.four_at, x, 790, 'AWAY', 'label', 30, DIM, 'ms')
        w = write(c, t, self.three_at - .1, 60, 1080, self.share, 'number', 250, GOLD)
        write(c, t, self.three_at + .2, 90 + max(w, 300), 1080, 'HOME GAMES', 'label', 40, CHALK)
        w = write(c, t, self.lambeau_at - .1, 60, 1270, 'AT LAMBEAU FIELD', 'number', 96, CHALK)
        if w: underline(c, t, self.lambeau_at + .1, 56, 66 + w, 1292, GOLD, 7, 8)
        orbit(c, 510, 600, 470, 170, t, blend(BG, GOLD, .3), 4, 30)

@dataclass
class Help:
    """Step 2: Seattle and the Rams have to lose, and both arrows point at Green Bay."""
    two_at: float
    first_at: float
    need_at: float
    again_at: float
    def draw(self, c, t, shot):
        c.text(60, 300, 'STEP 1 · WIN OUT', 'number', 64, DIM)
        w = c.text(60, 450, 'STEP 2 · GET HELP', 'number', 110, GOLD, fit=900)
        underline(c, t, self.two_at, 56, 66 + w, 474, CHALK, 7, 3)
        for k, (x, abbr) in enumerate(((300, 'SEA'), (720, 'LAR'))):
            ex(c, x, 760, 80, out(t, self.first_at - .15 + k * .15, .5), RED, 13, k)
            write(c, t, self.first_at + k * .15, x, 940, abbr, 'number', 70, RED, 'ms')
        write(c, t, self.need_at - .1, 510, 790, 'MUST LOSE', 'label', 34, CHALK, 'ms')
        oh(c, 510, 1190, 72, out(t, self.two_at - .2, .5), GOLD, 10, 4, 'GB', 66)
        if t >= self.two_at: orbit(c, 510, 1190, 102, 102, t)
        for k, pts in enumerate(([(320, 975), (360, 1090), (430, 1150)], [(700, 975), (660, 1090), (590, 1150)])):
            arrow(c, pts, out(t, self.again_at - .2 + k * .12, .5), GOLD, 8, k + 5, 26)

@dataclass
class Twist:
    """Seattle and the Rams face each other twice, in two of the last three weeks."""
    sea_at: float
    rams_at: float
    twice_at: float
    last_at: float
    three_at: float
    games: object
    first: object
    final: object
    weeks: object
    def draw(self, c, t, shot):
        for k, (x, abbr, at) in enumerate(((230, 'SEA', self.sea_at), (790, 'LAR', self.rams_at))):
            ex(c, x, 560, 85, out(t, at - .15, .5), RED, 13, k)
            write(c, t, at, x, 730, abbr, 'number', 70, RED, 'ms')
        for k, y in enumerate((520, 600)):
            arrow(c, [(340, y), (680, y)], out(t, self.twice_at - .1 + k * .2, .4), GOLD, 8, k, 26, both=True)
        write(c, t, self.twice_at, 510, 830, self.games, 'number', 110, GOLD, 'ms')
        cells = [(80, 340, self.first), (380, 640, None), (680, 940, self.final)]
        for k, (x0, x1, week) in enumerate(cells):
            q = out(t, self.last_at - .2 + k * .12, .4); box(c, x0, 900, x1, 1130, q, CHALK if week else DIM, 6, k)
            if week is None:
                if q > .5: stroke(c, [(x0 + 60, 1015), (x1 - 60, 1015)], 1, DIM, 6, 9)
                continue
            write(c, t, self.last_at + k * .12, (x0 + x1) / 2, 1010, week, 'number', 70, CHALK, 'ms')
            write(c, t, self.last_at + .1 + k * .12, (x0 + x1) / 2, 1080, 'SEA v LAR', 'label', 30, RED, 'ms')
            ring(c, (x0 + x1) / 2, 1015, 138, 132, out(t, self.three_at + k * .06, .5), GOLD, 6, k)
        write(c, t, self.three_at, 510, 1230, self.weeks, 'label', 36, MUTED, 'ms')

@dataclass
class Clash:
    """Seattle against the Rams, no score yet: one of them takes the L."""
    week: object
    lose_at: float
    def draw(self, c, t, shot):
        box(c, 70, 480, 950, 1080, out(t, shot.start - .3, .5), CHALK, 7, 2); stroke(c, [(510, 600), (512, 1050)], 1, DIM, 6, 1)
        c.text(510, 560, self.week.upper(), 'label', 36, MUTED, 'ms')
        c.text(290, 660, 'SEA', 'label', 54, RED, 'ms'); c.text(730, 660, 'LAR', 'label', 54, RED, 'ms')
        k = int(t * 5) % 2
        c.text(290, 1000, '?', 'number', 300, GOLD if k else CHALK, 'ms'); c.text(730, 1000, '?', 'number', 300, CHALK if k else GOLD, 'ms')
        w = write(c, t, self.lose_at - .25, 510, 1230, 'SOMEBODY TAKES THE L', 'number', 84, GOLD, 'ms', fit=880)
        if w: underline(c, t, self.lose_at, 510 - w / 2, 510 + w / 2, 1252, CHALK, 6, 2)

@dataclass
class Climb:
    """Run the table: the Packers' wins drawn as a chalk line, one game at a time, from now to the end."""
    wins: object                                    # now
    most: object                                    # if they win out
    now: object                                     # the record now
    final: object                                   # the record at the end
    names: list
    runs_at: float
    end_at: float
    def draw(self, c, t, shot):
        stroke(c, [(110, 500), (110, 1170), (930, 1170)], out(t, shot.start - .3, .5), DIM, 6, 1)
        xs = [mix(170, 870, i / 4) for i in range(5)]; lo, hi = self.wins.value, self.most.value
        ys = [mix(1120, 560, (lo + i - lo) / (hi - lo)) for i in range(5)]; pts = list(zip(xs, ys))
        dashed(c, pts, 1, blend(BG, CHALK, .22), 4, 12, 16, t * 20)
        for i, (x, name) in enumerate(zip(xs, [self.now, *self.names])): c.text(x, 1240, name, 'number', 54 if i else 60, CHALK if i == 0 else MUTED, 'ms')
        q = sat((t - self.runs_at) / max(.4, self.end_at - self.runs_at))
        p = stroke(c, pts, q, GOLD, 10, 4, 2)
        for i, (x, y) in enumerate(pts):
            if q * 4 >= i - .02: c.circle(x, y, 16, GOLD); c.circle(x, y, 7, BG)
        if p: orbit(c, *p[-1], 34, 34, t)
        w = write(c, t, self.end_at - .15, 930, 470, self.final, 'number', 170, GOLD, 'rs')
        if w: write(c, t, self.end_at, 930 - w - 24, 470, 'IF THEY WIN OUT', 'label', 32, CHALK, 'rs')

@dataclass
class Gap:
    """Wins so far, in tally marks. A Seattle loss and a Rams loss each count like a Packers win."""
    rows: list                                      # (abbr, wins stat, wins text, colour)
    loss_at: list                                   # Seattle's loss, the Rams' loss
    win_at: float
    def draw(self, c, t, shot):
        ys = [560, 820, 1080]; ends = []
        for k, ((abbr, wins, text, color), y) in enumerate(zip(self.rows, ys)):
            c.text(60, y, abbr, 'number', 96, color)
            ends.append(tally(c, 230, y, wins.value, out(t, shot.start - .5, .7), color, 120, 30, 50, seed=k))
            c.text(960, y, text, 'number', 80, CHALK, 'rs')
        for k, at in enumerate(self.loss_at):
            g = out(t, at - .1, .35)
            if g > 0:
                c.text(640, ys[k], 'L', 'number', 120, blend(BG, GOLD, g), 'ms'); ring(c, 640, ys[k] - 42, 62, 66, out(t, at, .5), GOLD, 6, k)
        g = out(t, self.win_at - .25, .35)
        if g > 0:
            arrow(c, [(640, ys[1] + 30), (644, ys[2] - 150)], out(t, self.win_at - .25, .3), GOLD, 7, 3, 24)
            c.text(640, ys[2], 'W', 'number', 120, blend(BG, GOLD, g), 'ms'); ring(c, 640, ys[2] - 42, 62, 66, out(t, self.win_at, .5), GOLD, 6, 5)
            write(c, t, self.win_at + .1, 640, ys[2] + 70, 'LIKE A WIN', 'label', 34, GOLD, 'ms')

@dataclass
class Left:
    """Four games, four boxes that all need a W, and no room for error."""
    games: object
    names: list
    four_at: float
    again_at: float
    zero_at: float
    def draw(self, c, t, shot):
        w = write(c, t, shot.start - .35, 60, 700, self.games.show(), 'number', 430, GOLD) or c.measure(self.games.show(), 'number', 430)
        write(c, t, self.four_at, 100 + w, 560, 'GAMES', 'number', 140, CHALK)
        write(c, t, self.four_at + .1, 100 + w, 700, 'LEFT', 'number', 140, CHALK)
        for k, (x, name) in enumerate(zip(ROW, self.names)):
            q = out(t, self.again_at - .2 + k * .12, .4)
            box(c, x - 70, 800, x + 70, 940, q, CHALK, 6, k)
            if q > .5: c.text(x, 905, 'W', 'number', 90, blend(BG, GOLD, .35 + .25 * math.sin(t * 5 + k)), 'ms'); c.text(x, 995, name, 'label', 32, MUTED, 'ms')
        write(c, t, self.zero_at - .1, 60, 1170, 'ZERO ROOM', 'number', 120, CHALK)
        w = write(c, t, self.zero_at + .15, 60, 1300, 'FOR ERROR', 'number', 120, GOLD)
        if w: underline(c, t, self.zero_at + .3, 56, 66 + w, 1322, CHALK, 7, 5)

@dataclass
class Christmas:
    """Green Bay at Chicago, with chalk snow falling."""
    gb: object
    chi: object
    chi_at: float
    decide_at: float
    def draw(self, c, t, shot):
        for k in range(28):
            x = 80 + 860 * rnd(k, 3) + 20 * math.sin(t * 1.3 + k); y = 200 + (rnd(k, 5) * 1150 + t * 70 * (.6 + .6 * rnd(k, 9))) % 1150; s = 7 + 7 * rnd(k, 2)
            col = blend(BG, CHALK, .3)
            for a in (0, 1.05, 2.1): c.line([(x - s * math.cos(a), y - s * math.sin(a)), (x + s * math.cos(a), y + s * math.sin(a))], col, 3)
        oh(c, 270, 720, 110, out(t, shot.start - .2, .5), GOLD, 11, 1, 'GB', 100)
        ex(c, 760, 720, 95, out(t, self.chi_at - .2, .5), RED, 14, 2)
        c.text(515, 760, '@', 'number', 110, DIM, 'ms')
        c.text(270, 950, self.gb, 'number', 90, CHALK, 'ms'); c.text(270, 1010, 'GREEN BAY', 'label', 32, MUTED, 'ms')
        write(c, t, self.chi_at, 760, 950, self.chi, 'number', 90, CHALK, 'ms'); write(c, t, self.chi_at + .1, 760, 1010, 'CHICAGO', 'label', 32, MUTED, 'ms')
        write(c, t, self.decide_at - .1, 510, 1230, 'COULD DECIDE IT ALL', 'number', 110, GOLD, 'ms', fit=880)

@dataclass
class Ask:
    """The play is open: a dashed route to the end zone, and the question back to the viewer."""
    drop_at: float
    def draw(self, c, t, shot):
        c.rect(70, 200, 950, 320, blend(BG, GOLD, .12))
        for k in range(12): c.line([(80 + k * 74, 312), (120 + k * 74, 208)], blend(BG, GOLD, .26), 4)
        c.text(510, 288, 'PLAYOFFS?', 'number', 80, GOLD, 'ms')
        oh(c, 840, 1120, 62, out(t, shot.start - .2, .5), GOLD, 9, 2, 'GB', 58)
        route = smooth([(840, 1050), (760, 900), (860, 720), (780, 520), (840, 340)], 3)
        dashed(c, route, out(t, shot.start, 1.4), GOLD, 8, 26, 18, -t * 50)
        c.text(60, 620, 'CAN THEY', 'number', 170, CHALK); c.text(60, 790, 'DO IT?', 'number', 170, CHALK)
        write(c, t, self.drop_at - .1, 60, 1060, 'DROP YOUR', 'number', 100, GOLD)
        w = write(c, t, self.drop_at, 60, 1170, 'PREDICTION', 'number', 100, GOLD)
        if w: arrow(c, [(560, 1040), (575, 1170), (560, 1310)], out(t, self.drop_at + .3, .45), CHALK, 8, 2, 30)
