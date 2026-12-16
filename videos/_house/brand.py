"""What stays the same in every video, whatever the look: Mitch, the caption type and the outro.
film.py puts MASCOT in its MATERIALS and takes its outro cue from outro(). lettering.py reads the caption settings.
art.py returns alive(V, t) as channels, which keep Mitch breathing and blinking in time with the voice."""
import math
from functools import lru_cache

LOOKS = ['graphite', 'clay', 'blueprint', 'print', 'riviera', 'voxel', 'woodshop', 'deco']
DEFAULT_LOOK = 'clay'

# --- Captions: one font and one place in every look. Only the colours come from the look. ---
CAPTION_FONT, LABEL_FONT, CAPTION_SIZE = 'clay', 'round', 73
SUBTITLE_AT = .74                      # share of the height, clear of the buttons apps draw over the video

# --- Outro: Mitch waves in the last shot, in the hold after the last spoken word. ---
OUTRO = 1.3                            # seconds. Never 1.5 or more
def outro(V):
    """When the outro starts. The film ends OUTRO seconds later."""
    assert V.tail < 1.5, f'the hold after the last word is {V.tail}s. The outro has to stay under 1.5s'
    return round(V.duration - V.tail, 3)

# --- Mitch's colours. Grey quarter zip, black hair and pants, white tee, black and gold glasses, nudged per look so they read the same. ---
def _by(*colours): return dict(zip(LOOKS, colours), default=colours[1])
def _mixed(a, b, q): return '#' + ''.join(f'{round(int(a[i:i+2], 16) * (1 - q) + int(b[i:i+2], 16) * q):02x}' for i in (1, 3, 5))
#          graphite   clay       blueprint  print      riviera    voxel      woodshop   deco
_HAIR = ('#1b1f29', '#16141a', '#214b82', '#232127', '#1d1a22', '#251e3c', '#241a1a', '#1a141c')
_SKIN = ('#d8a07c', '#dda074', '#a8dcfa', '#f0bd8c', '#dc9c70', '#efac80', '#e2ab78', '#dca684')
_FADE = 16
MASCOT = {
    'MITCH_HAIR': _by(*_HAIR),         # the fade follows: MITCH_FADE1 is nearly hair, MITCH_FADE15 nearly skin
    **{f'MITCH_FADE{i}': _by(*(_mixed(h, s, (i / _FADE) ** 1.15) for h, s in zip(_HAIR, _SKIN))) for i in range(1, _FADE)},
    'MITCH_SKIN': _by(*_SKIN),
    'MITCH_KNIT': _by('#a7adb6', '#a2a4ac', '#e4edf6', '#b3b1ae', '#a9adb6', '#b9b9ca', '#aeaaa4', '#aaa5ab'),
    'MITCH_KNIT2': _by('#868d98', '#858791', '#b4c8dc', '#8f8d8b', '#898e99', '#9797ad', '#8e8a85', '#88838a'),
    'MITCH_PANTS': _by('#272c37', '#201e24', '#17407a', '#29272d', '#24242d', '#201a33', '#2b2324', '#2a222e'),
    'MITCH_TEE': _by('#f1efe6', '#fff4e2', '#e3f4ff', '#fff3da', '#fff9ea', '#fff3e4', '#fff0d8', '#fff4dc'),
    'MITCH_ZIP': _by('#343a46', '#474452', '#34649c', '#3a373d', '#3c3f4c', '#4b4372', '#4a3f3f', '#40363f'),
    'MITCH_FRAME': _by('#1b1d24', '#1b1a1f', '#0c2f66', '#1f1d22', '#1c1b22', '#17122b', '#1f1818', '#17131b'),
    'MITCH_WIRE': _by('#d0a660', '#c99c52', '#f2dda0', '#c8923a', '#cfa050', '#f0b94a', '#c9923f', '#d3a356'),
}

# --- Small movements on the voice. ---
CHANNELS = ['beat', 'blink']

@lru_cache(4)
def _moments(V):
    """Seconds of the beats (longer words, at most one every .4 s) and of the blinks (ends of phrases, or a word when none came for 3 s)."""
    beats, blinks = [], []
    for word, start, end, _ in V.words:
        if len(word.strip('.,?!')) > 3 and (not beats or start - beats[-1] > .4): beats.append(start)
        if word[-1] in '.,?!' and (not blinks or end - blinks[-1] > 1.1): blinks.append(end)
        elif not blinks or start - blinks[-1] > 3: blinks.append(start)
    return beats, blinks

def alive(V, t):
    """beat: 0 to 1, a nod that starts on a word. blink: 1 open, 0 shut."""
    beats, blinks = _moments(V) if V else ([i * 1.1 for i in range(99)], [.7 + i * 2.7 for i in range(40)])
    bump = lambda at, length: math.sin(math.pi * (t - at) / length) ** 2 if 0 < t - at < length else 0.
    return dict(beat=max((bump(b, .36) for b in beats), default=0.), blink=1 - max((bump(b - .04, .20) for b in blinks), default=0.))
