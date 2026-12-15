"""Flat art that lives on 3D surfaces. page() returns one RGB atlas. film.REGIONS says where each piece goes."""
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw
from kit import film, styles
from looks import LOOKS
from sketch import box_of, sprite, stroke, text

INK, RED, GREEN, GREY = '#2b2f48', '#c8301f', '#2c9a58', '#a39a90'

def bag(d, n):
    """The order: a paper takeout bag. The same mark means 'your order' in every film."""
    r = lambda *b: [v * n for v in b]
    d.arc(r(.36, .06, .64, .44), 180, 360, fill=INK, width=round(.055 * n))
    d.rounded_rectangle(r(.20, .26, .80, .92), .06 * n, fill='#c98547'); d.rectangle(r(.20, .26, .80, .38), fill='#a9672f')
    d.ellipse(r(.36, .48, .64, .76), fill='#f7eee0'); d.ellipse(r(.43, .55, .57, .69), fill=RED)
def home(d, n):
    q = lambda *p: [(x * n, y * n) for x, y in p]
    d.polygon(q((.5, .10), (.93, .50), (.07, .50)), fill=RED); d.rounded_rectangle([.19 * n, .46 * n, .81 * n, .90 * n], .04 * n, fill=INK)
    d.rounded_rectangle([.42 * n, .60 * n, .58 * n, .90 * n], .03 * n, fill='#f7eee0')
def burger(d, n):
    r = lambda *b: [v * n for v in b]
    d.pieslice(r(.10, .10, .90, .78), 180, 360, fill='#e79a45'); d.rounded_rectangle(r(.06, .45, .94, .55), .05 * n, fill=GREEN)
    d.rounded_rectangle(r(.10, .54, .90, .68), .06 * n, fill='#7a3a2e'); d.rounded_rectangle(r(.12, .67, .88, .84), .08 * n, fill='#e79a45')
    for x, y in ((.34, .26), (.5, .20), (.66, .27)): d.ellipse(r(x - .025, y - .018, x + .025, y + .018), fill='#fff3dc')
def fries(d, n):
    for i in range(6): d.rounded_rectangle([(.24 + .09 * i) * n, (.12 + .05 * (i % 3)) * n, (.31 + .09 * i) * n, .6 * n], .02 * n, fill='#f6c445')
    d.polygon([(x * n, y * n) for x, y in ((.16, .44), (.84, .44), (.76, .92), (.24, .92))], fill=RED)

def noodles(d, n):
    for i in range(5): d.arc([(.16 + .10 * i) * n, .20 * n, (.42 + .10 * i) * n, .66 * n], 180, 360, fill='#f0b541', width=round(.04 * n))
    d.line([(.60 * n, .06 * n), (.46 * n, .46 * n)], fill=INK, width=round(.035 * n)); d.line([(.74 * n, .08 * n), (.54 * n, .46 * n)], fill=INK, width=round(.035 * n))
    d.pieslice([.10 * n, .04 * n, .90 * n, .90 * n], 0, 180, fill='#3c62cf'); d.rounded_rectangle([.34 * n, .86 * n, .66 * n, .94 * n], .02 * n, fill='#2c4a9e')
def dial(d, n):
    """The three things the crane's scale weighs. Rim, zones and needle are modelled in scene.hpp."""
    import math
    at = lambda deg, r: (n * (.5 + r * math.sin(math.radians(deg))), n * (.5 - r * math.cos(math.radians(deg))))
    x, y = at(-80, .36); r = .085 * n                                  # a map pin, a clock and a rain cloud
    d.ellipse([x - r, y - 1.3 * r, x + r, y + .7 * r], fill=RED); d.polygon([(x - .86 * r, y + .2 * r), (x + .86 * r, y + .2 * r), (x, y + 1.7 * r)], fill=RED); d.ellipse([x - .38 * r, y - .68 * r, x + .38 * r, y + .08 * r], fill='white')
    x, y = at(0, .36); d.ellipse([x - 1.15 * r, y - 1.15 * r, x + 1.15 * r, y + 1.15 * r], fill=INK); d.ellipse([x - .88 * r, y - .88 * r, x + .88 * r, y + .88 * r], fill='white')
    d.line([(x, y - .6 * r), (x, y), (x + .5 * r, y + .2 * r)], fill=RED, width=round(.2 * r))
    x, y = at(80, .36)
    for dx, dy, q in ((-.7, .1, .6), (0, -.3, .85), (.75, .1, .6)): d.ellipse([x + (dx - q) * r, y + (dy - q) * r, x + (dx + q) * r, y + (dy + q) * r], fill='#8fa3b8')
    for dx in (-.7, 0, .7): d.line([(x + dx * r, y + .95 * r), (x + (dx - .2) * r, y + 1.6 * r)], fill='#3c9fe0', width=round(.24 * r))

