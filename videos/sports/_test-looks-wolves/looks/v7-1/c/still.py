"""The catch on the ice, seen from above: perch around the hole for the wins, old boots for the losses. Light from the top left."""
import numpy as np
from stats import stat, say
from texture import grain, noise, rgb, shade, smooth
CX, CY = 530, 668
BODY = 'M0,0 C14,-13 34,-25 62,-31 C100,-37 138,-27 170,-12 C180,-8 190,-7 198,-7 L198,7 C188,7 178,9 168,14 C136,29 98,35 64,29 C36,24 12,14 0,0 Z'
BACK = 'M0,0 C14,-13 34,-25 62,-31 C100,-37 138,-27 170,-12 C180,-8 190,-7 198,-7 L198,-1 C170,-3 140,-12 104,-14 C66,-16 30,-10 0,0 Z'
BELLY = 'M4,3 C14,14 36,24 64,29 C98,35 136,29 168,14 C150,14 130,18 100,18 C64,18 30,10 4,3 Z'
TAIL = 'M194,-7 C206,-12 220,-24 236,-28 C230,-14 227,-6 226,0 C227,8 230,16 236,28 C220,24 206,12 194,7 Z'
FIN1 = 'M62,-30 C66,-42 72,-50 78,-52 L84,-46 L90,-50 L95,-43 L101,-46 L106,-39 L112,-40 L118,-29 C100,-35 80,-35 62,-30 Z'
FIN2 = 'M126,-28 C130,-38 138,-40 144,-36 C150,-30 156,-22 160,-16 Z'
PELVIC = 'M72,28 C78,40 88,46 98,44 C98,38 96,32 92,28 Z'; ANAL = 'M128,24 C132,36 142,38 150,32 C150,26 150,22 150,18 Z'
PECTORAL = 'M54,4 C66,2 80,8 88,16 C76,20 62,16 54,4 Z'; GILL = 'M44,-24 C56,-12 56,12 44,22 C50,10 50,-10 44,-24 Z'
BARS = ['M66,-31 L76,-32 C74,-14 74,0 70,14 C66,0 66,-14 66,-31 Z', 'M88,-33 L99,-33 C96,-12 96,2 92,16 C88,0 88,-16 88,-33 Z', 'M111,-31 L121,-29 C118,-10 118,2 114,15 C110,0 110,-14 111,-31 Z',
        'M133,-26 L142,-23 C139,-8 139,2 136,12 C132,0 132,-10 133,-26 Z', 'M154,-18 L161,-15 C159,-6 159,2 157,8 C153,0 153,-6 154,-18 Z']
BOOT = 'M8,0 C28,-7 60,-7 78,0 C79,34 80,62 84,80 C104,86 132,94 142,110 C147,120 147,130 145,136 L4,136 C0,120 8,90 10,66 C11,42 10,20 8,0 Z'
SOLE = 'M2,134 L147,134 L147,150 L82,150 L78,144 L52,144 L48,152 L2,152 Z'; CUFF = 'M4,-2 C26,-12 62,-12 82,-2 L82,16 C60,8 28,8 6,16 Z'; TOE = 'M100,88 C124,92 142,104 146,120 L145,136 L104,136 C92,120 92,100 100,88 Z'

def ice(w, h):
    """Wind-blown snow on blue ice."""
    k = w / 1080; n = noise(w, h, 560 * k, 3, 6); y, x = np.mgrid[0:h, 0:w].astype('float32') / k; warp = noise(w, h, 420 * k, 9, 3) * 340
    ridge = (y * .86 + x * .5 + warp) / 58; drift = (ridge % 1) ** 1.8 * smooth(1, .86, ridge % 1); snow = smooth(.40, .56, n + drift * .05)      # wind ripples: a long slope, then a short one
    edge = smooth(.40, .47, n) * (1 - smooth(.47, .56, n)); col = rgb('#8FC3D8') * (1 - snow[:, :, None]) + rgb('#F4F8FB') * snow[:, :, None]
    glass = (noise(w, h, 150 * k, 31, 3) - .5) * .22 * (1 - snow); lit = 1.02 - .08 * x / 1080 - .06 * y / 1920 - drift * .085 * snow - edge * .05 + glass
    return np.clip(col * lit[:, :, None], 0, 1).astype('float32')

