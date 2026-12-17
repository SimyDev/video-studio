"""This film's own components (v2): a centred layout on a turning court circle, in Wolves colours.
Drawn with the canvas only, like charts.py. Numbers only come in as stats."""
import math
from dataclasses import dataclass, field
from typing import Optional
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from kit import blend, ease, mix, out
from stats import say

CX = 510                                 # the middle of the safe zone, which ends at 960 on the right
SLOT = blend(BG, PANEL, .7)              # an empty place, waiting for its bar or square


def arc(c, cx, cy, r, a0, a1, color, width):
    """Part of a circle, in degrees clockwise from the top."""
    if a1 - a0 < .5: return
    n = max(2, int((a1 - a0) / 2.5) + 2)
    pts = [(cx + r * math.sin(math.radians(mix(a0, a1, i / (n - 1)))), cy - r * math.cos(math.radians(mix(a0, a1, i / (n - 1))))) for i in range(n)]
    c.line(pts, color, width)


def initials(name): w = name.split(); return (w[0][0] + w[-1][0]).upper()


@dataclass
class Court:
    """A faint centre circle of dashes that turns slowly behind everything, so that no shot stands still."""
    y: float = 800
    r: float = 420
    def draw(self, c, t, shot):
        color = blend(BG, ACCENT, .3); turn = t * 5
        for i in range(50): a = turn + i * 7.2; arc(c, CX, self.y, self.r, a, a + (1.6, 2.8, 4.0)[i % 3], color, 10)   # uneven dashes, so the turn always shows


@dataclass
class Head:
    """A centred headline, with a short line under it."""
    text: object
    small: str = ''
    color: str = ACCENT
    y: float = 300
    def draw(self, c, t, shot):
        w = 70 * out(t, shot.start - .1, .45); c.rect(CX - w, 180, CX + w, 190, self.color, 5)
        end = c.wrapped(CX, self.y, self.text.upper(), 'number', 110, INK, 900, 2, .92, anchor='ms')
        if self.small: c.text(CX, end + 58, self.small, 'label', 36, MUTED, 'ms', fit=900)


@dataclass
class Note:
    """One line of text that rises in on a word."""
    text: object
    x: float
    y: float
    when: Optional[float] = None
    color: str = MUTED
    size: float = 36
    anchor: str = 'ms'
    font: str = 'label'
    def draw(self, c, t, shot):
        a = shot.start if self.when is None else self.when
        if t < a: return
        g = out(t, a, .4); c.text(self.x, self.y + 16 * (1 - g), self.text, self.font, self.size, blend(BG, self.color, g), self.anchor, fit=900)


@dataclass
class Title:
    """Big centred words, line by line, with short lines under them that come in on their words."""
    big: list
    small: str = ''
    lines: list = field(default_factory=list)       # (text, when)
    at: Optional[float] = None
    y: float = 560
    size: float = 190
    def draw(self, c, t, shot):
        a = shot.start if self.at is None else self.at; step = self.size * .9
        if self.small: c.text(CX, self.y - self.size * .95, self.small, 'label', 44, ACCENT, 'ms', fit=900)
        for i, line in enumerate(self.big):
            g = out(t, a + i * .2 - .3, .5)
            if g > 0: c.text(CX, self.y + i * step + 40 * (1 - g), line, 'number', self.size, blend(BG, INK, g), 'ms', fit=900)
        y = self.y + (len(self.big) - 1) * step; w = 200 * out(t, a, 1.2); c.rect(CX - w, y + 44, CX + w, y + 56, ACCENT, 6)
        for k, (text, when) in enumerate(self.lines):
            if t >= when: g = out(t, when, .4); c.wrapped(CX, y + 160 + k * 140 + 20 * (1 - g), text, 'label', 50, blend(BG, INK, g), 860, 2, 1.2, anchor='ms')


@dataclass
class Record:
    """A record, big, over a ring that fills to the win rate."""
    record: object                                  # say('{}-{}', wins, losses)
    label: str
    pct: object                                     # a stat in percent
    ring_label: str
    at: float
    ring_at: float
    color: str = ACCENT
    y: float = 600
    ry: float = 1040
    r: float = 220
    def draw(self, c, t, shot):
        g = out(t, self.at - .15, .6)
        c.text(CX, self.y - 290, self.label, 'label', 46, MUTED, 'ms')
        if g > 0: c.text(CX, self.y + 30 * (1 - g), self.record, 'number', 330, blend(BG, INK, g), 'ms', fit=900)
        c.circle(CX, self.ry, self.r + 22, ring=PANEL, width=44)
        q = out(t, self.ring_at - .2, 1.)
        arc(c, CX, self.ry, self.r, 0, 360 * self.pct.value / 100 * q, self.color, 44)
        if t >= self.ring_at - .2: c.text(CX, self.ry + 40, say('{}%', self.pct.show(q)), 'number', 170, INK, 'ms')
        c.text(CX, self.ry + 100, self.ring_label, 'label', 36, MUTED, 'ms')


