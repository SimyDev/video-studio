"""Design sheets for the channel mascot: five options, each in three looks. Not a film. sheets.py renders it."""
from dataclasses import replace
from kit import Shot, Cam

TITLE = 'Mascot options'
SIZE = (1080, 1350)
FPS = 24
SUPERSAMPLE = 4 / 3
DURATION = 10.
STYLES = ['clay', 'blueprint', 'voxel']
SHADOW_SPAN = 9
CUES = {}
NAMES = ['kai', 'mitch', 'minh', 'arjun', 'dan']
FULL = Cam(yaw=-14, pitch=5, width=5.1, at=(0, .66, 0), fy=.50)
FACES = [2.26, 2.27, 2.20, 2.40, 2.06]   # how high each one's face is
close = lambda i: Cam(yaw=-16, pitch=3, width=2.75, at=(0, FACES[i], 0), fy=.52)
side = lambda i, c: replace(c, yaw=-c.yaw) if NAMES[i] == 'mitch' else c   # seen from the side his hair is parted on
SHOTS = [Shot(f'{n}{"_face" if face else ""}', i * 2 + face, cams=(side(i, c),) * 2) for i, n in enumerate(NAMES) for face, c in ((0, FULL), (1, close(i)))]
CHANNELS = []
ATLAS = (64, 64)
REGIONS = {}

def by(clay, blueprint, voxel): return dict(default=clay, clay=clay, blueprint=blueprint, voxel=voxel)
def fade(hair, skin, steps=16):
    """JET (hair) and FADE1 to FADE15, each a step closer to skin."""
    mixed = lambda a, b, q: '#' + ''.join(f'{round(int(a[i:i+2], 16) * (1 - q) + int(b[i:i+2], 16) * q):02x}' for i in (1, 3, 5))
    return {f'FADE{i}' if i else 'JET': by(*(mixed(a, b, (i / steps) ** 1.15) for a, b in zip(hair, skin))) for i in range(steps)}
FADE = fade(('#16141a', '#214b82', '#251e3c'), ('#dda074', '#a8dcfa', '#efac80'))
# The key colour is each mascot's own, nudged per look so it stays the same colour to the eye.
MATERIALS = {
    'KEY_KAI': by('#7f56d9', '#b79bff', '#9a6bff'), 'KEY_KAI2': by('#6641b8', '#8f74e0', '#7446d6'),
    'KEY_MITCH': by('#a2a4ac', '#e4edf6', '#b9b9ca'), 'KEY_MITCH2': by('#858791', '#b4c8dc', '#9797ad'),
    'KEY_MINH': by('#0fa3ae', '#4df0e6', '#16d3d6'), 'KEY_MINH2': by('#0b808c', '#2cc4c4', '#0da2ac'),
    'KEY_ARJUN': by('#3f8f4d', '#8df29a', '#3fcf62'), 'KEY_ARJUN2': by('#2f7040', '#62cc78', '#2aa34b'),
    'KEY_DAN': by('#ee6a1f', '#ffab6b', '#ff7a2b'), 'KEY_DAN2': by('#c95210', '#e8894a', '#d95c12'),
    'INK': by('#2b2430', '#2f5f95', '#40305c'), 'INK2': by('#33262a', '#2c5f98', '#412c42'),
    **FADE, 'BLACKS': by('#201e24', '#17407a', '#201a33'),
    'GREY': by('#b4b2b9', '#cfe4f7', '#c3bddb'), 'SALT': by('#6a6772', '#5c8fc4', '#6f648c'),
    'TONE1': by('#f0bd94', '#b6e6ff', '#ffc9a3'), 'TONE2': by('#dda074', '#a8dcfa', '#efac80'),
    'TONE3': by('#e8b189', '#b6e6ff', '#f8bd95'), 'TONE4': by('#bf8053', '#9fd0f2', '#cf8a58'), 'TONE5': by('#d59a6c', '#a2d6f5', '#e6a377'),
    'STUBBLE': by('#b48b6c', '#6fa5d3', '#bd8c78'),
    'DENIM': by('#4a6c9c', '#4d8bd0', '#4f7fd6'), 'DENIM2': by('#38557f', '#3a73b5', '#3c62b0'),
    'CREAM': by('#fff4e2', '#e3f4ff', '#fff3e4'), 'CHINO': by('#c9a77c', '#5d94cb', '#c79f86'), 'CHARCOAL': by('#474452', '#34649c', '#4b4372'),
    'HEATHER': by('#8d909c', '#7fb0de', '#9a9ac4'),
}
SFX = []
FINALE = 9.