def water(w, h):
    y, x = np.mgrid[0:h, 0:w].astype('float32') / w - .5; d = np.hypot(x, y) * 2; n = noise(w, h, w * .22, 21, 3); ripple = np.sin(d * 34 + n * 5) * .5 + .5
    col = rgb('#04141E') * (1 - d[:, :, None] * .55) + rgb('#125066') * (d[:, :, None] * .55); sheen = np.clip(-x - y * 1.1, 0, 1) * ripple * .3 * d
    return np.clip(col + (sheen[:, :, None] * rgb('#BFE6F2')), 0, 1).astype('float32')

def rough(r, seed, amount, n=150):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); rng = np.random.default_rng(seed); p = sum(rng.uniform(.3, 1) / f * np.sin(a * f + rng.uniform(0, 6.3)) for f in (3, 5, 8, 13, 21)); rr = r + amount * p
    return [(CX + q * np.cos(t), CY + q * np.sin(t)) for q, t in zip(rr, a)]

def fish(c, x, y, turn, s, flip, tone):
    """A yellow perch. It lies on its side, with its head at x, y."""
    body, back, belly = tone; t = turn; f = (1, -1 if flip else 1)
    def p(d, fill): c.path(mirror(d) if flip else d, x, y, s, fill, t)
    p(TAIL, '#C9702A'); p(FIN1, '#6E6A2C'); p(FIN2, '#8A7A30'); p(PELVIC, '#EE6A24'); p(ANAL, '#EE6A24'); p(BODY, body); p(BACK, back); p(BELLY, belly)
    for b in BARS: p(b, '#2F3A1C')
    p(GILL, '#5B5A22'); p(PECTORAL, '#F08A35')
    a = np.radians(t); at = lambda u, v: (x + s * (u * np.cos(a) - v * f[1] * np.sin(a)), y + s * (u * np.sin(a) + v * f[1] * np.cos(a)))
    c.circle(*at(25, -8), 7.4 * s, '#F4D35E'); c.circle(*at(25, -8), 4.6 * s, '#11140C'); c.circle(*at(23.4, -9.8), 1.6 * s, '#FFFFFF'); c.line([at(1, 1), at(14, 4)], '#4A4418', 2 * s)
    for u in range(60, 176, 9):
        for v in (-18, -9, 0, 9):
            if abs(v) < 27 - (u - 60) * .16: c.line([at(u, v - 3), at(u + 2.6, v), at(u, v + 3)], '#FFF0A8' if v < 0 else '#FFF7D6', 1.0 * s)

def mirror(d):
    out, i = [], 0
    for t in d.replace(',', ' ').replace('C', ' C ').replace('L', ' L ').replace('M', ' M ').replace('Z', ' Z ').split():
        if t.isalpha(): out.append(t); i = 0
        else: out.append(t if i % 2 == 0 else f'{-float(t):g}'); i += 1
    return ' '.join(out)

def boot(c, x, y, s, turn, flip, tone):
    leather, dark = tone; p = lambda d, fill: c.path(d, x, y, s, fill, turn, flip, (74, 74)); a = np.radians(turn); m = -1 if flip else 1
    at = lambda u, v: (x + s * ((u - 74) * m * np.cos(a) - (v - 74) * np.sin(a)), y + s * ((u - 74) * m * np.sin(a) + (v - 74) * np.cos(a)))
    p(BOOT, leather); p('M8,0 C18,-4 24,-5 30,-6 C30,40 24,90 26,136 L4,136 C0,120 8,90 10,66 C11,42 10,20 8,0 Z', dark); p(TOE, dark); p(SOLE, '#1E1A18'); p(CUFF, '#D8C7A6')
    c.line([at(98, 92), at(93, 108), at(101, 132)], '#E8D3A8', 1.6 * s)
    for i in range(5): v = 24 + i * 13; c.line([at(58, v), at(80 + i * 2.4, v + 6)], '#F0E2C4', 3 * s); c.circle(*at(56, v), 2.6 * s, '#C9A14A')
    c.line([at(82, 30), at(98, 20), at(108, 34), at(100, 44)], '#F0E2C4', 2.6 * s); c.line([at(34, 30), at(36, 70), at(34, 110)], '#FFFFFF22' if False else leather, 2 * s); p('M112,98 C122,100 130,106 134,112 C126,110 118,106 112,98 Z', '#F3DDB4')

