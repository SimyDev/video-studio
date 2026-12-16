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
def wheel(d, n):
    """A steering wheel: the drivers' emblem on their podiums."""
    r = lambda *b: [v * n for v in b]
    d.ellipse(r(.08, .08, .92, .92), outline=INK, width=round(.11 * n))
    for a, b in (((.14, .46), (.86, .46)), ((.5, .5), (.5, .86))): d.line([(a[0] * n, a[1] * n), (b[0] * n, b[1] * n)], fill=INK, width=round(.11 * n))
    d.ellipse(r(.35, .33, .65, .63), fill=INK); d.ellipse(r(.43, .41, .57, .55), fill='#f7eee0')

@lru_cache(None)
def sheet(look):
    paper = '#' + LOOKS[look]['palette']['SAUCER']                    # labels sit on SAUCER surfaces, so their edges vanish
    im = Image.new('RGB', film.ATLAS, paper); d = ImageDraw.Draw(im)
    txt = lambda x, y, s, n, color=INK, font='clay', a='mm', w=None: text(d, x, y, s, font, n, color, a, w)
    put = lambda i, paint: im.paste(sprite(256, paint, paper), (i % 8 * 256, i // 8 * 256))
    for i, s in enumerate('123'): txt(i * 256 + 128, 132, s, 196)
    put(3, bag); put(4, home); put(5, burger)
    txt(6 * 256 + 128, 132, 'You', 128, w=220); put(8, wheel)
    put(7, lambda d, n: [stroke(d, [(x * n, y * n) for x, y in r], RED, .17 * n) for r in ([(.5, .18), (.5, .58)], [(.5, .83), (.5, .831)])])

    def screen(name, title):
        x, y, w, h = box_of(name); d.rectangle((x, y, x + w - 1, y + h - 1), fill='#fff8ec'); d.rectangle((x, y, x + w - 1, y + 176), fill='#b8261f')
        txt(x + w / 2, y + 124, title, 60, 'white'); return x, y, w, h
    x, y, w, h = screen('order', 'Your order')
    for i, (paint, name, price) in enumerate(((burger, 'Burger', '$9'), (fries, 'Fries', '$4'))):
        yy = y + 214 + i * 190
        d.rounded_rectangle((x + 26, yy, x + w - 26, yy + 166), 32, fill='#f6e6cf'); im.paste(sprite(128, paint, '#f6e6cf'), (x + 44, yy + 18))
        txt(x + 196, yy + 102, name, 52, a='ls'); txt(x + w - 46, yy + 102, price, 50, RED, a='rs')
    txt(x + 40, y + 668, 'Total', 52, a='ls'); txt(x + w - 40, y + 668, '$13', 60, a='rs'); txt(x + w / 2, y + 960, 'example order', 32, GREY, 'round')
    x, y, w, h = screen('offer', 'New offer')                          # a street map behind the two cards
    d.rectangle((x, y + 177, x + w - 1, y + h - 1), fill='#cfe6c4')
    for a, b in (((0, 420), (w, 360)), ((0, 780), (w, 720)), ((150, 177), (190, h)), ((370, 177), (400, h))): stroke(d, [(x + a[0], y + a[1]), (x + b[0], y + b[1])], 'white', 44)
    d.rectangle((x, y, x + w - 1, y + 176), fill='#b8261f'); txt(x + w / 2, y + 124, 'New offer', 60, 'white')      # over the road ends
    stroke(d, [(x + 170, y + 400), (x + 180, y + 760)], '#3c62cf', 20); stroke(d, [(x + 180, y + 760), (x + 396, y + 728)], '#3c62cf', 20)
    txt(x + w / 2, y + h - 48, 'example numbers', 32, '#6f8a68', 'round')
    for name, k, v in (('pay', 'Pay', '$8.50'), ('miles', 'Distance', '3.2 mi')):
        x, y, w, h = box_of(name); txt(x + 40, y + 82, k, 56, RED, 'round', 'ls'); txt(x + 36, y + 216, v, 138, a='ls', w=490)
    x, y, w, h = box_of('button'); d.rectangle((x, y, x + w - 1, y + h - 1), fill='#' + LOOKS[look]['palette']['GOOD'].lstrip('#')); txt(x + w / 2, y + h / 2 + 4, 'Place order', 96, 'white', w=w * .86)
    x, y, w, h = box_of('deepred'); txt(x + w / 2, y + h / 2 + 4, 'DeepRed', 170, RED, w=w * .9)
    x, y, w, h = box_of('shop'); txt(x + w / 2, y + h / 2 + 4, 'Burgers', 96, w=w * .88)
    return np.asarray(im)

def page(st, t): return sheet(styles[st]), {}
