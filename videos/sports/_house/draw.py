"""The canvas every component draws on, in units of a 1080 by 1920 frame. This is the only file that touches pixels,
so it knows every text that gets on screen, where it is, and which stats are in it. check.py reads that list.

Besides flat shapes there is what a picture needs: surfaces and light (paint, with texture.py), sheets with blur, shadow or a
blend mode (layer), and drawings from SVG paths (path). Words and numbers always go through text() or wrapped()."""
import re
from contextlib import contextmanager
from dataclasses import dataclass
from functools import lru_cache
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from fonts import face
from kit import COLORS
from stats import Say
BG, PANEL, LINE, QUIET, MUTED, INK, ACCENT, SECOND = (COLORS[k] for k in ('background', 'panel', 'line', 'quiet', 'muted', 'ink', 'accent', 'second'))

@dataclass
class Drawn:
    text: str
    box: tuple
    size: float
    font: str = ''

PAINTED = {}                                # what paint() made, by name and size

@lru_cache(256)
def outline(d):
    """An SVG path as a list of closed shapes. Knows M L H V C S Q Z, also in lower case."""
    tokens = re.findall(r'[MLHVCSQZmlhvcsqz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?', d); bad = re.sub(r'[MLHVCSQZmlhvcsqzeE\s\d.,+-]', '', d)
    assert not bad, f'path() does not know {sorted(set(bad))}. Use M L H V C S Q Z'
    shapes, i, x, y, op, sx, sy, last = [], 0, 0., 0., '', 0., 0., None
    def take(n):
        nonlocal i
        v = [float(t) for t in tokens[i:i + n]]; i += n; return v
    while i < len(tokens):
        if tokens[i].isalpha(): op = tokens[i]; i += 1
        o, rel = op.upper(), op.islower(); bx, by = (x, y) if rel else (0., 0.)
        if o == 'Z': x, y, last = sx, sy, None; op = 'l' if rel else 'L'; continue
        if o == 'M': a, b = take(2); x, y = bx + a, by + b; sx, sy = x, y; shapes.append([(x, y)]); op = 'l' if rel else 'L'; last = None; continue
        if not shapes[-1] or (len(shapes[-1]) > 1 and last is None and (x, y) != shapes[-1][-1]): shapes.append([(x, y)])
        if o == 'L': a, b = take(2); x, y = bx + a, by + b; shapes[-1].append((x, y)); last = None
        elif o == 'H': x = bx + take(1)[0]; shapes[-1].append((x, y)); last = None
        elif o == 'V': y = by + take(1)[0]; shapes[-1].append((x, y)); last = None
        else:
            if o == 'C': a, b, c, e, f, g = take(6)
            elif o == 'S': c, e, f, g = take(4); a, b = (2 * x - last[0] - bx, 2 * y - last[1] - by) if last else (x - bx, y - by)
            else: q, w, f, g = take(4); a, b, c, e = (x - bx + 2 * (bx + q - x) / 3), (y - by + 2 * (by + w - y) / 3), f + 2 * (q - f) / 3, g + 2 * (w - g) / 3
            p = np.array([(x, y), (bx + a, by + b), (bx + c, by + e), (bx + f, by + g)]); u = np.linspace(0, 1, 15)[1:, None]
            shapes[-1] += [tuple(v) for v in (1 - u) ** 3 * p[0] + 3 * u * (1 - u) ** 2 * p[1] + 3 * u * u * (1 - u) * p[2] + u ** 3 * p[3]]
            x, y = p[3]; last = tuple(p[2])
    return tuple(tuple(s) for s in shapes if len(s) > 2)