def rod(c):
    """A short ice rod under the captions, with its reel, line and bobber."""
    a = np.radians(-7); at = lambda u, v: (70 + u * np.cos(a) - v * np.sin(a), 1760 + u * np.sin(a) + v * np.cos(a)); q = lambda p, f: c.area([at(*v) for v in p], f)
    def reel(dx, dy, f, g):
        x, y = at(236, 62); c.line([at(236 + dx, 8 + dy), (x + dx, y + dy)], g, 14); c.circle(x + dx, y + dy, 46, f); return x, y
    line = [at(880, -6), at(930, 40), at(900, 96), at(820, 110), at(760, 84), at(700, 96), at(640, 130)]; u = np.linspace(0, len(line) - 1, 80); loop = [(np.interp(t, range(len(line)), [p[0] for p in line]), np.interp(t, range(len(line)), [p[1] for p in line])) for t in u]
    loop = [tuple(np.mean(loop[max(0, i - 6):i + 7], axis=0)) for i in range(80)]
    with c.layer(opacity=.5, blur=8, mode='multiply'):
        q([(0, -2), (330, 6), (880, 10), (880, 18), (330, 34), (0, 38)], '#4F7F9C'); x, y = at(236, 62); c.circle(x + 12, y + 16, 47, '#4F7F9C'); x, y = loop[-1]; c.circle(x + 12, y + 16, 30, '#4F7F9C')
    c.line(loop, '#3C6F87', 2.4); q([(300, -8), (880, -5), (880, 0), (300, 10)], '#B8352A'); q([(300, -8), (880, -5), (880, -3.4), (300, -4)], '#F08A6E')
    for g in (430, 570, 700, 810): q([(g, -8), (g + 9, -8), (g + 9, 4), (g, 4)], '#E8C15A'); c.circle(*at(g + 4, 14), 8, None, '#7D8C94', 3)
    q([(0, -16), (12, -22), (150, -18), (200, -13), (200, 14), (150, 20), (12, 24), (0, 18)], '#C99A62'); q([(0, -16), (12, -22), (150, -18), (200, -13), (200, -7), (12, -12), (0, -8)], '#E7C392'); q([(196, -13), (282, -11), (282, 12), (196, 14)], '#1D2A31'); q([(280, -14), (312, -9), (312, 10), (280, 15)], '#C99A62')
    for i in range(26): v = (i * 37 % 29) - 12; u0 = 8 + i * 7; c.line([at(u0, v), at(u0 + 7, v + 2)], '#8F6336', 2.4)
    x, y = reel(0, 0, '#1D2A31', '#56666F'); c.circle(x, y, 38, '#8D9DA6'); c.circle(x - 3, y - 4, 31, '#C3CED4'); c.circle(x, y, 22, '#3C4A52'); c.line([(x, y), (x + 34, y + 44)], '#56666F', 9); c.circle(x + 36, y + 47, 13, '#B8352A'); c.circle(x + 32, y + 43, 4, '#F5A48F')
    x, y = loop[-1]; c.line([(x - 10, y - 40), (x, y)], '#1D2A31', 5); c.circle(x, y, 29, '#F7F4EC'); c.area([(x + 29 * np.cos(t), y + 29 * np.sin(t)) for t in np.linspace(np.pi * .95, np.pi * 1.95, 30)], '#D93A2B'); c.circle(x - 10, y - 13, 5, '#FFD2C8')