@dataclass
class Pace:
    """Wins so far and where that pace ends: one segment per game of the season, solid so far, light ahead."""
    now: object                                     # wins so far
    games: object                                   # games played
    pace: object                                    # wins at the end of the season
    season: int
    label: str
    at: float
    color: str = ACCENT
    y: float = 1010
    def draw(self, c, t, shot):
        q = out(t, self.at, 1.6); x0, x1 = 60, 960; per = (x1 - x0) / self.season; played = round(self.games.value)
        c.text(CX, 330, self.label, 'label', 46, MUTED, 'ms', fit=900)
        c.text(CX, 720, self.pace.at(mix(self.now.value, self.pace.value, q)) if q < 1 else self.pace.show(), 'number', 400, INK, 'ms')
        ahead = played + (self.season - played) * q
        for k in range(self.season):
            color = self.color if k < played else blend(BG, self.color, .4) if k < ahead else SLOT
            c.rect(x0 + k * per, self.y, x0 + (k + 1) * per - 3, self.y + 90, color, 2)
        c.text(x0, self.y - 30, say('{} wins so far', self.now), 'label', 34, INK, 'ls')
        if q > 0: c.text(x1, self.y - 30, 'If they keep this up', 'label', 34, blend(BG, INK, out(t, self.at, .4)), 'rs')
        c.rect(x0 + played * per - 2, self.y - 8, x0 + played * per + 1, self.y + 110, INK)
        c.text(x0 + played * per, self.y + 160, say('Game {}', self.games), 'label', 32, MUTED, 'ms')
        c.text(x1, self.y + 160, 'Game 82', 'label', 32, MUTED, 'rs')


@dataclass
class Columns:
    """Columns that rise from one floor. items: (label, stat, colour, when), when None waits empty.
    A label can be (big, small). part=(index, stat): that column is solid up to the stat and light above, for a pace.
    lit=(index, when): the others go grey. swap=(index, colour, when): one column changes colour."""
    items: list
    box: tuple = (60, 450, 960, 1200)
    part: Optional[tuple] = None
    lit: Optional[tuple] = None
    swap: Optional[tuple] = None
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; n = len(self.items); gap = 60 if n <= 3 else 26; w = (x1 - x0 - gap * (n - 1)) / n
        most = max(s.value for _, s, _, _ in self.items); top = y0 + (150 if n <= 3 else 100); big = n <= 3
        for i, (label, s, color, when) in enumerate(self.items):
            x = x0 + i * (w + gap); dim = 0.
            if self.lit and i != self.lit[0]: dim = out(t, self.lit[1], .5)
            if self.swap and i == self.swap[0]: color = blend(color, self.swap[1], out(t, self.swap[2], .4))
            color = blend(color, QUIET, dim * .8)
            name, small = label if isinstance(label, tuple) else (label, '')
            waiting = when is None or t < when
            c.text(x + w / 2, y1 + (70 if big else 56), name, 'number', 64 if big else 44, blend(INK, MUTED, max(dim, .6 * waiting)), 'ms', fit=w)
            if small: c.text(x + w / 2, y1 + 112, small, 'label', 30, MUTED, 'ms', fit=w)
            c.rect(x, top, x + w, y1, SLOT, 10, (True, True, False, False))
            if waiting: continue
            g = out(t, when, .8); h = (y1 - top) * s.value / most * g
            if self.part and self.part[0] == i:
                base = self.part[1]; solid = min(h, (y1 - top) * base.value / most)
                c.rect(x, y1 - h, x + w, y1, blend(BG, color, .4), 10, (True, True, False, False))
                c.rect(x, y1 - solid, x + w, y1, color, 0)
                if solid > 60: c.text(x + w / 2, y1 - 26, say('{} so far', base), 'label', 30, BG, 'ms', fit=w - 20)
            else: c.rect(x, y1 - h, x + w, y1, color, 10, (True, True, False, False))
            c.text(x + w / 2, y1 - h - 24, s.show(g), 'number', 130 if big else 76, blend(INK, MUTED, dim), 'ms', fit=w)
        c.rect(x0, y1, x1, y1 + 4, LINE)


@dataclass
class Timeline:
    """Years along a line that draws from left to right. marks: (text, place from 0 to 1, tag, colour, when).
    A tag of '?' is an open ring that pulses."""
    marks: list
    at: float
    y: float = 820
    x0: float = 200
    x1: float = 840
    def draw(self, c, t, shot):
        g = ease(t, self.at - .2, self.at + 1.)
        c.rect(self.x0, self.y - 3, mix(self.x0, self.x1, g), self.y + 3, QUIET)
        for text, p, tag, color, when in self.marks:
            if t < when: continue
            x = mix(self.x0, self.x1, p); q = out(t, when, .5)
            c.text(x, self.y - 70, text, 'number', 96, blend(BG, INK, q), 'ms')
            if tag == '?':
                beat = (t - when) % 1.4 / 1.4; c.circle(x, self.y, 26 + 30 * beat, ring=blend(color, BG, beat), width=4)
                c.circle(x, self.y, 24 * q, ring=color, width=8); c.text(x, self.y + 150, '?', 'number', 120, color, 'ms')
                continue
            c.circle(x, self.y, 26 * q, color)
            if tag:
                w = c.measure(tag, 'label', 32) + 44; y = self.y + 60 + 24 * (1 - q)
                c.rect(x - w / 2, y, x + w / 2, y + 70, color, 35); c.text(x, y + 47, tag, 'label', 32, BG, 'ms')


