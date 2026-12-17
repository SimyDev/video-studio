"""A forest cut in wood: the wins are pines still standing, the losses are stumps. Light comes from the sun, behind on the left."""
import numpy as np
from stats import stat, say
from texture import grain, noise, paper, rgb, smooth
PAPER, INK, SKY, SUN, RED, MID = '#F1E7D0', '#132B2E', '#7FB0AB', '#F0A22E', '#D9482B', '#2F6664'
WOLF = ('M0,72 C4,64 18,58 34,52 C42,42 52,34 62,30 L68,2 C78,10 84,20 88,28 L98,8 C104,18 108,30 110,40 C130,46 150,52 172,54 C210,50 250,58 290,58 C320,58 342,66 354,84 '
        'C374,100 394,130 406,176 C410,196 404,214 396,224 C384,206 374,180 360,150 C356,160 352,166 350,172 C352,190 366,204 368,216 C366,240 362,262 362,284 L368,296 L338,296 '
        'C340,286 344,262 344,240 C344,228 336,216 322,200 C312,186 300,176 286,170 C260,178 220,184 190,178 C188,200 184,240 186,280 L192,296 L162,296 C164,286 168,262 164,220 '
        'C160,200 152,186 146,174 C130,162 112,142 104,118 C92,112 76,104 62,98 C44,98 24,94 8,88 C0,84 -2,78 0,72 Z')
FAR_LEGS = ('M152,160 C148,200 138,240 126,284 L130,296 L102,296 C108,280 118,240 120,200 C122,186 124,170 126,150 Z', 'M332,160 C324,200 312,215 318,240 C316,260 310,280 308,296 L278,296 C284,284 294,262 294,240 C290,215 292,190 294,160 Z')

def cut(c, x, y, length, width, angle, fill):
    """One push of the gouge: a sliver that is thin at both ends."""
    a = np.radians(angle); dx, dy = np.cos(a), np.sin(a); u = np.linspace(0, 1, 9); w = np.sin(np.pi * u ** .8) * width / 2
    up = [(x + dx * length * t - dy * v, y + dy * length * t + dx * v) for t, v in zip(u, w)]; low = [(x + dx * length * t + dy * v, y + dy * length * t - dx * v) for t, v in zip(u, w)]
    c.area(up + low[::-1], fill)

def pine(c, x, base, h, wide, ink, light, rng):
    """Boughs that hang, with a ragged lower edge, and cuts of light on the side of the sun."""
    tiers = 11; left, right, boughs = [], [], []
    for i in range(tiers):
        q = (i + 1) / tiers; y = base - h + h * .93 * q ** 1.08; reach = wide / 2 * (.1 + .9 * q) * rng.uniform(.84, 1.1)
        for side, out in ((-1, left), (1, right)):
            r = reach * rng.uniform(.9, 1.1); dip = h * .022; out.append((x + side * r, y + dip)); boughs.append((side, r, y, q))
            for s in (.82, .66, .5): out += [(x + side * r * s, y - h * .012 * (1 - s)), (x + side * r * (s - .05), y + dip * .75)]
            out.append((x + side * r * .3, y - h * .02))
    c.area([(x, base - h - 6)] + right + [(x + wide * .045, base - h * .06), (x + wide * .055, base)] + [(x - wide * .055, base), (x - wide * .045, base - h * .06)] + left[::-1], ink)
    for side, r, y, q in boughs:
        if q < .16: continue
        if side < 0:
            for s in (.0, .3, .58): cut(c, x - r * (.2 + s * .8), y - h * (.048 - .03 * s), r * .34, 2.5 + 4.5 * q, 152, light)
        elif rng.random() < .55: cut(c, x + r * .22, y - h * .038, r * .34, 2 + 2 * q, 28, light)

