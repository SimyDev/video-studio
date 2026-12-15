"""Flat art that lives on 3D surfaces: paper, signs, device screens. page() returns one RGB atlas
and the channel values that depend on it, so ink and pen nib come from the same path."""
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw
from kit import ease, film, styles
from looks import LOOKS
from fonts import face, fonts
from sketch import hexrgb, trace

CHECK = [(96, 322), (122, 356), (186, 262)]   # atlas pixels

@lru_cache(None)
def sheet(look):
    bg, ink, accent, _ = LOOKS[look]['paper']
    title = fonts(look)['title']
    im = Image.new('RGB', film.ATLAS, bg); d = ImageDraw.Draw(im)
    def txt(x, y, s, font, n, color=ink): d.text((x, y), s, anchor='ls', font=face(font, n), fill=color)
    txt(70, 140, 'TODAY', 'mono', 40, accent)
    d.line((70, 176, 730, 176), fill=ink, width=5)
    for i, s in enumerate(['Call Grandma', 'Water plants', 'Answer email', 'Fix the sink']):
        y = 340 + i * 160
        d.rounded_rectangle((92, y - 62, 160, y + 6), 10, outline=ink, width=6)
        txt(206, y, s, title, 72, ink if i == 0 else tuple(int(a * .55 + b * .45) for a, b in zip(hexrgb(ink), hexrgb(bg))))
    return im

def page(st, t):
    look = styles[st]
    q = ease(t, film.CUES['tick'], film.CUES['ticked'])
    done, tip = trace(CHECK, q)
    im = sheet(look)
    if q > 0:
        im = im.copy(); ImageDraw.Draw(im).line([tuple(p) for p in done], fill=LOOKS[look]['paper'][3], width=15, joint='curve')
    return np.asarray(im), dict(pen_x=tip[0] / film.ATLAS[0], pen_y=tip[1] / film.ATLAS[1])
