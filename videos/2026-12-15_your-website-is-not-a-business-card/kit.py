"""Plumbing shared by every stage. Generates film.gen.hpp from film.py and looks.py, keeps
engine.so current, and evaluates the camera. You should rarely need to edit this file."""
import ctypes as C, math, os, re, shutil, subprocess, sys
from dataclasses import dataclass, replace
from pathlib import Path
from typing import Callable, Optional
root = Path(__file__).resolve().parent
if __name__ == '__main__': sys.modules['kit'] = sys.modules['__main__']   # film.py imports this module back

def sat(x): return max(0., min(1., x))
def ease(t, a, b):
    u = sat((t - a) / (b - a)); return u * u * (3 - 2 * u)
def mix(a, b, q): return a + (b - a) * q

@dataclass(frozen=True)
class Cam:
    """Orbit camera. Angles in degrees. width is how many world units span the short side of the frame
    at the target, so a shot framed for 9:16 still holds its subject in 1:1 and 16:9."""
    yaw: float = 0          # positive moves the camera toward -x (left of the set), negative toward +x
    pitch: float = 8        # positive looks down. 75 to 85 is an overhead insert
    width: float = 7        # 5 to 8 wide, 4 to 5 medium, 2.5 to 3.5 close-up
    at: tuple = (0, .2, 0)  # world point the camera orbits
    fy: float = .57         # where that point sits in a vertical frame, 0 top to 1 bottom
    roll: float = 0

@dataclass(frozen=True)
class Shot:
    name: str
    start: float
    cams: tuple                       # (Cam at the cut in, Cam at the cut out)
    label: str = ''                   # small line above the caption
    lines: tuple = ('', '')           # one or two caption lines
    vary: Optional[dict] = None       # {'voxel': ({'pitch': 20}, {'pitch': 14})} overrides per look
    settle: Optional[float] = None    # seconds after the cut when the move comes to rest. None keeps drifting
    smooth: bool = False              # ignore the look's stepped cadence, for handwriting and inserts
    track: Optional[Callable] = None  # t -> (dx, dy, dz) added to the target so the camera follows a prop
    blur: float = 1                   # background blur multiplier
    lens: Optional[float] = None      # overrides the look's lens. 12 to 16 with yaw 45, pitch 32 is isometric
    shadow: Optional[float] = None    # overrides SHADOW_SPAN. Give wide dioramas more, close-ups less

def run(kind, start, gap, n, up=0, **options):
    """The same sound effect n times, for SFX: *run('pop', 1.2, .08, 10, pitch=420, up=32). up climbs the pitch."""
    return [(kind, start + gap * i, dict(options, pitch=options['pitch'] + up * i) if 'pitch' in options else dict(options)) for i in range(n)]

import film                           # noqa: E402  (film.py imports Shot and Cam from this module)
from looks import LOOKS, MATERIALS    # noqa: E402
styles = list(film.STYLES)
shots = list(film.SHOTS)
starts = [s.start for s in shots]
ends = starts[1:] + [film.DURATION]
fps, duration = film.FPS, film.DURATION
voice = getattr(film, 'VOICE', None)              # a voice.Voice, or None
channels = list(film.CHANNELS) + ['voice']        # ch[VOICE] is narration loudness, 0 without narration
frames = round(fps * duration)
OUT_W, OUT_H = film.SIZE
LANDSCAPE, SQUARE = OUT_W > OUT_H * 1.2, OUT_H * .83 <= OUT_W <= OUT_H * 1.2
LEAD = .24   # the camera is already moving at each cut and has not stopped at the next one

regions = dict(getattr(film, 'REGIONS', {}))      # named rectangles of the art.py atlas, art::name in C++
RESERVED = set('''alignas alignof and asm auto bool break case catch char class const constexpr continue decltype default delete do
 double else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept not operator
 or private protected public register return short signed sizeof static struct switch template this throw true try typedef typename
 union unsigned using virtual void volatile while xor'''.split())

def check():
    mats_ = set(MATERIALS) | set(film.MATERIALS)
    for what, names in (('shot', [s.name for s in shots]), ('cue', film.CUES), ('channel', channels), ('region', regions), ('material', film.MATERIALS)):
        for n in names:
            assert re.fullmatch(r'[A-Za-z]\w*', n) and n not in RESERVED, f'{what} name {n!r} becomes a C++ name. Use letters, digits and _, and avoid C++ keywords'
        assert len(set(names)) == len(list(names)), f'{what} names repeat'
    for n in channels: assert n.upper() not in mats_, f'channel {n!r} has the name of a material'
    for n, r in regions.items(): assert len(r) == 4 and r[0] >= 0 and r[1] >= 0 and r[0] + r[2] <= film.ATLAS[0] and r[1] + r[3] <= film.ATLAS[1], f'region {n} {r} is outside ATLAS {film.ATLAS}'
    assert starts[0] == 0 and starts == sorted(starts) and starts[-1] < duration, 'shot starts must ascend from 0'
    for n in styles: assert n in LOOKS, f'unknown look {n}. Choose from {", ".join(LOOKS)}'
    mats = MATERIALS + list(film.MATERIALS)
    for n in styles:
        have = set(LOOKS[n]['palette']) | set(film.MATERIALS)
        missing = [m for m in mats if m not in have]
        assert not missing, f'{n} palette is missing {missing}'
    for name, t in film.CUES.items(): assert 0 <= t <= duration, f'cue {name}={t} is outside the film'

