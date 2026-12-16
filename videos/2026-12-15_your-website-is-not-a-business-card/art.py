"""Flat art that lives on 3D surfaces. page() returns one RGB atlas. film.REGIONS says where each piece goes."""
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw
from brand import alive
from kit import film, styles
from looks import LOOKS
from sketch import box_of, sprite, stroke, text

INK, RED, GREEN, GREY, BLUE = '#2b2f48', '#c8301f', '#2c9a58', '#8f857b', '#3758bb'
scale = lambda n, *pts: [(x * n, y * n) for x, y in pts]

def person(d, n):
    """The lead: one yellow token with a person on it, the same in every shot."""
    d.ellipse([.33 * n, .14 * n, .67 * n, .48 * n], fill=INK); d.pieslice([.16 * n, .54 * n, .84 * n, 1.22 * n], 180, 360, fill=INK)
def mail(d, n):
    d.rounded_rectangle([.10 * n, .22 * n, .90 * n, .80 * n], .07 * n, fill=BLUE); stroke(d, scale(n, (.16, .29), (.50, .56), (.84, .29)), 'white', .06 * n)
def star(d, n):
    r = lambda i: .46 if i % 2 == 0 else .20
    d.polygon([(n * (.5 + r(i) * np.sin(i * np.pi / 5)), n * (.52 - r(i) * np.cos(i * np.pi / 5))) for i in range(10)], fill='#e79a12')
def leaf(d, n):
    """The made-up business's logo."""
    d.ellipse([.04 * n, .04 * n, .96 * n, .96 * n], fill=GREEN); d.polygon(scale(n, (.5, .22), (.80, .50), (.20, .50)), fill='white')
    d.rectangle([.29 * n, .49 * n, .71 * n, .75 * n], fill='white'); d.rectangle([.44 * n, .57 * n, .56 * n, .75 * n], fill=GREEN)
def handset(d, n):
    stroke(d, scale(n, (.28, .24), (.30, .48), (.50, .70), (.76, .74)), RED, .13 * n); stroke(d, scale(n, (.27, .22), (.40, .30)), RED, .17 * n); stroke(d, scale(n, (.70, .60), (.79, .74)), RED, .17 * n)
def photo(kind):
    def paint(d, n):
        d.rectangle([0, 0, n, n], fill=('#a9d4e6', '#f6c98a', '#b9dff0')[kind])
        if kind == 0: d.ellipse([.62 * n, .10 * n, .86 * n, .34 * n], fill='#ffce45'); d.ellipse([-.3 * n, .55 * n, .8 * n, 1.6 * n], fill='#49ad75'); d.ellipse([.4 * n, .66 * n, 1.5 * n, 1.7 * n], fill='#13876b')
        if kind == 1: d.polygon(scale(n, (.5, .16), (.90, .50), (.10, .50)), fill=RED); d.rectangle([.2 * n, .49 * n, .8 * n, .9 * n], fill='#fff4e2'); d.rectangle([.42 * n, .60 * n, .58 * n, .9 * n], fill=INK); d.rectangle([0, .89 * n, n, n], fill='#49ad75')
        if kind == 2: d.ellipse([.34 * n, .18 * n, .66 * n, .50 * n], fill='#dda074'); d.pieslice([.14 * n, .54 * n, .86 * n, 1.3 * n], 180, 360, fill=BLUE); d.arc([.42 * n, .28 * n, .58 * n, .43 * n], 20, 160, fill=INK, width=round(.025 * n))
    return paint

