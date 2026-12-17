"""A sweater that is really knitted: every stitch has its own colour and its own light. The wolves in it are the games."""
import numpy as np
from stats import stat, say
from texture import noise, rgb, smooth
COLS = 120; ROWS = 216
RED, CREAM, GREEN, GOLD, DARK, GREY = '#B02238', '#FBF1DC', '#1F584D', '#F0B94E', '#5A0C1A', '#A9A6AD'
HOWL = ['..#...................', '.###..................', '..####................', '...#####...#..........', '....########..........', '.....#######..........', '......######..........', '......#######.........', '.....#########........', '.....###########......',
        '.....############.....', '......############....', '......#############...', '......####.########...', '......###...#######...', '......###...######..##', '......##....######.###', '......##.....####.####', '.....###....#########.']
SLEEP = ['.......#####....', '..#..#########..', '..##.##########.', '.####-##########', '.#####-#########', '##--##-#########', '#######---------', '.###---########-', '...############-', '....##########..']

def chart(wins, losses):
    """The knitting chart: one colour for every stitch."""
    g = np.zeros((ROWS, COLS), int)
    def put(art, x, y, v):
        for j, row in enumerate(art):
            for i, s in enumerate(row):
                if s != '.' and 0 <= x + i < COLS: g[y + j, x + i] = v if s == '#' else 4
    for x in range(COLS): g[17 + abs(x % 8 - 4), x] = 3; g[18 + abs(x % 8 - 4), x] = 1
    n = 0
    for y in (26, 47, 97, 118):
        for i in range(5):
            if n < wins: put(HOWL, i * 24 + 1, y, 1); n += 1
    g[68:95] = 2; g[68] = g[94] = 1; g[70] = g[92] = 3
    for i in range(losses): put(SLEEP, 1 + i * 17, 141, 5)
    for x in range(COLS):                                           # below the captions: pines and snow, as on any good winter sweater
        u = abs(x % 24 - 12)
        for j in range(16):
            if u <= (j % 5) + j // 5 * 1.5 and j < 15: g[174 + j, x] = 2
            if j == 15 and u == 0: g[174 + j, x] = 3
        for j in range(-3, 4):
            v = 12 - u
            if (v == 0 or j == 0 or v == abs(j)) and v <= 3 and v + abs(j) < 5: g[182 + j, x] = 1
        g[194 + abs(x % 8 - 4), x] = 1; g[195 + abs(x % 8 - 4), x] = 3
    return g

def knit(g):
    colours = np.array([rgb(v) for v in (RED, CREAM, GREEN, GOLD, DARK, GREY)])
    def make(w, h):
        s = w / COLS; y, x = np.mgrid[0:h, 0:w].astype('float32'); col = np.clip((x / s).astype(int), 0, COLS - 1); u = np.abs((x / s) % 1 - .5) * 2
        return colours[g[np.clip((y / s + .62 * u).astype(int), 0, ROWS - 1), col]].astype('float32')
    return make

def stitches(w, h):
    """The light on every stitch, from the top left, to multiply with."""
    s = w / COLS; y, x = np.mgrid[0:h, 0:w].astype('float32'); p = (x / s) % 1 - .5; u = np.abs(p) * 2; v = (y / s + .62 * u) % 1
    body = np.clip(1 - (np.abs(v - .5) * 2) ** 2.6, 0, 1) * np.clip(1 - (np.abs(u - .5) * 2) ** 3.2, 0, 1); lit = .40 + .70 * body ** .6
    lit = lit * (1 + .14 * (.5 - v) - .08 * np.sign(p)); twist = np.sin((v * 2.2 + u * 1.6) * 3 * np.pi) * .05; fuzz = (noise(w, h, 3.2 * w / 1080, 5, 2) - .5) * .22
    X, Y = x / w * 1080, y / w * 1080; wave = noise(w, h, 700 * w / 1080, 11, 2) * 5                              # folds fall from the shoulders
    folds = .12 * np.sin((X * .8 + Y * .42) / 118 + wave) * (.35 + .65 * np.abs(X - 520) / 560); side = 1.13 - .25 * (x / w) - .08 * (y / h)
    return np.repeat(np.clip((lit + twist + fuzz) * (side + folds), 0, 1)[:, :, None], 3, 2).astype('float32')

def collar(w, h):
    """The neck: ribs that follow a curve, and the dark inside."""
    k = w / 1080; y, x = np.mgrid[0:h, 0:w].astype('float32') / k; cx, cy, r = 540, -250, 325; d = np.hypot((x - cx) * .86, y - cy); a = np.arctan2(y - cy, (x - cx) * .86)
    rib = .5 + .5 * np.sin(a * 92); q = (d - r) / 66; purl = .88 + .12 * np.sin(d * .62 + np.cos(a * 92) * 1.2); light = np.clip((.45 + .6 * rib ** .7) * purl * (1 - .55 * np.abs(q - .45) ** 1.6) * (1.12 - .34 * x / 1080), 0, 1)
    inside = rgb('#2B060C') * (1 - .5 * np.clip((r - d) / 200, 0, 1))[:, :, None]; col = rgb(GREEN) * 1.3 * light[:, :, None]; on = smooth(0, 2, d - r)[:, :, None]
    return np.dstack([np.clip(inside * (1 - on) + col * on, 0, 1), smooth(0, 2, r + 66 - d)]).astype('float32')

def draw(c):
    wins, losses, rate = (stat(f'wolves_2027_{k}') for k in ('wins', 'losses', 'win_pct')); c.paint('knit', knit(chart(wins.value, losses.value)))
    places = ((220, wins.show(), 182, CREAM, 'WINS'), (512, losses.show(), 182, '#C9C6CC', 'LOSSES'), (788, say('{}%', rate), 116, GOLD, 'WIN RATE'))
    for x, s, size, fill, _ in places: c.text(x, 786, s, 'number', size, fill, 'ms', edge=(DARK, 6))                         # before the light, so they are wool too
    c.paint('stitches', stitches, mode='multiply')
    for x, _, _, _, name in places: c.text(x, 821, name, 'label', 28, CREAM, 'ms')
    with c.layer(opacity=.6, blur=16, mode='multiply'): c.circle(556, -232, 420, '#1A0206')
    c.paint('collar', collar, 0, 0, 1080, 240)