def header():
    check()
    f = lambda x: repr(float(x)) + 'f'
    mats = MATERIALS + list(film.MATERIALS)
    def colour(n, m):
        v = film.MATERIALS.get(m)
        if v is None: return LOOKS[n]['palette'][m]
        return v if isinstance(v, str) else v.get(n, v['default'])
    o = ['// Generated by kit.py from film.py and looks.py. Do not edit.', '#pragma once']
    o.append('enum Mat{' + ','.join(mats) + ',MCOUNT};')
    o.append('enum Look{' + ','.join(n.upper() for n in LOOKS) + '};')
    o.append('enum Form{SOFT,PORTRAIT,BLOCK,TOY};')
    o.append(f'const int styleLook[]={{{",".join(n.upper() for n in styles)}}};')
    o.append(f'const int styleForm[]={{{",".join(LOOKS[n]["form"] for n in styles)}}};')
    o.append(f'const int pal[][MCOUNT]={{')
    for n in styles: o.append(' {' + ','.join('0x' + colour(n, m).lstrip('#') for m in mats) + '},')
    o.append('};')
    o.append('enum ShotId{' + ','.join('SHOT_' + s.name.upper() for s in shots) + ',SHOTS};')
    o.append(f'constexpr float CUT[]={{{",".join(f(t) for t in starts + [duration])}}};')
    o.append(f'constexpr float DURATION={f(duration)};')
    o.append('namespace cue{' + ''.join(f'constexpr float {k}={f(v)};' for k, v in film.CUES.items()) + '}')
    o.append('enum Channel{' + ''.join(c.upper() + ',' for c in channels) + 'CHCOUNT};')
    o.append(f'const int TW={film.ATLAS[0]},TH={film.ATLAS[1]};')
    w, h = film.ATLAS
    o.append('struct Region{float u0=0,v0=0,u1=0,v1=0;};')
    o.append('namespace art{constexpr Region whole={0,0,1,1}' + ''.join(f',{n}={{{f(x / w)},{f(y / h)},{f((x + a) / w)},{f((y + b) / h)}}}' for n, (x, y, a, b) in regions.items()) + ';}')
    return '\n'.join(o) + '\n'

def build(force=False):
    """Rebuild engine.so when any source is newer. Editing film.py timings is enough to trigger it."""
    gen = root / 'film.gen.hpp'
    text = header()
    if not gen.exists() or gen.read_text() != text: gen.write_text(text)
    so = root / 'engine.so'
    src = list(root.glob('*.hpp')) + [root / 'engine.cpp']
    if not force and so.exists() and so.stat().st_mtime >= max(p.stat().st_mtime for p in src): return so
    cxx = os.environ.get('CXX') or shutil.which('clang++') or shutil.which('g++')
    assert cxx, 'No C++ compiler. On macOS run: xcode-select --install'
    tmp = root / f'engine.{os.getpid()}.so'
    done = subprocess.run([cxx, '-std=c++17', '-ffast-math', '-O3', '-fPIC', '-shared', '-Wno-unused-value',
                    str(root / 'engine.cpp'), '-o', str(tmp)])
    if done.returncode: sys.exit('The engine did not compile. Fix the first error above.')
    tmp.replace(so)
    return so

_native = None
def native():
    global _native
    if _native is None:
        _native = C.CDLL(str(build()))
        _native.draw3d.argtypes = [C.c_int] * 3 + [C.c_void_p] * 4
        _native.draw3d.restype = None
    return _native

def shot_at(t):
    return max(i for i, s in enumerate(starts) if s <= t + 1e-6)

def camera(st, t):
    """Returns (pose time, shot index, Cam). Pose time is stepped for looks with a cadence."""
    i = shot_at(t); s = shots[i]; look = styles[st]
    step = LOOKS[look]['cadence']
    if step and not s.smooth: t = max(s.start, math.floor(step * t + 1e-4) / step)
    a, b = s.cams
    if s.vary and look in s.vary:
        a, b = (replace(c, **v) for c, v in zip(s.cams, s.vary[look]))
    u = ease(t, s.start - LEAD, s.start + s.settle if s.settle else ends[i] + LEAD)
    at = [mix(p, q, u) for p, q in zip(a.at, b.at)]
    if s.track: at = [p + d for p, d in zip(at, s.track(t))]
    return t, i, Cam(*(mix(getattr(a, k), getattr(b, k), u) for k in ('yaw', 'pitch', 'width')), tuple(at),
                     mix(a.fy, b.fy, u), mix(a.roll, b.roll, u))

def framing(c, caption):
    """Frame span and target position for the output shape. Captions sit above the subject in vertical
    and square films, and in a column on the left in landscape."""
    if LANDSCAPE: return c.width * 1.06 * OUT_W / OUT_H, .70 if caption else .5, c.fy - .05
    if SQUARE: return c.width * 1.40, .5, c.fy + (.12 if caption else 0)
    return c.width, .5, c.fy

if __name__ == '__main__':
    build(force='--force' in sys.argv)
    print(f'{film.TITLE}: {len(shots)} shots, {duration}s, {frames} frames, looks {", ".join(styles)}. engine.so is current.')
