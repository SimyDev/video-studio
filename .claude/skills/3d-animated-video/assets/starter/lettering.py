"""Captions over the 3D frame. draw(style index, seconds, width) returns the finished picture.
Type is set in a space whose short side is UNITS wide, at double size, then scaled to the render."""
import math
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw
from fonts import face, fonts
from kit import LANDSCAPE, SQUARE, OUT_W, OUT_H, ease, film, shot_at, shots, starts, styles, voice
from looks import LOOKS
from pixelfont import pixel
from shots import raw

UNITS = 900 if SQUARE else 720              # design units along the short side. Square films set type smaller
WIDE = 620 if LANDSCAPE else UNITS          # card width. Landscape films use a column on the left
CARD_AT = (40, 165) if LANDSCAPE else (0, 0)
SIZE1 = {'graphite': 79, 'clay': 73, 'blueprint': 85, 'print': 96, 'riviera': 80, 'woodshop': 75, 'deco': 78}
RISE = .18                            # seconds a caption takes to arrive

@lru_cache(64)
def layout(look, i):
    """One transparent caption card. Every look keeps the same slots: label, line one, line two."""
    s = shots[i]; label = s.label; a, b = (tuple(s.lines) + ('', ''))[:2]
    ink, hi = LOOKS[look]['ink'], LOOKS[look]['accent']; F = fonts(look)
    W2 = round(WIDE * 2); cx = WIDE / 2; left = 54
    img = Image.new('RGBA', (W2, 684)); d = ImageDraw.Draw(img)
    if not (label or a or b): return img
    opening = not label
    def text(x, y, s, font, size, c, maxw=WIDE - 112, spacing=0., mid=False, shadow=None):
        """Draws on a baseline and shrinks to fit maxw. Returns the width used."""
        while True:
            f = face(font, int(size * 2)); w = f.getlength(s) + spacing * 2 * (len(s) - 1)
            if w <= 2 * maxw or size <= 12: break
            size -= 1
        x2 = x * 2 - (w / 2 if mid else 0)
        for k, ch in enumerate(s):
            if shadow: d.text((x2, y * 2 + 4), ch, fill=shadow, font=f, anchor='ls')
            d.text((round(x2), 2 * y), ch, fill=c, font=f, anchor='ls')
            x2 += f.getlength(s[k:k + 2]) - f.getlength(s[k + 1:k + 2]) + spacing * 2   # keeps kerning
        return w / 2
    n1 = SIZE1.get(look, 76) + (6 if opening else 0); one = not b
    if look == 'graphite':
        if label:
            d.line((left * 2 + 7, 225, left * 2 + 71, 225), fill=hi, width=6)
            text(left, 124, label, F['label'], 33, hi, spacing=-.7)
        text(left, 216 if one else 202, a, F['line1'], n1, ink, spacing=-2.9)
        if b: text(left, 279 if label else 288, b, F['line2'], n1, hi if opening else ink, spacing=-2.9)
    elif look == 'clay':
        if label: text(cx, 126, label, F['label'], 36, hi, mid=True, spacing=-.9)
        text(cx, 222 if one else 202, a, F['line1'], n1, ink, mid=True, spacing=-2.4, shadow='#e8c698')
        if b: text(cx, 276 if label else 284, b, F['line2'], n1, hi if opening else ink, mid=True, spacing=-2.3, shadow='#e8c698')
    elif look == 'blueprint':
        text(left + 1, 102, f'{i:02d}   /   ' + (label or film.TITLE).upper(), F['label'], 24, hi, spacing=.35)
        for k in range(len(shots)):
            x = W2 - 112 - 24 * 2 * (len(shots) - k)
            d.rectangle((x, 166, x + 27, 200), fill=hi if k <= i else '#4573a9')
        d.line((110, 246, W2 - 120, 246), fill='#80a4ce', width=2)
        text(left - 2, 221 if one else 206, a, F['line1'], n1, ink, spacing=-1.2)
        if b: text(left - 2, 285, b, F['line2'], n1, ink, spacing=-1.2)
    elif look == 'print':
        d.line((108, 163, W2 - 128, 163), fill=ink, width=6)
        if label: text(left + 1, 127, f'{i:02d}   /   {label.upper()}', F['label'], 31, ink, spacing=.6)
        text(left - 2, 222 if one else (212 if label else 190), a.upper(), F['line1'], n1 + (14 if opening else 0), ink if opening else hi, spacing=-.5)
        if b: text(left - 2, 299 if label else 290, b.upper(), F['line2'], n1 + (14 if opening else 0), hi, spacing=-.5)
    elif look == 'riviera':
        if label: text(cx, 115, label.upper(), F['label'], 26, hi, spacing=2.55, mid=True)
        else:
            for k in (-1, 1): d.line((cx * 2 + k * 47, 178, cx * 2 + k * 126, 178), fill=hi, width=3)
            d.ellipse((cx * 2 - 14, 164, cx * 2 + 14, 192), fill=hi)
        text(cx, 211 if one else 192, a, F['line1'], n1, ink, spacing=-1.96, mid=True)
        if b: text(cx, 271, b, F['line2'], n1 + 14, hi, spacing=-2.24, mid=True)
    elif look == 'voxel':
        w = text(cx, 117, (label or film.TITLE).upper(), F['label'], 26, '#ff9fd0', spacing=1.6, mid=True, maxw=WIDE - 300)
        for k in (-1, 1):
            for v in range(3):
                z = 11 + 5 * v; x = cx * 2 + k * (w + 41 + v * 29)
                d.rectangle((x - z // 2, 215 - z // 2, x + z // 2, 215 + z // 2), fill=hi)
        pixel(d, a, 165 if one else 151, 17 if opening else 16, ink, cx * 2, W2 - 200)
        if b: pixel(d, b, 226, 17, hi, cx * 2, W2 - 200)
    elif look == 'woodshop':
        if label:
            w = text(cx, 117, label, F['label'], 34, hi, mid=True)
            for k in (1, -1): x = cx * 2 + k * (w + 38); d.ellipse((x - 7, 204, x + 7, 218), fill=hi)
        else:
            for x, r in ((-45, 8), (0, 15), (45, 8)): d.ellipse((cx * 2 + x - r, 174 - r, cx * 2 + x + r, 174 + r), fill=hi)
        text(cx, 214 if one else 197, a, F['line1'], n1, ink, spacing=-2.95, mid=True, shadow='#e8c698')
        if b: text(cx, 273, b, F['line2'], n1 + 4, hi if opening else ink, spacing=-2.9, mid=True, shadow='#e8c698')
    else:   # deco, and the fallback for a new look
        w = text(cx, 116, label.upper(), F['label'], 27, hi, spacing=1.32, mid=True) if label else 0
        for k in (-1, 1):
            x = cx * 2 + k * (w + 40)
            d.polygon([(x, 196), (x + 10, 214), (x, 232), (x - 10, 214)], fill=hi)
            d.line((x + k * 17, 214, cx * 2 + k * 529, 214), fill=hi, width=3)
            d.line((x + k * 32, 225, cx * 2 + k * 485, 225), fill=hi, width=2)
        if not label: d.polygon([(cx * 2, 182), (cx * 2 + 15, 214), (cx * 2, 246), (cx * 2 - 15, 214)], fill=hi)
        text(cx, 214 if one else 198, a, F['line1'], n1, ink, mid=True, spacing=-2.5)
        if b: text(cx, 275, b, F['line2'], n1, hi, mid=True, spacing=-2.4)
    return img

@lru_cache(32)
def veil(look, w, h, two):
    """Feathered wash of the look's fog colour behind the caption, so type reads over any set."""
    k = min(w, h) / UNITS
    if LANDSCAPE:
        x = np.arange(w) / k; m = np.clip((830 - x) / 420, 0, 1); m = m * m * (3 - 2 * m) * .94
        return Image.new('RGB', (w, h), LOOKS[look]['fog']), Image.fromarray(np.uint8(255 * m).reshape(1, -1)).resize((w, h))
    top, bottom = (264, 393) if two else (214, 335)
    rows = min(h, int(k * bottom)); y = np.arange(rows) / k
    m = np.clip((bottom - y) / (bottom - top), 0, 1); m = m * m * (3 - 2 * m) * (1 - .13 * y / bottom)
    return Image.new('RGB', (w, rows), LOOKS[look]['fog']), Image.fromarray(np.uint8(255 * m).reshape(-1, 1)).resize((w, rows))

SUBS = voice.subtitles() if voice and getattr(film, 'SUBTITLES', True) else []
SUB_Y = .88 if LANDSCAPE else .80 if SQUARE else .74     # clear of the buttons apps draw over vertical video

@lru_cache(16)
def subtitle(look, text, w, h):
    """A spoken phrase: the look's headline face in its ink colour, held off the picture by a fog-coloured edge."""
    k = min(w, h) / 720; size = 54; font = {'voxel': 'mono', 'riviera': 'book', 'deco': 'book'}.get(look, fonts(look)['line1'])
    while size > 24 and face(font, round(size * k)).getlength(text) > w * .84: size -= 2
    f = face(font, round(size * k)); pad = round(16 * k); tw = round(f.getlength(text))
    card = Image.new('RGBA', (tw + pad * 2, round(size * k * 1.5) + pad * 2)); d = ImageDraw.Draw(card)
    d.text((card.width / 2, card.height / 2), text, font=f, anchor='mm', fill=LOOKS[look]['ink'], stroke_width=round(7 * k), stroke_fill=LOOKS[look]['fog'])
    return card

def draw(st, t, w=1080, captions=True):
    im = title(st, t, w, captions)
    if captions:
        for a, b, text in SUBS:
            if a <= t < b:
                card = subtitle(styles[st], text, *im.size); rise = round(6 * min(im.size) / 720 * (1 - ease(t, a, a + .10)))
                im.paste(card, ((im.width - card.width) // 2, round(im.height * SUB_Y) - card.height // 2 + rise), card); break
    return im

def title(st, t, w, captions):
    im = raw(st, t, w); look = styles[st]; i = shot_at(t); s = shots[i]
    if not captions or not (s.label or any(s.lines)): return im
    k = min(w, im.height) / UNITS
    fog, mask = veil(look, w, im.height, bool(s.lines[1:] and s.lines[1]))
    im.paste(fog, (0, 0), mask)
    # The first caption is already up on frame one, which is also the thumbnail.
    q = ease(t, starts[i], starts[i] + RISE) if i else 1.
    x, y = 0, 14 * (1 - q)
    if look in ('clay', 'woodshop'): y += 6 * math.sin(16 * (t - starts[i])) * max(0, 1 - (t - starts[i]) * 2.38)
    if look == 'print': x, y = -24 * (1 - q), 0
    layer = layout(look, i)
    if look in ('voxel', 'blueprint'):                 # typed on from the left
        y = 0
        if q < 1: layer = layer.crop((0, 0, max(2, int(q * layer.width)), layer.height))
    elif q < 1:
        layer = layer.copy(); layer.putalpha(layer.getchannel('A').point(lambda v: int(v * q)))
    if k != 2: layer = layer.resize((max(1, round(layer.width * k / 2)), round(layer.height * k / 2)), Image.Resampling.LANCZOS)
    im.paste(layer, (round(k * (x + CARD_AT[0])), round(k * (y + CARD_AT[1]))), layer)
    return im
