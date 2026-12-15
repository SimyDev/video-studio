"""Follow the ticket: how a DoorDash order finds its driver. Format, narration, shots, captions, cues and sound effects live here
and nowhere else. kit.py hands every number to the C++ engine, so a retimed cut stays in sync with poses, type and score."""
from kit import Shot, Cam, run
from voice import Voice

TITLE = 'How your DoorDash order finds a driver'
SIZE = (1080, 1920)
FPS = 24
SUPERSAMPLE = 4 / 3
STYLES = ['clay']
SHADOW_SPAN = 10

# One entry per shot, in the words of the recording. voice/take.wav sets every time below, and voice/pay.wav replaces the fluffed line.
V = Voice([
    ('hook',    'Do you ever wonder how your DoorDash order gets ordered?'),
    ('random',  "It's not random."),
    ('place',   'The moment you hit place order,'),
    ('system',  'a system called DeepRed jumps in.'),
    ('weigh',   'In a few seconds, it weighs things out'),
    ('near',    'like how close each driver is to the restaurant,'),
    ('fast',    'how fast they can get to you,'),
    ('traffic', 'and even the traffic and weather.'),
    ('bundle',  'It might also bundle your order with another one'),
    ('area',    'from the same area.'),
    ('ping',    'The best match gets a ping on their phone,'),
    ('pay',     'along with the paying distance.'),
    ('choose',  'They can accept it or pass,'),
    ('next',    'and if they pass, it goes to the next best driver.'),
    ('matched', 'So your dinner basically gets matched with the driver'),
    ('cooked',  "before it's even cooked."),
    ('follow',  'Follow for more.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said

# Named moments. C++ reads them as cue::press, Python as film.CUES['press'].
CUES = dict(
    wonder=W('hook', 'wonder'), order=W('hook', 'order'),
    nah=W('random', 'not'), random=W('random', 'random'),
    press=W('place', 'place'),
    called=W('system', 'called'), deep=W('system', 'DeepRed'), jump=W('system', 'jumps'), inside=W('system', 'in'),
    seconds=W('weigh', 'seconds'), weighs=W('weigh', 'weighs'), things=W('weigh', 'things'), out=W('weigh', 'out'),
    close=W('near', 'close'), each=W('near', 'each'), restaurant=W('near', 'restaurant'),
    fast=W('fast', 'fast'), you=W('fast', 'you'),
    traffic=W('traffic', 'traffic'), weather=W('traffic', 'weather'),
    bundle=W('bundle', 'bundle'), another=W('bundle', 'another'), one=W('bundle', 'one'),
    same=W('area', 'same'), area=W('area', 'area'),
    best=W('ping', 'best'), ping=W('ping', 'ping'),
    pay=W('pay', 'paying'), distance=W('pay', 'distance'),
    accept=W('choose', 'accept'), pass_=W('choose', 'pass'),
    nope=W('next', 'pass'), goes=W('next', 'goes'), next=W('next', 'next'), driver=W('next', 'driver'),
    dinner=W('matched', 'dinner'), match=W('matched', 'matched'), withd=W('matched', 'driver'),
    even=W('cooked', 'even'), cooked=W('cooked', 'cooked'),
    follow=W('follow', 'follow'), more=W('follow', 'more'),
)
C = CUES

SHOTS = [
    # Home, then the phone that prints the ticket
    Shot('hook', 0, lines=('Who gets', 'your order?'),
         cams=(Cam(yaw=20, pitch=9, width=5.9, at=(.15, .85, -.2), fy=.60), Cam(yaw=4, pitch=6, width=4.8, at=(.22, 1.05, -.2), fy=.60))),
    Shot('random', S('random'),
         cams=(Cam(yaw=-18, pitch=4, width=5.2, at=(0, .35, 0), fy=.45), Cam(yaw=-6, pitch=3, width=4.7, at=(0, .35, 0), fy=.45))),
    Shot('place', S('place'),
         cams=(Cam(yaw=-14, pitch=8, width=5.2, at=(.25, 1.0, .1), fy=.48), Cam(yaw=-4, pitch=5, width=5.5, at=(.25, 1.35, .1), fy=.48))),
    # DeepRed the crane
    Shot('system', S('system'), shadow=14,
         cams=(Cam(yaw=10, pitch=1, width=7.6, at=(.75, 1.9, 0), fy=.48), Cam(yaw=-4, pitch=-2, width=7.2, at=(.95, 2.2, 0), fy=.48))),
    Shot('weigh', S('weigh'),
         cams=(Cam(yaw=22, pitch=-4, width=4.7, at=(0, .95, 0), fy=.48), Cam(yaw=4, pitch=-2, width=4.2, at=(0, .95, 0), fy=.48))),
    Shot('near', S('near'), lens=8, shadow=16,
         cams=(Cam(yaw=14, pitch=46, width=8.6, at=(.1, -1.6, 0), fy=.50), Cam(yaw=-3, pitch=42, width=7.7, at=(0, -1.6, -.1), fy=.50))),
    Shot('fast', S('fast'), shadow=14, smooth=True,
         cams=(Cam(yaw=-16, pitch=8, width=7.0, at=(.2, .2, -.4), fy=.50), Cam(yaw=-4, pitch=10, width=6.2, at=(.5, .2, -.4), fy=.50))),
    Shot('traffic', S('traffic'), shadow=16,
         cams=(Cam(yaw=-4, pitch=16, width=6.8, at=(.5, .1, .3), fy=.47), Cam(yaw=-16, pitch=12, width=6.3, at=(.5, .5, .3), fy=.47))),
    Shot('bundle', S('bundle'),
         cams=(Cam(yaw=-16, pitch=4, width=4.6, at=(.1, 1.0, 0), fy=.46), Cam(yaw=2, pitch=3, width=4.2, at=(.1, 1.05, 0), fy=.46))),
    Shot('area', S('area'), shadow=14,
         cams=(Cam(yaw=16, pitch=12, width=7.6, at=(0, -.1, 0), fy=.49), Cam(yaw=2, pitch=9, width=7.0, at=(0, -.1, 0), fy=.49))),
    Shot('ping', S('ping'),
         cams=(Cam(yaw=-18, pitch=7, width=5.2, at=(.35, 1.35, .3), fy=.47), Cam(yaw=-6, pitch=4, width=4.5, at=(.35, 1.4, .3), fy=.47))),
    Shot('pay', S('pay'),
         cams=(Cam(yaw=12, pitch=11, width=4.6, at=(.1, .85, 0), fy=.46), Cam(yaw=-2, pitch=8, width=3.9, at=(.2, .95, 0), fy=.46))),
    Shot('choose', S('choose'), shadow=14,
         cams=(Cam(yaw=-8, pitch=30, width=7.2, at=(0, -1.0, .2), fy=.48), Cam(yaw=5, pitch=26, width=7.0, at=(0, -1.0, .2), fy=.48))),
    Shot('next', S('next'), shadow=14,
         cams=(Cam(yaw=14, pitch=7, width=7.6, at=(.5, 1.2, 0), fy=.46), Cam(yaw=-6, pitch=4, width=6.9, at=(1.0, 1.3, 0), fy=.46))),
    Shot('matched', S('matched'),
         cams=(Cam(yaw=18, pitch=6, width=5.4, at=(0, .85, 0), fy=.45), Cam(yaw=-2, pitch=4, width=5.2, at=(0, .85, 0), fy=.45))),
    Shot('cooked', S('cooked'),
         cams=(Cam(yaw=14, pitch=10, width=5.6, at=(.1, 1.0, -.4), fy=.47), Cam(yaw=4, pitch=8, width=5.0, at=(.1, 1.1, -.4), fy=.47))),
    Shot('follow', S('follow'), lines=('Dinner’s', 'here!'),
         cams=(Cam(yaw=-12, pitch=7, width=6.2, at=(.1, .7, 0), fy=.56), Cam(yaw=2, pitch=5, width=5.7, at=(.1, .7, 0), fy=.57))),
]

CHANNELS = []
ATLAS = (2048, 2048)
REGIONS = dict(                             # x, y, width, height. art.py paints them, scene.hpp reads art::order
    icons=(0, 0, 2048, 512),                # 8 by 2 grid, named in toybox.hpp. 8 is fries and 9 is noodles
    order=(0, 512, 496, 1030), offer=(496, 512, 496, 1030),
    pay=(992, 512, 560, 280), miles=(992, 792, 560, 280), button=(992, 1072, 600, 150),
    deepred=(992, 1232, 800, 200), shop=(992, 1442, 496, 106),
    dial=(1552, 512, 496, 496), ticket=(0, 1548, 330, 495), other=(330, 1548, 330, 495),
)

# Colours this film adds to the kit's palette. VANA, VANB and VANC are the three drivers.
MATERIALS = {'VANA': '#3c62cf', 'VANB': '#12998a', 'VANC': '#ef6c98', 'WALL4': '#f8cf6e',
             'MUSTARD': '#dc9a1e', 'MUSTARD2': '#b97812', 'DEEPRED': '#b8261f', 'DEEPRED2': '#8f1a19',
             'KRAFT': '#d79a5e', 'KRAFT2': '#bd7f46', 'BREAD': '#e79a45', 'RAWMEAT': '#e27d78', 'STORM': '#8fa3b8',
             'HOSTBLUE': '#2f6fb5', 'HOSTBLUE2': '#24558f', 'ROOM':'#7fb8b4', 'ROOM2': '#e9d3b0', 'TILEA': '#b9dfd6', 'GROUT': '#8fc2b8', 'NIGHT': '#f3b27a'}

SFX = [
    ('pop', C['wonder'], dict(gain=.035, pitch=420)), ('pop', C['order'] - .1, dict(gain=.05, pitch=520, pan=.2)),
    *run('click', S('random') + .02, .07, 5, gain=.05, pitch=700, up=-40), ('tap', C['nah'], dict(gain=.14, pitch=170)), ('tap', C['random'], dict(gain=.18, pitch=130)),
    ('click', C['press'] + .02, dict(gain=.12, pitch=520)), *run('click', C['press'] + .14, .06, 7, gain=.04, pitch=880),
    ('whoosh', S('system') + .05, dict(dur=.7, gain=.06, pan=.4)), ('tap', C['deep'], dict(gain=.18, pitch=100)), ('slide', C['jump'] - .05, dict(dur=.35, gain=.05)), ('click', C['inside'] + .02, dict(gain=.13, pitch=340)),
    ('slide', C['weighs'] - .25, dict(dur=.6, gain=.04)), *[('click', C[k] + .06, dict(gain=.07, pitch=p)) for k, p in (('weighs', 440), ('things', 500), ('out', 560))],
    *[('slide', C['close'] - .05 + .22 * i, dict(dur=.45, gain=.04, pan=p)) for i, p in enumerate((0, .3, -.3))], ('chime', C['restaurant'] + .1, dict(gain=.04)),
    ('hum', S('fast'), dict(dur=C['you'] - S('fast') + .1, gain=.035, pitch=130)), ('pop', C['you'] - .02, dict(gain=.07, pitch=460, pan=.2)),
    *run('pop', C['traffic'], .13, 3, gain=.05, pitch=300, up=-15), ('whoosh', C['weather'] - .25, dict(dur=1.0, gain=.07)), ('pop', C['weather'] + .12, dict(gain=.08, pitch=330)),
    ('tap', C['bundle'], dict(gain=.06, pitch=300)), ('slide', C['another'] - .4, dict(dur=.5, gain=.06, pan=.3)), ('click', C['one'] + .06, dict(gain=.14, pitch=300)),
    ('tap', C['same'] + .04, dict(gain=.10, pitch=240, pan=-.3)), ('tap', C['area'] + .04, dict(gain=.10, pitch=270, pan=.3)), ('chime', C['area'] + .12, dict(gain=.03)),
    ('slide', C['best'] - .1, dict(dur=.6, gain=.05)), ('hum', C['ping'] - .04, dict(dur=.42, gain=.05, pitch=140)), ('chime', C['ping'], dict(gain=.08)),
    ('pop', C['pay'] - .04, dict(gain=.07, pitch=440, pan=-.1)), ('pop', C['distance'] - .04, dict(gain=.07, pitch=540, pan=.1)),
    ('pop', C['accept'] - .04, dict(gain=.07, pitch=560, pan=-.3)), ('whoosh', C['pass_'] - .25, dict(dur=.4, gain=.05, pan=.2)), ('pop', C['pass_'] - .02, dict(gain=.07, pitch=260, pan=.3)),
    ('slide', C['goes'] - .05, dict(dur=.75, gain=.06, pan=.2)), ('tap', C['driver'] + .1, dict(gain=.10, pitch=230, pan=.3)), ('chime', C['driver'] + .16, dict(gain=.04)),
    ('slide', C['match'] - .25, dict(dur=.4, gain=.05)), ('click', C['match'] + .16, dict(gain=.12, pitch=360)), ('chime', C['match'] + .2, dict(gain=.05)),
    ('whoosh', C['even'] - .1, dict(dur=.35, gain=.04)), ('tap', C['cooked'] + .16, dict(gain=.12, pitch=190)),
    ('tap', C['follow'], dict(gain=.06, pitch=260)), ('pop', C['more'], dict(gain=.04, pitch=460)),
]
FINALE = C['more'] + .1
