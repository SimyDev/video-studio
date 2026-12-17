"""The pack at night. A wolf for every game: eyes that glow are wins, eyes that are shut are losses. The moon is up on the left."""
import numpy as np
from kit import blend
from stats import stat, say
from texture import grain, noise, ramp, rgb, shade, smooth
HALF = [(0, -46), (14, -50), (30, -60), (44, -92), (60, -122), (74, -88), (80, -52), (84, -26), (98, -6), (92, 2), (108, 22), (96, 26), (106, 48), (90, 48), (94, 70), (76, 66), (74, 86), (58, 80), (48, 98), (34, 112), (18, 122), (0, 125)]
EAR = [(40, -62), (50, -88), (60, -108), (68, -84), (72, -56), (58, -50)]
EYE = 'M-17,5 C-12,-6 2,-11 16,-9 C15,2 6,9 -4,9 C-10,9 -14,8 -17,5 Z'

def fog(w, h):
    y, x = np.mgrid[0:h, 0:w].astype('float32'); y /= h; x /= w; n = noise(w, h, w * .6, 5, 4); moon = np.clip(1 - np.hypot((x - .2) * 1.1, (y - .05) * 1.5) / .75, 0, 1) ** 1.6
    a = moon * (.55 + .6 * n); return np.clip(rgb('#05080C') * (1 - a[:, :, None]) + rgb('#5E8699') * a[:, :, None], 0, 1).astype('float32')

def fur(c, x, y, s, rng, pts, tone, n, length, turn=0.):
    """Hairs that start at points of the face and lie away from the nose."""
    fine = min(1., 1.1 / s); n = int(n * max(1, s * 1.5)); length *= .5 + .5 * fine
    for _ in range(n):
        u, v = pts[rng.integers(len(pts))]; u += rng.normal(0, 7); v += rng.normal(0, 7); a = np.arctan2(v - 60, u * 1.3) + rng.normal(0, .16) + turn; q = length * rng.uniform(.6, 1.2)
        dx, dy = np.cos(a), np.sin(a); t = 1.4 * fine ** 1.3; bend = rng.normal(0, .12); c.area([(x + (u - dy * t) * s, y + (v + dx * t) * s), (x + (u + dy * t) * s, y + (v - dx * t) * s), (x + (u + q * np.cos(a + bend)) * s, y + (v + q * np.sin(a + bend)) * s)], tone[rng.integers(len(tone))])