def draw(c):
    rng = np.random.default_rng(5); wins, losses, rate = (stat(f'wolves_2027_{k}') for k in ('wins', 'losses', 'win_pct')); c.paint('ice', ice)
    for i in range(4):                                              # cracks in the ice, away from the hole
        a = [2.5, .55, 3.9, 5.4][i]; pts = [(CX + 190 * np.cos(a), CY + 190 * np.sin(a))]
        for _ in range(16): a += rng.uniform(-.22, .22); pts.append((pts[-1][0] + 62 * np.cos(a), pts[-1][1] + 62 * np.sin(a)))
        c.line([(x + 3, y + 3) for x, y in pts], '#FFFFFF', 4); c.line(pts, '#86B4C8', 2.5)
    n = wins.value; R = 246; laid = [(i * 360 / n + rng.uniform(-2.2, 2.2), R + rng.uniform(-7, 9), rng.uniform(1.0, 1.08)) for i in range(n)]
    tones = [('#D9B23A', '#6F7426', '#F7EBC0'), ('#CFA62E', '#5F6A24', '#F5E4AE'), ('#E0BC4A', '#7C7C2C', '#FBF1CF')]; b0 = ('#8A5230', '#693A20'), ('#5D6B4A', '#434F35'), ('#7B4A3A', '#573027')
    row = [(296 + i * 115, 1266 + (-12, 14)[i % 2], .72, (-9, 12, -4, 15, -14, 7, -8)[i % 7], i % 3 == 1, b0[i % 3]) for i in range(losses.value)]
    with c.layer(opacity=.55, blur=9, mode='multiply'):
        for t, r, s in laid: c.path(BODY, CX + r * np.cos(np.radians(t)) + 13, CY + r * np.sin(np.radians(t)) + 17, s, '#4F7F9C', t); c.path(TAIL, CX + r * np.cos(np.radians(t)) + 13, CY + r * np.sin(np.radians(t)) + 17, s, '#4F7F9C', t)
        for x, y, s, t, f, _ in row: c.path(BOOT, x + 12, y + 16, s, '#4F7F9C', t, f, (74, 74)); c.path(SOLE, x + 12, y + 16, s, '#4F7F9C', t, f, (74, 74))
    with c.layer(opacity=.5, blur=8, mode='multiply'): c.area([(x + 9, y + 11) for x, y in rough(222, 3, 9)], '#5F90AB')
    c.area(rough(224, 3, 9), '#F7FBFD'); c.area(rough(208, 7, 5), '#BFE0EC'); c.area(rough(199, 9, 4), '#5FA3BD')
    with c.layer(inside=lambda: c.area(rough(190, 9, 4), '#FFFFFF')):
        c.paint('water', water, CX - 205, CY - 205, CX + 205, CY + 205)
        with c.layer(opacity=.75, blur=14): c.line([(CX + 208 * np.cos(a), CY + 208 * np.sin(a)) for a in np.linspace(np.pi * .95, np.pi * 1.75, 40)], '#01080D', 46)
    for i, (t, r, s) in enumerate(laid): fish(c, CX + r * np.cos(np.radians(t)), CY + r * np.sin(np.radians(t)), t, s, 90 < t % 360 < 270, tones[i % 3])
    for _ in range(90): a, r = rng.uniform(0, 6.28), rng.normal(226, 9); c.circle(CX + r * np.cos(a), CY + r * np.sin(a), rng.uniform(2, 6), rng.choice(['#FFFFFF', '#DDF0F7', '#A9D0E0']))
    for b in row: boot(c, *b)
    c.text(CX - 6, CY + 62, wins.show(), 'number', 232, '#FFFFFF', 'ms'); c.text(CX, CY + 122, 'wins landed', 'label', 42, '#FFC145', 'ms')
    rod(c); c.text(60, 226, say('{}%', rate), 'number', 88, '#0E2A3A'); c.text(60, 264, 'win rate', 'label', 34, '#0E2A3A')
    c.text(60, 1300, losses.show(), 'number', 150, '#E2592B'); c.text(60, 1352, 'losses', 'label', 42, '#0E2A3A')
    c.paint('light', shade(.28, (.35, .35), '#0B3A55')); c.paint('grain', grain(.02), mode='add')
