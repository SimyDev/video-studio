"""Flat art that lives on 3D surfaces. page() returns one RGB atlas. film.REGIONS says where each piece goes."""
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw
from kit import film, styles
from looks import LOOKS
from sketch import box_of, curve, drum, sprite, stroke, text

INK, RED, GREEN = '#2b2f48', '#d8402a', '#2c9a58'

def flame(d, n):
    q = lambda pts: [(x * n, y * n) for x, y in pts]
    d.polygon(q(curve((.5, .06), (.56, .30), (.86, .42), (.80, .68)) + curve((.80, .68), (.76, .98), (.24, .98), (.20, .68)) + curve((.20, .68), (.18, .50), (.30, .44), (.32, .30)) + curve((.32, .30), (.40, .36), (.50, .26), (.5, .06))), fill='#f0522b')
    d.polygon(q(curve((.52, .44), (.54, .58), (.68, .62), (.66, .76)) + curve((.66, .76), (.62, .93), (.38, .93), (.35, .76)) + curve((.35, .76), (.35, .62), (.50, .62), (.52, .44))), fill='#ffc23c')
def drop(d, n, c='#3f9fe0'):
    q = lambda pts: [(x * n, y * n) for x, y in pts]
    d.polygon(q(curve((.5, .10), (.55, .34), (.80, .46), (.78, .66)) + curve((.78, .66), (.74, .96), (.26, .96), (.22, .66)) + curve((.22, .66), (.20, .46), (.45, .34), (.5, .10))), fill=c)
    d.ellipse([.34 * n, .60 * n, .46 * n, .76 * n], fill='#c9e9ff')
@lru_cache(None)
def sheet(look):
    pal = LOOKS[look]['palette']; paper = '#' + pal['SAUCER']          # labels sit on SAUCER surfaces, so their edges vanish
    im = Image.new('RGB', film.ATLAS, paper); d = ImageDraw.Draw(im)
    txt = lambda x, y, s, n, color=INK, font='clay', a='mm', w=None: text(d, x, y, s, font, n, color, a, w)
    put = lambda i, paint: im.paste(sprite(256, paint, paper), (i % 8 * 256, i // 8 * 256))
    line = lambda c, w, *runs: lambda d, n: [stroke(d, [(x * n, y * n) for x, y in r], c, w * n) for r in runs]
    for i in range(10): txt(i % 8 * 256 + 128, i // 8 * 256 + 132, str(i + 1), 196 if i < 9 else 176)
    put(10, flame); put(11, drop)
    put(12, line(GREEN, .15, [(.20, .54), (.42, .76), (.82, .28)]))
    txt(5 * 256 + 128, 256 + 132, '+1', 168, GREEN)
    put(14, line(RED, .17, [(.5, .18), (.5, .58)], [(.5, .83), (.5, .831)]))
    put(15, line(RED, .15, [(.26, .26), (.74, .74)], [(.74, .26), (.26, .74)]))

    x, y, w, h = box_of('card')
    txt(x + 70, y + 150, 'Job 7', 150, a='ls'); txt(x + 826, y + 142, 'example', 46, '#a39a90', 'round', 'rs')
    d.line((x + 70, y + 196, x + 826, y + 196), fill='#e6d9c2', width=8)
    for i, (k, v) in enumerate([('Where', '14 Mill Lane'), ('When', '11 to 3'), ('How long', '2 hours'), ('Skill', 'Gas licence')]):
        yy = y + 300 + i * 226
        txt(x + 290, yy, k, 52, RED, 'round', 'ls'); txt(x + 288, yy + 88, v, 88, a='ls', w=560)

    x, y, w, h = box_of('screen')
    d.rectangle((x, y, x + w - 1, y + h - 1), fill='#dcebf7'); d.rectangle((x, y, x + w - 1, y + 186), fill='#3c62cf')
    txt(x + w / 2, y + 132, 'Your plumber', 58, 'white')
    for yy, wide, c in [(250, 330, 'white'), (372, 270, 'white'), (494, 300, '#bfe3c9')]:
        a = x + 28 if c == 'white' else x + 468 - wide
        d.rounded_rectangle((a, y + yy, a + wide, y + yy + 92), 34, fill=c)
        for j in range(2): d.rounded_rectangle((a + 30, y + yy + 26 + j * 28, a + wide - (120 if j else 40), y + yy + 38 + j * 28), 6, fill='#b9c6d4' if c == 'white' else '#8cc79d')
    x, y, w, h = box_of('message')
    txt(x + 36, y + 70, 'New arrival time', 46, RED, 'round', 'ls'); txt(x + 34, y + 186, '1:20 pm', 112, a='ls', w=430)

    def centred(name, s, n, color=INK): x, y, w, h = box_of(name); txt(x + w / 2, y + h / 2 + 4, s, n, color, w=w * .88)
    centred('driving', 'Driving', 124); centred('after3', 'After 3 pm', 80, RED); centred('by9', 'By 9 am', 92, RED); centred('shop', 'Plumbing', 100)
    x, y, w, h = box_of('hours'); d.rectangle((x, y, x + w, y + h), fill='#' + pal['SHIRT'])      # printed on the board itself
    for i in range(9): txt(x + w / 2, y + h * i / 9 + 44, str((i + 7) % 12 + 1), 88, w=120)
    x, y, w, h = box_of('van'); im.paste(sprite(200, drop, paper), (x + 20, y + 24)); txt(x + 345, y + 130, 'Plumber', 92, w=270)
    x, y, w, h = box_of('flame'); im.paste(sprite(w, flame, paper), (x, y))
    drum(im, box_of('digits'), 'clay', INK)
    return np.asarray(im)

def page(st, t): return sheet(styles[st]), {}
