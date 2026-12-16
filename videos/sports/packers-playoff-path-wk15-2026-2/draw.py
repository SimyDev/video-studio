"""The canvas every component draws on, in units of a 1080 by 1920 frame. This is the only file that touches pixels,
so it knows every text that gets on screen, where it is, and which stats are in it. check.py reads that list."""
from dataclasses import dataclass
from PIL import Image, ImageDraw
from fonts import face
from kit import COLORS
from stats import Say
BG, PANEL, LINE, QUIET, MUTED, INK, ACCENT, SECOND = (COLORS[k] for k in ('background', 'panel', 'line', 'quiet', 'muted', 'ink', 'accent', 'second'))

@dataclass
class Drawn:
    text: str
    box: tuple
    size: float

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

    def picture(self, path, x0, y0, x1, y1):
        """A logo, fitted into a box."""
        im = Image.open(path).convert('RGBA'); k = self.k; q = min((x1 - x0) * k / im.width, (y1 - y0) * k / im.height)
        im = im.resize((max(1, round(im.width * q)), max(1, round(im.height * q))), Image.Resampling.LANCZOS)
        self.im.paste(im, (round((x0 + x1) / 2 * k - im.width / 2), round((y0 + y1) / 2 * k - im.height / 2)), im)

    def measure(self, s, font, size): return face(font, 200).getlength(str(s)) * size / 200

    def text(self, x, y, s, font, size, fill=INK, anchor='ls', fit=None):
        """Draws on a baseline (anchor ls, ms or rs) and shrinks to fit a width. Returns the width used."""
        if not s: return 0
        if fit:
            w = self.measure(s, font, size)
            if w > fit: size *= fit / w
        k = self.k; f = face(font, max(1, round(size * k))); self.d.text((x * k, y * k), str(s), font=f, fill=fill, anchor=anchor)
        a, b, c, d = self.d.textbbox((x * k, y * k), str(s), font=f, anchor=anchor)
        self.drawn.append(Drawn(s, (a / k, b / k, c / k, d / k), size))
        return self.measure(s, font, size)

    def wrapped(self, x, y, s, font, size, fill=INK, width=900, lines=2, leading=1.18, anchor='ls'):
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
            self.text(x, y + i * size * leading, keep, font, size, fill, anchor)
        return y + (len(best[1]) - 1) * size * leading