@dataclass
class Rank:
    """A rank, huge, inside a ring that draws around it."""
    stat: object
    label: str
    context: object = ''
    color: str = ACCENT
    at: Optional[float] = None
    context_at: Optional[float] = None
    y: float = 800
    r: float = 280
    def draw(self, c, t, shot):
        a = shot.start if self.at is None else self.at; g = out(t, a - .2, 1.1)
        c.text(CX, self.y - self.r - 80, self.label, 'label', 46, MUTED, 'ms', fit=900)
        c.circle(CX, self.y, self.r + 18, ring=PANEL, width=36); arc(c, CX, self.y, self.r, 0, 360 * g, self.color, 36)
        if t >= a - .2: c.text(CX, self.y + 145 + 30 * (1 - out(t, a - .2, .5)), self.stat.show(), 'number', 420, INK, 'ms')
        when = a + .5 if self.context_at is None else self.context_at
        if self.context and t >= when:
            q = out(t, when, .4); c.wrapped(CX, self.y + self.r + 120 + 20 * (1 - q), self.context, 'label', 50, blend(BG, INK, q), 860, 2, 1.2, anchor='ms')


@dataclass
class Games:
    """Every game as a square, in order. groups: (first, last, colour, when), counted from 1. Squares light up one after another."""
    total: int
    groups: list
    cols: int = 9
    box: tuple = (60, 950, 960, 1250)
    gap: float = 12
    speed: float = .05
    def draw(self, c, t, shot):
        x0, y0, x1, _ = self.box; size = (x1 - x0 - self.gap * (self.cols - 1)) / self.cols
        for k in range(self.total):
            x = x0 + k % self.cols * (size + self.gap); y = y0 + k // self.cols * (size + self.gap)
            c.rect(x, y, x + size, y + size, SLOT, 8)
            for first, last, color, when in self.groups:
                if first <= k + 1 <= last:
                    q = out(t, when + (k + 1 - first) * self.speed, .3)
                    if q > 0: s = size * q; c.rect(x + (size - s) / 2, y + (size - s) / 2, x + (size + s) / 2, y + (size + s) / 2, color, 8)


@dataclass
class Who:
    """A player: initials in a disc, the name, and two stats side by side. No photo."""
    name: str
    line: str
    stats: list                                     # (label, stat, when)
    color: str = ACCENT
    y: float = 320
    def draw(self, c, t, shot):
        g = out(t, shot.start - .2, .5)
        if g > 0: c.circle(CX, self.y, 115 * g, self.color)
        if g > .5: c.text(CX, self.y + 46, initials(self.name), 'number', 130, BG, 'ms')
        c.text(CX, self.y + 250, self.name.upper(), 'number', 104, INK, 'ms', fit=900)
        c.text(CX, self.y + 305, self.line, 'label', 36, MUTED, 'ms')
        c.rect(CX - 1, 690, CX + 1, 880, LINE)
        for i, (label, s, when) in enumerate(self.stats):
            x = 285 + 450 * i; c.text(x, 730, label, 'label', 36, MUTED, 'ms')
            if t >= when: q = out(t, when, .5); c.text(x, 880 + 20 * (1 - q), s.show(q), 'number', 160, blend(BG, INK, q), 'ms', fit=400)


@dataclass
class Duel:
    """Two players side by side: initials, name, and one number each that counts up on its word."""
    a: str
    b: str
    sa: object
    sb: object
    times: tuple
    colors: tuple = (ACCENT, SECOND)
    y: float = 620
    def draw(self, c, t, shot):
        c.text(CX, self.y + 30, 'VS', 'number', 80, QUIET, 'ms')
        for i, (name, s, when, color) in enumerate(zip((self.a, self.b), (self.sa, self.sb), self.times, self.colors)):
            x = 285 + 450 * i; g = out(t, shot.start - .1 + .15 * i, .5)
            if g > 0: c.circle(x, self.y, 125 * g, color)
            if g > .5: c.text(x, self.y + 50, initials(name), 'number', 140, BG, 'ms')
            c.text(x, self.y + 230, name.upper(), 'number', 72, INK, 'ms', fit=400)
            if t >= when: q = out(t, when, .7); c.text(x, self.y + 500 + 20 * (1 - q), s.show(q), 'number', 260, blend(BG, INK, q), 'ms', fit=400)
