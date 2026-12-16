"""One frame without captions. raw(style index, seconds, width) returns a PIL image.
Adds the source line under every shot that shows a stat, so that no film can forget it."""
from functools import lru_cache
from PIL import Image
import host
from charts import SourceTag
from draw import Canvas
from kit import ends, fps, mix, sat, shot_at, shots, starts
PUSH = .022          # how much closer the picture gets during a shot, so nothing is ever quite still

@lru_cache(None)
def sources(i):
    """The stats that shot i shows at any moment."""
    s = shots[i]; seen = {}
    for k in range(9):
        c = Canvas(108); t = mix(s.start, s.end - 1 / fps, k / 8)
        for part in s.parts: part.draw(c, t, s)
        for d in c.drawn:
            for one in getattr(d.text, 'stats', ()): seen.setdefault(one.id, one)
    return tuple(seen.values())

def picture(t, w):
    """The canvas of one moment, with the list of everything written on it."""
    i = shot_at(t); s = shots[i]; c = Canvas(w)
    for part in s.parts: part.draw(c, t, s)
    if sources(i): SourceTag(sources(i)).draw(c, t, s)
    host.draw(c, t)
    return c

def raw(st, t, w=1080, push=True, **_):
    im = picture(t, w).im
    if not push: return im
    i = shot_at(t); z = 1 / (1 + PUSH * sat((t - starts[i]) / (ends[i] - starts[i]))); x, y = im.width * 960 / 1080, im.height * .42      # the right edge stays put, clear of the buttons
    return im.transform(im.size, Image.Transform.AFFINE, (z, 0, x * (1 - z), 0, z, y * (1 - z)), Image.Resampling.BICUBIC)
