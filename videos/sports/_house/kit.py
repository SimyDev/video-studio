"""Plumbing shared by every stage: the channel's settings, the shots with their times, and easing.

  python3 kit.py      checks the whole film: every number, the safe zones and the sponsor's disclosure. See check.py"""
import json, sys
from dataclasses import dataclass
from pathlib import Path
root = Path(__file__).resolve().parent
if __name__ == '__main__': sys.modules['kit'] = sys.modules['__main__']   # film.py imports this module back

REPO = next(p for p in root.parents if (p / 'channels').is_dir())
CHANNEL = json.loads((REPO / 'channels/sports.json').read_text())
import look                                 # noqa: E402  (the film's own name, colours and lettering)
STYLE, COLORS = CHANNEL['style'], {**CHANNEL['colors'], **look.COLORS}
CAPTION = {'ink': COLORS['ink'], 'lit': COLORS['accent'], 'edge': COLORS['background'], **look.CAPTION}
SAFE = (60, 150, 960, 1570)                 # left, top, right, bottom of 1080x1920. Apps draw over the rest

def sat(x): return max(0., min(1., x))
def ease(t, a, b):
    u = sat((t - a) / max(1e-6, b - a)); return u * u * (3 - 2 * u)
def out(t, a, length=.6):
    """Ease-out: fast at first, then settling. For bars, counters and everything that arrives."""
    return 1 - (1 - sat((t - a) / max(1e-6, length))) ** 4
def mix(a, b, q): return a + (b - a) * q
def blend(a, b, q):
    """A colour between two. Flat pictures need no transparency."""
    return '#' + ''.join(f'{round(mix(int(a[i:i+2], 16), int(b[i:i+2], 16), sat(q))):02x}' for i in (1, 3, 5))

def contrast(a, b):
    """How well one colour reads on another: 1 is not at all, 21 is black on white."""
    def light(c): return sum(k * (v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for k, v in zip((.2126, .7152, .0722), (int(c[i:i+2], 16) / 255 for i in (1, 3, 5))))
    x, y = sorted((light(a), light(b))); return (y + .05) / (x + .05)
def readable():
    """What is wrong with the look's colours. The captions need their outline, and the sponsor's disclosure is ink on the panel."""
    need = [('ink', COLORS['ink'], 'background', COLORS['background'], 4.5), ('ink', COLORS['ink'], 'panel', COLORS['panel'], 4.5), ('muted', COLORS['muted'], 'background', COLORS['background'], 3),
            ('caption ink', CAPTION['ink'], 'caption edge', CAPTION['edge'], 4.5), ('caption lit', CAPTION['lit'], 'caption edge', CAPTION['edge'], 3)]
    unknown = [k for k in look.COLORS if k not in CHANNEL['colors']] + [k for k in look.CAPTION if k not in ('ink', 'lit', 'edge')]
    return [f'look.py has {k}, which the kit does not know' for k in unknown] + [f'{a} ({x}) does not read on {b} ({y}): {contrast(x, y):.1f}, and it needs {n}' for a, x, b, y, n in need if contrast(x, y) < n]

@dataclass(frozen=True)
class Shot:
    name: str
    start: float
    parts: tuple                            # components from charts.py, drawn in order
    end: float = 0                          # filled in below

def run(kind, start, gap, n, up=0, **options):
    """The same sound effect n times, for SFX: *run('click', 1.2, .08, 10, pitch=420, up=32). up climbs the pitch."""
    return [(kind, start + gap * i, dict(options, pitch=options['pitch'] + up * i) if 'pitch' in options else dict(options)) for i in range(n)]

import film                                 # noqa: E402  (film.py imports Shot and run from this module)
import sponsor                              # noqa: E402
voice = getattr(film, 'VOICE', None)
styles, fps = list(film.STYLES), film.FPS
OUT_W, OUT_H = film.SIZE
shots, duration = sponsor.place(list(film.SHOTS), film.DURATION)
starts = [s.start for s in shots]
ends = starts[1:] + [duration]
shots = [Shot(s.name, s.start, tuple(s.parts), e) for s, e in zip(shots, ends)]
frames = round(fps * duration)

def build(force=False):
    """Nothing to compile here. Catches mistakes in film.py before a render starts."""
    assert styles == [STYLE], f'STYLES has to be [{STYLE!r}]'
    assert (OUT_W, OUT_H, fps) == (1080, 1920, 30), 'sports videos are 1080x1920 at 30 fps'
    assert starts[0] == 0 and starts == sorted(starts) and starts[-1] < duration, 'shot starts must ascend from 0'
    assert len({s.name for s in shots}) == len(shots), 'shot names repeat'
    assert not readable(), '; '.join(readable())

def shot_at(t): return max(i for i, s in enumerate(starts) if s <= t + 1e-6)

if __name__ == '__main__':
    build()
    import check
    check.main()