@lru_cache(None)
def sheet(look):
    paper = '#' + LOOKS[look]['palette']['SAUCER']                    # labels sit on SAUCER surfaces, so their edges vanish
    im = Image.new('RGB', film.ATLAS, paper); d = ImageDraw.Draw(im)
    txt = lambda x, y, s, n, color=INK, font='clay', a='mm', w=None: text(d, x, y, s, font, n, color, a, w)
    put = lambda i, paint: im.paste(sprite(256, paint, paper), (i % 8 * 256, i // 8 * 256))
    for i, s in enumerate('123'): txt(i * 256 + 128, 132, s, 196)
    put(3, bag); put(4, home); put(5, burger)
    txt(6 * 256 + 128, 132, 'You', 128, w=220)
    put(7, lambda d, n: [stroke(d, [(x * n, y * n) for x, y in r], RED, .17 * n) for r in ([(.5, .18), (.5, .58)], [(.5, .83), (.5, .831)])])

    def screen(name, title):
        x, y, w, h = box_of(name); d.rectangle((x, y, x + w - 1, y + h - 1), fill='#fff8ec'); d.rectangle((x, y, x + w - 1, y + 176), fill='#b8261f')
        txt(x + w / 2, y + 124, title, 60, 'white'); return x, y, w, h
    x, y, w, h = screen('order', 'Your order')
    for i, (paint, name, price) in enumerate(((burger, 'Burger', '$9'), (fries, 'Fries', '$4'))):      # the button sits at 60 to 72% of the height
        yy = y + 206 + i * 176
        d.rounded_rectangle((x + 26, yy, x + w - 26, yy + 158), 32, fill='#f6e6cf'); im.paste(sprite(128, paint, '#f6e6cf'), (x + 44, yy + 15))
        txt(x + 196, yy + 98, name, 52, a='ls'); txt(x + w - 46, yy + 98, price, 50, RED, a='rs')
    txt(x + 40, y + 860, 'Total', 52, a='ls'); txt(x + w - 40, y + 860, '$13', 60, a='rs'); txt(x + w / 2, y + 960, 'example order', 46, '#6d665f', 'round')
    x, y, w, h = screen('offer', 'New offer')                          # a street map behind the two cards
    d.rectangle((x, y + 177, x + w - 1, y + h - 1), fill='#cfe6c4')
    for a, b in (((0, 420), (w, 360)), ((0, 780), (w, 720)), ((150, 177), (190, h)), ((370, 177), (400, h))): stroke(d, [(x + a[0], y + a[1]), (x + b[0], y + b[1])], 'white', 44)
    d.rectangle((x, y, x + w - 1, y + 176), fill='#b8261f'); txt(x + w / 2, y + 124, 'New offer', 60, 'white')      # over the road ends
    stroke(d, [(x + 170, y + 400), (x + 180, y + 760)], '#3c62cf', 20); stroke(d, [(x + 180, y + 760), (x + 396, y + 728)], '#3c62cf', 20)
    d.rectangle((x, y + h - 108, x + w - 1, y + h - 1), fill='#fff8ec'); txt(x + w / 2, y + h - 58, 'example numbers', 50, INK, 'round')
    for name, k, v in (('pay', 'Pay', '$8.50'), ('miles', 'Distance', '3.2 mi')):
        x, y, w, h = box_of(name); txt(x + 40, y + 82, k, 56, RED, 'round', 'ls'); txt(x + 36, y + 216, v, 138, a='ls', w=490)
    x, y, w, h = box_of('button'); d.rectangle((x, y, x + w - 1, y + h - 1), fill='#' + LOOKS[look]['palette']['GOOD'].lstrip('#')); txt(x + w / 2, y + h / 2 + 4, 'Place order', 96, 'white', w=w * .86)
    x, y, w, h = box_of('deepred'); txt(x + w / 2, y + h / 2 + 4, 'DeepRed', 170, RED, w=w * .9)
    put(8, fries); put(9, noodles)
    for name, title, band, paint in (('ticket', 'Your order', RED, bag), ('other', 'Order 2', '#3c62cf', home)):      # the paper order slips
        x, y, w, h = box_of(name); d.rectangle((x, y, x + w - 1, y + 92), fill=band); txt(x + w / 2, y + 50, title, 54, 'white', w=w - 30)
        im.paste(sprite(230, paint, paper), (x + (w - 230) // 2, y + 112))
        for i, k in enumerate((.74, .52, .64)): stroke(d, [(x + 44, y + 374 + i * 40), (x + 44 + (w - 88) * k, y + 374 + i * 40)], '#cdbfae', 13)
    x, y, w, h = box_of('dial'); im.paste(sprite(w, dial, paper), (x, y))
    x, y, w, h = box_of('shop'); txt(x + w / 2, y + h / 2 + 4, 'Burgers', 96, w=w * .88)
    return np.asarray(im)

def page(st, t): return sheet(styles[st]), {}