class Canvas:
    def __init__(self, width):
        self.k = width / 1080; self.w, self.h = width, round(width * 1920 / 1080 / 2) * 2
        self.im = Image.new('RGB', (self.w, self.h), BG); self.d = ImageDraw.Draw(self.im); self.drawn = []

    def rect(self, x0, y0, x1, y1, fill, r=0, corners=None):
        """corners: which ones are round, from the top left clockwise. Bars are square where they start."""
        if x1 - x0 < .5 or y1 - y0 < .5: return
        k = self.k; box = [round(x0 * k), round(y0 * k), max(round(x0 * k), round(x1 * k) - 1), max(round(y0 * k), round(y1 * k) - 1)]
        r = min(r, (x1 - x0) / 2, (y1 - y0) / 2) * k
        if r < 1: self.d.rectangle(box, fill=fill)
        else: self.d.rounded_rectangle(box, r, fill=fill, corners=corners)

    def circle(self, x, y, r, fill=None, ring=None, width=0):
        k = self.k; self.d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=fill, outline=ring, width=max(1, round(width * k)) if ring else 0)

    def line(self, points, fill, width):
        k = self.k; p = [(x * k, y * k) for x, y in points]
        if len(p) > 1: self.d.line(p, fill=fill, width=max(1, round(width * k)), joint='curve')
        if width > 3:
            for x, y in (points[0], points[-1]): self.circle(x, y, width / 2, fill)

    def area(self, points, fill): self.d.polygon([(x * self.k, y * self.k) for x, y in points], fill=fill)

    def path(self, d, x, y, scale=1., fill=INK, turn=0., flip=False, about=(0, 0)):
        """A drawing from an SVG path, with its point `about` at x, y. turn is in degrees, clockwise. Holes stay open."""
        k = self.k; a = np.radians(turn); cos, sin = np.cos(a), np.sin(a); shapes = []
        for s in outline(d):
            p = (np.array(s) - about) * scale * ((-1, 1) if flip else (1, 1)); shapes.append([((x + u * cos - v * sin) * k, (y + u * sin + v * cos) * k) for u, v in p])
        if len(shapes) == 1: self.d.polygon(shapes[0], fill=fill); return
        mask = Image.new('1', (self.w, self.h))
        for s in shapes:
            one = Image.new('1', (self.w, self.h)); ImageDraw.Draw(one).polygon(s, fill=1); mask = ImageChops.logical_xor(mask, one)
        self.im.paste(Image.new(self.im.mode, (self.w, self.h), fill), (0, 0), mask); self.d = ImageDraw.Draw(self.im)

    def paint(self, name, make, x0=0, y0=0, x1=1080, y1=1920, mode='normal', opacity=1.):
        """A surface or light from texture.py, or any function of (width, height) that returns an array of 0 to 1 with 3 colours,
        or 4 with how much of it there is. It is made once for each name and size."""
        k = self.k; w, h = max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k)); key = (name, w, h)
        if key not in PAINTED:
            if len(PAINTED) > 60: PAINTED.clear()
            PAINTED[key] = np.asarray(make(w, h), 'float32')
        a = PAINTED[key]; alpha = a[:, :, 3:4] * opacity if a.shape[2] == 4 else np.full((h, w, 1), opacity, 'float32')
        self._blend(a[:, :, :3] * alpha, alpha, round(x0 * k), round(y0 * k), mode)

    @contextmanager
    def layer(self, opacity=1., blur=0., mode='normal', inside=None):
        """What is drawn in here goes on a sheet of its own, which is then laid over the rest.
            with c.layer(opacity=.4, blur=18, mode='multiply'): c.circle(540, 900, 120, '#10203A')      a soft shadow
            with c.layer(inside=lambda: c.circle(540, 700, 200, '#fff')): c.paint('ball', …)             only within a shape
        mode: normal, multiply (ink, shadow), screen or add (light)."""
        below = self.im, self.d
        def sheet(): self.im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
        try:
            sheet(); yield self; top = self.im
            if inside: sheet(); inside(); top.putalpha(ImageChops.multiply(top.getchannel('A'), self.im.getchannel('A')))
        finally: self.im, self.d = below
        if blur: top = top.convert('RGBa').filter(ImageFilter.GaussianBlur(blur * self.k)).convert('RGBA')
        box = top.getchannel('A').getbbox()
        if not box: return
        a = np.asarray(top.crop(box), 'float32') / 255; alpha = a[:, :, 3:4] * opacity
        self._blend(a[:, :, :3] * alpha, alpha, box[0], box[1], mode)

    def _blend(self, p, a, x, y, mode):
        """Lays colours p, already times their cover a, over the picture at pixel x, y."""
        assert mode in ('normal', 'multiply', 'screen', 'add'), f'there is no blend mode {mode!r}'
        x0, y0, x1, y1 = max(0, x), max(0, y), min(self.w, x + p.shape[1]), min(self.h, y + p.shape[0])
        if x1 <= x0 or y1 <= y0: return
        p, a = p[y0 - y:y1 - y, x0 - x:x1 - x], a[y0 - y:y1 - y, x0 - x:x1 - x]; b = np.asarray(self.im.crop((x0, y0, x1, y1)), 'float32') / 255; old = None
        if self.im.mode == 'RGBA':                  # a sheet inside a sheet
            old = b[:, :, 3:4]; b = b[:, :, :3]
            if mode != 'normal': p, a = p * old, a * old
            cover = a + old * (1 - a); b = b * old
        out = p + b * (1 - a) if mode == 'normal' else b * (1 - a) + b * p if mode == 'multiply' else b + p - b * p if mode == 'screen' else b + p
        if old is not None: out = np.dstack([np.divide(out, cover, out=np.zeros_like(out), where=cover > 1e-4), cover])
        self.im.paste(Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype('uint8'), self.im.mode), (x0, y0))

    def picture(self, path, x0, y0, x1, y1):
        """A logo, fitted into a box."""
        im = Image.open(path).convert('RGBA'); k = self.k; q = min((x1 - x0) * k / im.width, (y1 - y0) * k / im.height)
        im = im.resize((max(1, round(im.width * q)), max(1, round(im.height * q))), Image.Resampling.LANCZOS)
        self.im.paste(im, (round((x0 + x1) / 2 * k - im.width / 2), round((y0 + y1) / 2 * k - im.height / 2)), im)

    def measure(self, s, font, size): return face(font, 200).getlength(str(s)) * size / 200

    def text(self, x, y, s, font, size, fill=INK, anchor='ls', fit=None, turn=0., edge=None, opacity=1.):
        """Draws on a baseline (anchor ls, ms or rs) and shrinks to fit a width. Returns the width used.
        turn is in degrees, clockwise, around x, y. edge is an outline: (colour, width)."""
        if not s: return 0
        if fit:
            w = self.measure(s, font, size)
            if w > fit: size *= fit / w
        k = self.k; f = face(font, max(1, round(size * k))); more = dict(stroke_width=max(1, round(edge[1] * k)), stroke_fill=edge[0]) if edge else {}
        box = self.d.textbbox((x * k, y * k), str(s), font=f, anchor=anchor, stroke_width=more.get('stroke_width', 0))
        if not turn and opacity >= 1: self.d.text((x * k, y * k), str(s), font=f, fill=fill, anchor=anchor, **more)
        else:
            sheet = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0)); ImageDraw.Draw(sheet).text((x * k, y * k), str(s), font=f, fill=fill, anchor=anchor, **more)
            if turn: sheet = sheet.convert('RGBa').rotate(-turn, Image.Resampling.BICUBIC, center=(x * k, y * k)).convert('RGBA')
            a = np.asarray(sheet, 'float32') / 255; self._blend(a[:, :, :3] * a[:, :, 3:] * opacity, a[:, :, 3:] * opacity, 0, 0, 'normal')
            r = np.radians(turn); near = [((u - x * k) * np.cos(r) - (v - y * k) * np.sin(r) + x * k, (u - x * k) * np.sin(r) + (v - y * k) * np.cos(r) + y * k) for u in box[::2] for v in box[1::2]]
            box = min(u for u, _ in near), min(v for _, v in near), max(u for u, _ in near), max(v for _, v in near)
        self.drawn.append(Drawn(s, tuple(float(v / k) for v in box), size, font))
        return self.measure(s, font, size)

    def wrapped(self, x, y, s, font, size, fill=INK, width=900, lines=2, leading=1.18, anchor='ls', **more):
        """Up to `lines` lines, broken where they come out most even. Returns the baseline of the last one."""
        words = str(s).split(); best = None
        def splits(ws, n):
            if n == 1 or len(ws) == 1: yield [ws]; return
            yield [ws]
            for i in range(1, len(ws)):
                for rest in splits(ws[i:], n - 1): yield [ws[:i], *rest]
        for parts in splits(words, lines):
            widest = max(self.measure(' '.join(p), font, size) for p in parts); cost = (max(1, widest / width), len(parts), widest)
            if best is None or cost < best[0]: best = (cost, parts)
        size /= best[0][0]
        for i, part in enumerate(best[1]):
            line = ' '.join(part); keep = Say(line, s.stats, s.final, s.kind) if isinstance(s, Say) else line
            self.text(x, y + i * size * leading, keep, font, size, fill, anchor, **more)
        return y + (len(best[1]) - 1) * size * leading
