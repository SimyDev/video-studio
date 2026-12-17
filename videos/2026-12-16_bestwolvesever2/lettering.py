"""Captions over the 3D frame. draw(style index, seconds, width) returns the finished picture.
Every look uses the same font, sizes and places, from brand.py. Only the colours follow the look.
Type is set in a space whose short side is UNITS wide, at double size, then scaled to the render."""
import math
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw
from brand import CAPTION_FONT, CAPTION_SIZE, LABEL_FONT, SUBTITLE_AT
from fonts import face
from kit import LANDSCAPE, SQUARE, OUT_W, OUT_H, ease, film, shot_at, shots, starts, styles, voice
from looks import LOOKS
from shots import raw

UNITS = 900 if SQUARE else 720              # design units along the short side. Square films set type smaller
WIDE = 620 if LANDSCAPE else UNITS          # card width. Landscape films use a column on the left
CARD_AT = (40, 165) if LANDSCAPE else (0, 0)
RISE = .18                            # seconds a caption takes to arrive

def shade(c):
    """The soft edge under the letters: the fog colour, a little darker."""
    return '#' + ''.join(f'{round(int(c[i:i+2], 16) * q):02x}' for i, q in ((1, .925), (3, .876), (5, .817)))

@lru_cache(64)
def layout(look, i):
    """One transparent caption card: label, line one, line two."""
    s = shots[i]; label = s.label; a, b = (tuple(s.lines) + ('', ''))[:2]
    ink, hi = LOOKS[look]['ink'], LOOKS[look]['accent']; soft = shade(LOOKS[look]['fog'])
    W2 = round(WIDE * 2); cx = WIDE / 2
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
    n1 = CAPTION_SIZE + (6 if opening else 0); one = not b
    if label: text(cx, 126, label, LABEL_FONT, 36, hi, mid=True, spacing=-.9)
    text(cx, 222 if one else 202, a, CAPTION_FONT, n1, ink, mid=True, spacing=-2.4, shadow=soft)
    if b: text(cx, 276 if label else 284, b, CAPTION_FONT, n1, hi if opening else ink, mid=True, spacing=-2.3, shadow=soft)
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
SUB_Y = .88 if LANDSCAPE else .80 if SQUARE else SUBTITLE_AT     # clear of the buttons apps draw over vertical video

@lru_cache(16)
def subtitle(look, text, w, h):
    """A spoken phrase: the caption face in the look's ink colour, held off the picture by a fog-coloured edge."""
    k = min(w, h) / 720; size = 54; font = CAPTION_FONT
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
    x, y = 0, 14 * (1 - q) + 6 * math.sin(16 * (t - starts[i])) * max(0, 1 - (t - starts[i]) * 2.38)
    layer = layout(look, i)
    if q < 1:
        layer = layer.copy(); layer.putalpha(layer.getchannel('A').point(lambda v: int(v * q)))
    if k != 2: layer = layer.resize((max(1, round(layer.width * k / 2)), round(layer.height * k / 2)), Image.Resampling.LANCZOS)
    im.paste(layer, (round(k * (x + CARD_AT[0])), round(k * (y + CARD_AT[1]))), layer)
    return im