def wolf(c, x, y, s, depth, awake, rng):
    """depth: 0 far away in the mist, 1 right in front of you."""
    base, lit, mask = blend('#1B2B35', '#0E161D', depth), blend('#5F8290', '#A3BFCB', depth), blend('#2A3F4B', '#1D2A33', depth); at = lambda p: [(x + u * s, y + v * s) for u, v in p]; left = [(-u, v) for u, v in HALF]
    c.area(at([(-80, 30), (-96, 130), (-104, 330), (104, 330), (96, 130), (80, 30)]), blend('#131F27', '#05080C', depth))
    c.area(at([(u - 2.2, v - 2.6) for u, v in left] + [(0, 60)]), lit); c.area(at([(u - 1.5, v - 2.5) for u, v in HALF] + [(0, 60)]), blend(base, lit, .45)); c.area(at(left[::-1] + HALF), base)
    for m in (-1, 1): c.area(at([(m * u, v) for u, v in EAR]), blend(base, '#000000', .5))
    for m in (-1, 1): c.area(at([(0, 34), (m * 22, 20), (m * 52, 30), (m * 84, 30), (m * 70, 62), (m * 44, 84), (m * 26, 104), (0, 112)]), mask if m > 0 else blend(mask, lit, .28))
    n = int(230 * min(2.6, max(.7, s))); side = [(-u * .9, v * .95) for u, v in HALF[7:19]]; cheek = [(-u * q, v * q + 8) for u, v in HALF[9:18] for q in (.6, .75)]; brow = [(-u, v) for u in (4, 14, 24, 36, 48, 60) for v in (-44, -34, -24)]
    ears = [(-u, v) for u, v in ((34, -66), (42, -82), (50, -98), (57, -110), (76, -80), (80, -62))]; right = lambda pts: [(-u, v) for u, v in pts]
    tones = lambda a, b: [blend(lit, base, q) for q in np.linspace(a, b, 5)]
    fur(c, x, y, s, rng, side, tones(0, .6), n, 20); fur(c, x, y, s, rng, right(side), tones(.5, .95), n, 20)
    fur(c, x, y, s, rng, ears, tones(.2, .7), n // 3, 10); fur(c, x, y, s, rng, right(ears), tones(.55, .95), n // 3, 10)
    fur(c, x, y, s, rng, cheek, tones(.15, .6), n, 15); fur(c, x, y, s, rng, right(cheek), tones(.5, .9), n, 15)
    fur(c, x, y, s, rng, brow, tones(.35, .85), n, 12); fur(c, x, y, s, rng, right(brow), tones(.65, 1), n, 12)
    nose = [(0, -30), (-10, -14), (-13, 12), (-17, 44), (-21, 70), (-18, 92), (-8, 104), (0, 106)]; c.area(at(nose + [(-u, v) for u, v in nose[::-1]]), blend(base, lit, .16))
    for i in range(7): q = i / 7; c.area(at([(-2 * q, -28 + 4 * i), (-10 + 8 * q, -12), (-13 + 10 * q, 12), (-17 + 13 * q, 44), (-20 + 14 * q, 68), (-8 + 5 * q, 72), (-3 * q, 30)]), blend(base, lit, .2 + .045 * i))
    fur(c, x, y, s, rng, [(-16, 60), (-17, 78), (-14, 92), (-12, 30)], tones(.25, .6), n // 5, 8); fur(c, x, y, s, rng, [(16, 60), (17, 78), (14, 92), (12, 30)], tones(.6, .9), n // 5, 8)
    c.area(at([(-17, 80), (-10, 74), (10, 74), (17, 80), (12, 93), (4, 99), (-4, 99), (-12, 93)]), '#020304'); c.area(at([(-11, 79), (-4, 77), (-2, 80), (-9, 83)]), blend(lit, '#020304', .35)); c.line(at([(0, 99), (0, 106), (-16, 113)]), '#020304', 2.4 * s); c.line(at([(0, 106), (16, 113)]), '#020304', 2.4 * s)
    for m in (-1, 1):
        ex, ey = x + m * 35 * s, y + 8 * s
        c.path('M-24,8 C-14,-12 4,-18 24,-15 C20,6 8,16 -6,15 C-14,14 -20,12 -24,8 Z', ex, ey, s, '#020304', 0, m < 0)
        if awake:
            c.path(EYE, ex, ey, s * 1.08, '#FFB52E', 0, m < 0); c.circle(ex + m * 1 * s, ey - 1 * s, 7.6 * s, '#FFD766'); c.circle(ex + m * 1 * s, ey - 1 * s, 4.6 * s, '#120A02'); c.circle(ex - 4 * s, ey - 5 * s, 1.3 * s, '#FFFFFF')
        else: c.line([(ex + m * u * s, ey + v * s) for u, v in ((-17, 2), (-8, 6), (2, 5), (15, -4))], blend(lit, '#FFFFFF', .1), max(1.6, 2.6 * s))

def draw(c):
    rng = np.random.default_rng(3); wins, losses, rate = (stat(f'wolves_2027_{k}') for k in ('wins', 'losses', 'win_pct')); games = wins.value + losses.value
    c.paint('fog', fog); rows = [(8, 250, .50, .0), (7, 408, .62, .2), (6, 590, .76, .42), (5, 800, .94, .65), (1, 1010, 1.75, 1.)]; spots = []
    for n, y, s, depth in rows: spots += [(540 + (i - (n - 1) / 2) * 1010 / max(n, 1) * (1.0 if n > 1 else 0) + rng.uniform(-6, 6) * (n > 1), y + rng.uniform(-12, 12) * (n > 1), s, depth) for i in range(n)]
    spots = spots[-games:]; shut = {2, 6, 9, 13, 17, 20, 24}; shut = set(sorted(shut)[:losses.value]); glow = []; last = 0.
    for i, (x, y, s, depth) in enumerate(spots):
        if depth != last: c.paint(f'mist{i}', ramp([(0, '#27404D'), (1, '#05080C')]), 0, 0, 1080, 1920, mode='normal', opacity=.16); last = depth
        wolf(c, x, y, s, depth, i not in shut, rng)
        if i not in shut: glow += [(x + m * 35 * s, y + 8 * s, s) for m in (-1, 1)]
    with c.layer(opacity=.55, blur=13, mode='screen'):
        for x, y, s in glow: c.circle(x, y, 17 * s, '#FF8A12')
    with c.layer(opacity=.35, blur=34, mode='screen'):
        for x, y, s in glow: c.circle(x, y, 34 * s, '#FF7A00')
    c.paint('floor', lambda w, h: np.dstack([np.zeros((h, w, 3)) + rgb('#05080C'), np.repeat(smooth(.0, .45, np.linspace(0, 1, h))[:, None], w, 1)]).astype('float32'), 0, 1090, 1080, 1920)
    c.text(60, 1318, wins.show(), 'number', 244, '#FFB52E'); c.text(64, 1366, 'WINS, EYES OPEN', 'label', 31, '#EEF3F5')
    c.text(960, 1250, losses.show(), 'number', 120, '#A9BDC8', 'rs'); c.text(960, 1286, 'LOSSES, EYES SHUT', 'label', 25, '#A9BDC8', 'rs'); c.text(960, 1366, say('{} WIN RATE', say('{}%', rate)), 'label', 40, '#EEF3F5', 'rs')
    c.paint('edge', shade(.55, (.45, .42))); c.paint('grain', grain(.014), mode='add')
