"""The film. Format, shots, captions, cues and sound effects live here and nowhere else.
kit.py hands every number to the C++ engine, so a retimed cut stays in sync with poses, type and score."""
from kit import Shot, Cam, ease

TITLE = 'One small thing'
SIZE = (1080, 1920)        # (1920, 1080) and (1080, 1080) also work. Reframe the cameras after changing it
FPS = 24
SUPERSAMPLE = 4 / 3        # render width relative to output, then downscaled
DURATION = 6.75            # narrated films take this from voice.py instead, see the top of that file
STYLES = ['clay']          # any of: graphite clay blueprint print riviera voxel woodshop deco
SHADOW_SPAN = 9            # world units covered by the shadow map around the camera target

# Named moments. C++ reads them as cue::tick, Python as film.CUES['tick'].
CUES = dict(arrive=4.45, tick=5.05, ticked=5.45, lift=5.75)

SHOTS = [
    Shot('wide', 0, lines=('One small thing', 'at a time.'),
         cams=(Cam(yaw=-27, pitch=13, width=6.3, at=(0, .12, -.2)), Cam(yaw=2, pitch=8, width=5.5, at=(0, .12, -.2)))),
    Shot('choose', 1.8, label='Pick one', lines=('“Just this', 'before lunch.”'),
         cams=(Cam(yaw=24, pitch=7, width=3.9, at=(0, 1.02, -.6), roll=.8), Cam(yaw=11, pitch=4, width=3.45, at=(0, 1.06, -.6), roll=.8))),
    Shot('done', 4.1, label='Finish it', lines=('Tick the box.', ''), settle=1.1, smooth=True,
         cams=(Cam(yaw=-9, pitch=62, width=3.1, at=(.1, .1, .5)), Cam(yaw=4, pitch=77, width=2.6, at=(.1, .1, .56)))),
]

# Values computed per frame in art.py and read in C++ as ch[PEN_X]. Retuning them needs no rebuild.
CHANNELS = ['pen_x', 'pen_y']
ATLAS = (800, 1000)        # pixel size of the art.py texture
REGIONS = {}               # parts of it by name, 'menu': (x, y, width, height). C++ reads art::menu

# Extra materials beyond looks.py. One colour, or one per look with a default.
MATERIALS = {}

# Sound effects: (kind, time, options). Kinds and options are listed in score.py.
SFX = [
    ('click', .12, dict(gain=.08, pitch=420, pan=-.3)),
    ('tap', 1.86, dict(gain=.06)),
    ('whoosh', 3.98, dict(dur=.34, gain=.05)),
    ('scribble', CUES['tick'], dict(dur=CUES['ticked'] - CUES['tick'])),
    ('chime', CUES['ticked'] + .04, dict(gain=.07)),
]
FINALE = CUES['ticked'] + .05   # when the closing chord lands