@lru_cache(None)
def sheet(look):
    pal = LOOKS[look]['palette']; paper = '#' + pal['SAUCER']          # labels sit on SAUCER surfaces, so their edges vanish
    im = Image.new('RGB', film.ATLAS, paper); d = ImageDraw.Draw(im)
    txt = lambda x, y, s, n, color=INK, font='clay', a='mm', w=None: text(d, x, y, s, font, n, color, a, w)
    put = lambda i, paint: im.paste(sprite(256, paint, paper), (i % 8 * 256, i // 8 * 256))
    for i, paint in enumerate((person, None, mail, star, leaf, handset, photo(0), photo(1), photo(2))):
        if paint: put(i, paint)
    txt(256 + 128, 132, '?', 220, RED)

    x, y, w, h = box_of('card')
    im.paste(sprite(230, leaf, paper), (x + 60, y + 70)); txt(x + 330, y + 160, 'Your Business', 92, a='ls', w=620); txt(x + 332, y + 245, 'Owner', 56, GREY, 'round', 'ls')
    d.rectangle((x + 60, y + 350, x + w - 60, y + 358), fill=RED); txt(x + 62, y + 490, '555-0142', 110, RED, a='ls');
    x, y, w, h = box_of('headline'); txt(x + w / 2, y + 150, 'Clean gutters', 150, w=w * .9); txt(x + w / 2, y + 320, 'from $99', 160, RED); txt(x + w / 2, y + 458, 'example offer', 52, GREY, 'round')
    for name, words, mat in (('freequote', 'Get a free quote', 'GOOD'), ('bookcall', 'Book a call', 'COAT')):
        x, y, w, h = box_of(name); d.rectangle((x, y, x + w - 1, y + h - 1), fill='#' + pal[mat]); txt(x + w / 2, y + h / 2 + 4, words, 124, 'white', w=w * .88)
    x, y, w, h = box_of('about'); txt(x + w / 2, y + 110, 'About us', 120, w=w * .86)
    for i in range(9): d.rounded_rectangle((x + 50, y + 220 + i * 54, x + (w - 50 if i % 4 != 3 else w * .6), y + 242 + i * 54), 11, fill='#cfc4b4')
    x, y, w, h = box_of('number'); im.paste(sprite(160, handset, paper), (x + 14, y + 10)); txt(x + 190, y + h / 2 + 4, '555-0142', 140, a='lm', w=580)
    x, y, w, h = box_of('form'); d.rectangle((x, y, x + w - 1, y + h - 1), fill='#fff8ec'); d.rectangle((x, y, x + w - 1, y + 196), fill='#' + pal['COAT']); txt(x + w / 2, y + 132, 'Free quote', 70, 'white')
    for i, k in enumerate(('Name', 'Email')):
        yy = y + 250 + i * 230; txt(x + 40, yy + 46, k, 50, GREY, 'round', 'ls'); d.rounded_rectangle((x + 30, yy + 64, x + w - 30, yy + 180), 24, outline=BLUE, width=6, fill='#ffffff')
    d.rounded_rectangle((x + 30, y + 760, x + w - 30, y + 890), 40, fill='#' + pal['GOOD']); txt(x + w / 2, y + 828, 'Send', 68, 'white'); txt(x + w / 2, y + 966, 'example form', 32, GREY, 'round')
    for name, words in (('typedname', 'Sam Rivera'), ('typedmail', 'sam@example.com')):
        x, y, w, h = box_of(name); d.rectangle((x, y, x + w - 1, y + h - 1), fill='#ffffff'); txt(x + 6, y + h / 2 + 2, words, 50, a='lm', w=w - 14)
    x, y, w, h = box_of('notyet'); txt(x + w / 2, y + h / 2 + 6, 'Not yet!', 160, w=w * .9)
    x, y, w, h = box_of('hours'); txt(x + w / 2, y + 88, 'OPEN', 116, GREEN); txt(x + w / 2, y + 214, '24/7', 150)
    x, y, w, h = box_of('linkbio'); txt(x + w / 2, y + h / 2 + 4, 'Link in bio', 150, RED, w=w * .92)
    x, y, w, h = box_of('plaque'); txt(x + w / 2, y + h / 2 + 4, 'Your website', 130, w=w * .9)
    x, y, w, h = box_of('days')
    for i, k in enumerate('Mon Tue Wed Thu Fri Sat Sun'.split()): txt(x + i * 256 + 128, y + 132, k, 118, RED if i > 4 else INK)
    return np.asarray(im)

def page(st, t): return sheet(styles[st]), alive(film.VOICE, t)
