"""Components this film needed that the house film doesn't have. Drawn with the canvas, numbers only as stats.

  SeasonBars   three or more seasons side by side on one scale, each bar coming in on its word
  RecordCard   a record like 20-7, made of two stats with say(), as big as a StatCard
  TitleCard    a question in big letters, for the hook and the end, with lines that come in on their words"""
from dataclasses import dataclass, field
from typing import Optional
from charts import BODY, WHOLE, only_stats
from draw import ACCENT, BG, INK, MUTED, PANEL, QUIET
from kit import blend, mix, out, sat


def sweep(c, x0, x1, y, t, shot, color=ACCENT):
    """A line that fills across the whole shot, so the picture never stands still."""
    c.rect(x0, y, x1, y + 14, PANEL)
    c.rect(x0, y, mix(x0, x1, .12 + .88 * sat((t - shot.start + .15) / max(.5, shot.end - shot.start))), y + 14, color)


@dataclass
class Sweep:
    """The same line on its own, under a component that would otherwise stand still while the voice talks."""
    y: float
    box: tuple = (60, 0, 960, 0)
    color: str = ACCENT
    def draw(self, c, t, shot): sweep(c, self.box[0], self.box[2], self.y, t, shot, self.color)


@dataclass
class SeasonBars:
    """rows are (label, stat, colour). Each row on the same scale, coming in at its time in `times`."""
    rows: list
    times: Optional[list] = None
    at: Optional[float] = None
    highlight: Optional[str] = None                 # label of the row that lights up at `lit`. The others go grey
    lit: Optional[float] = None
    dim: bool = True                                # whether the other rows go grey when the highlight lights up
    box: tuple = BODY
    def __post_init__(self):
        for _, s, _ in self.rows: only_stats(s)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; a = shot.start if self.at is None else self.at
        most = max(s.value for _, s, _ in self.rows) or 1; n = len(self.rows); high = min(300, (y1 - y0) / n)
        dim = out(t, self.lit, .5) if self.dim and self.highlight and self.lit is not None else 0
        for i, (label, s, color) in enumerate(self.rows):
            when = self.times[i] if self.times else a + i * .35; y = y0 + i * high; g = out(t, when, .8)
            main = self.highlight == label
            c.text(x0, y + 50, label, 'label', 42, INK if t >= when and (main or not dim) else MUTED if t >= when else QUIET, fit=x1 - x0)
            track = (y + 84, y + 84 + 86); room = x1 - x0 - 230
            c.rect(x0, track[0], x0 + room, track[1], PANEL, 10, (False, True, True, False))
            if t < when: continue
            fill = color if main else blend(color, QUIET, dim)
            if main and self.lit is not None and t >= self.lit:                 # the lit bar glows in a slow beat
                beat = (t - self.lit) % 1.2 / 1.2; fill = blend(color, INK, .28 * (1 - beat) * out(t, self.lit, .3))
            end = x0 + max(8, room * s.value / most * g)
            c.rect(x0, track[0], end, track[1], fill, 10, (False, True, True, False))
            c.text(x0 + room + 26, track[1] - 4, s.show(g), 'number', 112, INK if main or not dim else MUTED)


@dataclass
class RecordCard:
    """A record such as 20-7: `record` is say('{}-{}', wins, losses). Laid out like a StatCard."""
    record: str
    label: str
    context: str = ''
    color: str = ACCENT
    at: Optional[float] = None
    context_at: Optional[float] = None
    box: tuple = WHOLE
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; a = shot.start if self.at is None else self.at; y = mix(y0, y1, .52)
        size = min(430, (x1 - x0) / c.measure(self.record, 'number', 100) * 100)
        c.text(x0, y - size * .82, self.label, 'label', 52, MUTED, fit=x1 - x0)
        if t >= a - .15: c.text(x0 + 60 * (1 - out(t, a - .15, .5)), y, self.record, 'number', size, blend(BG, INK, out(t, a - .15, .35)))
        sweep(c, x0, x1, y + 46, t, shot, self.color)
        when = a + .5 if self.context_at is None else self.context_at
        if self.context and t >= when: c.wrapped(x0, y + 150 + 24 * (1 - out(t, when, .4)), self.context, 'label', 50, blend(BG, INK, .3 + .7 * out(t, when, .3)), x1 - x0, 3, 1.25)


@dataclass
class TitleCard:
    """A question in big letters. lines are (text, time): smaller lines under it that come in on their words.
    big_at holds the big text back until a word."""
    big: str
    small: str = ''
    lines: list = field(default_factory=list)
    big_at: Optional[float] = None
    big_lines: int = 2                              # lines the big text may take. The lines under it start below that, from the first frame
    color: str = ACCENT
    box: tuple = (60, 380, 960, 1350)
    def draw(self, c, t, shot):
        x0, y0, x1, y1 = self.box; a = shot.start - .2 if self.big_at is None else self.big_at
        if self.small: c.text(x0, y0, self.small, 'label', 52, MUTED, fit=x1 - x0)
        y = y0 + 190
        if t >= a:
            g = out(t, a, .45)
            c.wrapped(x0, y + 40 * (1 - g), self.big.upper(), 'number', 190, blend(BG, INK, g), x1 - x0, self.big_lines, .9)
        y += (self.big_lines - 1) * 171
        sweep(c, x0, x1, y + 50, t, shot, self.color); y += 160
        for text, when in self.lines:
            if t < when: continue
            end = c.wrapped(x0, y + 24 * (1 - out(t, when, .4)), text, 'label', 50, blend(BG, INK, .3 + .7 * out(t, when, .3)), x1 - x0, 2, 1.25)
            y = end + 90
