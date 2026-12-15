"""Drawing helpers for art.py: fitted text, antialiased sprites, curves, and lines that draw themselves."""
import numpy as np
from PIL import Image, ImageDraw
from fonts import face
from kit import film

def hexrgb(h): return tuple(bytes.fromhex(h.lstrip('#')))
def box_of(name): return film.REGIONS[name]                       # (x, y, width, height) in atlas pixels

def text(d, x, y, s, font, size, color, anchor='mm', width=None):
    """Text that shrinks until it is no wider than width."""
    while width and size > 8 and face(font, size).getlength(s) > width: size -= 2
    d.text((x, y), s, anchor=anchor, font=face(font, size), fill=color)

def sprite(size, paint, bg, k=4):
    """Runs paint(draw, n) on a canvas n pixels square, then shrinks it, because ImageDraw does not antialias."""
    im = Image.new('RGB', (size * k, size * k), bg); paint(ImageDraw.Draw(im), size * k)
    return im.resize((size, size), Image.Resampling.LANCZOS)

def curve(p, q, r, s, n=24):
    """Points on a cubic Bezier."""
    t = np.linspace(0, 1, n)[:, None]; p, q, r, s = map(np.asarray, (p, q, r, s))
    return [tuple(v) for v in (1 - t) ** 3 * p + 3 * (1 - t) ** 2 * t * q + 3 * (1 - t) * t * t * r + t ** 3 * s]

def stroke(d, pts, color, w):
    """A thick line with round ends."""
    d.line([tuple(p) for p in pts], fill=color, width=round(w), joint='curve')
    for x, y in (pts[0], pts[-1]): d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=color)

def trace(points, q):
    """Walk a polyline by arc length, q from 0 to 1. Returns the drawn part and its tip, for a pen to follow."""
    p = np.asarray(points, float)
    seg = np.linalg.norm(np.diff(p, axis=0), axis=1); run = np.concatenate([[0], np.cumsum(seg)])
    d = q * run[-1]; k = int(np.searchsorted(run, d, side='right') - 1)
    if k >= len(seg): return p, p[-1]
    tip = p[k] + (p[k + 1] - p[k]) * (d - run[k]) / max(seg[k], 1e-6)
    return np.vstack([p[:k + 1], tip]), tip

def drum(im, region, font, color):
    """Digits 0 to 9 and 0 again, stacked, for odometer() in world.hpp. A region 256 by 2048 works well."""
    x, y, w, h = region; d = ImageDraw.Draw(im)
    for k in range(11): text(d, x + w / 2, y + h * (k + .5) / 11, str(k % 10), font, round(h / 11 * .9), color)