def stump(c, x, y, r, rng):
    """Cut wood: a ring for every year, bark, roots in the snow."""
    h = r * .95; e = .36
    cut(c, x + r * .4, y + h * .85, r * 3.1, r * .5, 12, SKY)
    c.area([(x - r, y), (x - r * 1.0, y + h * .6), (x - r * 1.42, y + h * 1.06), (x - r * .72, y + h * .96), (x - r * .3, y + h * 1.2), (x + r * .12, y + h * 1.0), (x + r * .75, y + h * 1.16), (x + r * .86, y + h * .9), (x + r * 1.5, y + h * 1.0), (x + r, y + h * .55), (x + r, y)], INK)
    for k in range(9): u = -.9 + k * .2; cut(c, x + r * u, y + r * e * np.sqrt(1 - u * u) + 5, h * rng.uniform(.35, .7), 3.6 if u < .1 else 2.2, 90 + 6 * u, PAPER)
    ring = lambda s, fill: c.area([(x + r * s * np.cos(a) * (1 + .03 * np.sin(3 * a + s * 5)), y + r * e * s * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 60)], fill)
    ring(1.06, INK); ring(.97, RED)
    for s in (.76, .54, .33): ring(s, PAPER); ring(s - .07, RED)
    ring(.12, INK); cut(c, x, y, r * .9, 4, 14, INK)

def axe(c, x, y):
    c.path('M0,0 C40,-60 70,-120 86,-190 L104,-186 C92,-110 60,-46 18,10 Z', x, y, 1.0, INK); c.path('M-30,-22 C-10,-30 14,-26 36,-12 L24,34 C8,30 -20,40 -44,52 C-50,24 -44,-4 -30,-22 Z', x, y, .95, INK)
    cut(c, x - 34, y + 34, 50, 7, -80, PAPER); cut(c, x + 24, y - 30, 130, 5, -66, PAPER)

def worn(w, h):
    """Where the ink did not take, so the paper comes through."""
    k = w / 1080; n = noise(w, h, 5 * k, 4, 2) * .6 + noise(w, h, 190 * k, 8, 3) * .4; g = noise(w, h, 700 * k, 2, 2)
    return np.dstack([np.broadcast_to(rgb(PAPER), (h, w, 3)), smooth(.69, .74, n + (g - .5) * .06) * .75]).astype('float32')

def paw(c, x, y, s, turn, fill):
    a = np.radians(turn); at = lambda u, v: (x + s * (u * np.cos(a) - v * np.sin(a)), y + s * (u * np.sin(a) + v * np.cos(a)) * .62)
    egg = lambda u, v, p, q, t: c.area([at(u + p * np.cos(k) * np.cos(t) - q * np.sin(k) * np.sin(t), v + p * np.cos(k) * np.sin(t) + q * np.sin(k) * np.cos(t)) for k in np.linspace(0, 2 * np.pi, 28)], fill)
    for u, v, t in ((-17, -10, -.3), (-7, -25, -.1), (7, -25, .1), (17, -10, .3)): egg(u, v, 5.6, 9, t); c.area([at(u * 1.1 - 2, v - 10), at(u * 1.2, v - 17), at(u * 1.1 + 2, v - 10)], fill)
    c.area([at(u, v) for u, v in ((0, -8), (8, -2), (14, 8), (12, 16), (4, 13), (-4, 13), (-12, 16), (-14, 8), (-8, -2))], fill)

def draw(c):
    rng = np.random.default_rng(12); wins, losses, rate = (stat(f'wolves_2027_{k}') for k in ('wins', 'losses', 'win_pct')); sx, sy, sr = 510, 452, 318
    c.paint('paper', paper(PAPER, .04, .03))
    edge = [(26, 30)] + [(x, 26 + rng.uniform(-4, 4)) for x in range(60, 1040, 70)] + [(1054, 30), (1052, 1180), (28, 1180)]; c.area(edge, SKY)
    for ring in range(9):                                           # the sky is cut in rings around the sun
        r = sr + 44 + ring * 66; n = int(r * 2 * np.pi / 66)
        for i in range(n):
            a = 2 * np.pi * (i + rng.uniform(-.25, .25) + ring % 2 * .5) / n; x, y = sx + r * np.cos(a), sy + r * np.sin(a)
            if 50 < x < 1010 and 50 < y < 1000: cut(c, x, y, rng.uniform(34, 54), rng.uniform(5, 9), np.degrees(a), PAPER)
    c.circle(sx, sy, sr + 16, PAPER); c.circle(sx, sy, sr, SUN)
    for i in range(64):
        a = 2 * np.pi * i / 64; r = sr - rng.uniform(24, 40); cut(c, sx + r * np.cos(a), sy + r * np.sin(a), 30, 6, np.degrees(a), PAPER)
    c.text(sx, 560, wins.show(), 'number', 330, INK, 'ms'); c.text(sx, 628, 'WINS, STILL STANDING', 'label', 33, INK, 'ms')
    hill = lambda x: 1030 + 26 * np.sin(x / 210) - 12 * np.sin(x / 90)
    back = wins.value * 11 // 20; front = wins.value - back
    for i in range(back): x = 96 + i * 888 / (back - 1); pine(c, x, 1035, rng.uniform(300, 350) + 52 * abs(x - 510) / 450, 128, MID, SKY, rng)
    for i in range(front): x = 140 + i * 800 / (front - 1); pine(c, x, hill(x) + 26, rng.uniform(262, 300) + 60 * abs(x - 510) / 450, 136, INK, PAPER, rng)
    c.area([(0, 1920), (0, 1080)] + [(x, hill(x) + 22 + rng.uniform(-3, 3)) for x in range(0, 1081, 18)] + [(1080, 1920)], PAPER)
    for i in range(46): x = rng.uniform(30, 1000); cut(c, x, hill(x) + rng.uniform(34, 330), rng.uniform(40, 120), rng.uniform(3, 6), rng.uniform(2, 10), SKY)
    for d in FAR_LEGS: c.path(d, 62, 1058, .58, MID)
    c.path(WOLF, 62, 1058, .58, INK)
    for x, y, q, t in ((92, 1094, 17, 150), (150, 1088, 40, 14), (196, 1096, 44, 8), (246, 1099, 40, 6), (126, 1112, 26, 60), (170, 1112, 34, 40), (214, 1118, 30, 30), (272, 1108, 22, 50), (288, 1140, 24, 104)): cut(c, x, y, q, 4.5, t, PAPER)
    c.area([(86, 1085), (94, 1080), (97, 1086)], SUN)
    cut(c, 70, 1236, 330, 12, 4, SKY)
    spots = [(408, 1112, 37), (578, 1100, 36), (748, 1112, 38), (960, 1104, 38), (478, 1206, 52), (672, 1208, 53), (906, 1204, 55)]
    for x, y, r in spots[:losses.value]: stump(c, x, y, r, rng)
    axe(c, 800, 1236)
    drift = lambda x, y: y + 24 * np.sin(x / 170 + y) + 9 * np.sin(x / 61)
    for y, f in ((1610, SKY), (1730, MID), (1840, INK)):           # the snow nearer to you, in shadow
        c.area([(0, 1920)] + [(x, drift(x, y) + rng.uniform(-2, 2)) for x in range(0, 1081, 15)] + [(1080, 1920)], f)
        for _ in range(34): x = rng.uniform(0, 1060); cut(c, x, drift(x, y) + rng.uniform(16, 100), rng.uniform(40, 130), rng.uniform(4, 8), rng.uniform(-6, 8), {SKY: PAPER, MID: SKY, INK: MID}[f])
    for i in range(9): paw(c, 1010 - i * 112, 1696 - i * 12 + (i % 2) * 46, 1.25, -80, INK)
    c.text(60, 1366, losses.show(), 'number', 150, RED); w = c.measure(losses.show(), 'number', 150); c.text(84 + w, 1312, 'LOSSES,', 'label', 36, INK); c.text(84 + w, 1358, 'CUT DOWN', 'label', 36, INK)
    c.rect(500, 1280, 1080, 1372, INK)                              # a felled log, with its cut end on the left
    for i in range(34): cut(c, rng.uniform(540, 1040), rng.choice([rng.uniform(1284, 1296), rng.uniform(1358, 1369)]), rng.uniform(30, 80), 4, 0, PAPER)
    for s, f in ((1, INK), (.9, RED), (.68, PAPER), (.6, RED), (.4, PAPER), (.32, RED), (.12, INK)): c.area([(506 + 26 * s * np.cos(a), 1326 + 48 * s * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 50)], f)
    c.text(556, 1345, say('{} WIN RATE', say('{}%', rate)), 'label', 50, PAPER, fit=396)
    c.paint('worn', worn); c.paint('grain', grain(.022), mode='add')
