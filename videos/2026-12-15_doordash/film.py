"""How your DoorDash order finds a driver, built on the house film. Format, narration, shots, captions, cues and sound effects live here and nowhere else.
kit.py hands every number to the C++ engine, so a retimed cut stays in sync with poses, type and score."""
from kit import Shot, Cam, run
from voice import Voice

TITLE = 'How your DoorDash order finds a driver'
SIZE = (1080, 1920)
FPS = 24
SUPERSAMPLE = 4 / 3
STYLES = ['clay']
SHADOW_SPAN = 10

# One entry per shot, in the words of the recording. voice/take.wav sets every time below.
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
    random=W('random', 'random'),
    press=W('place', 'place'),
    land=W('system', 'DeepRed'), jump=W('system', 'jumps'), inside=W('system', 'in'),
    weighs=W('weigh', 'weighs'), out=W('weigh', 'out'),
    close=W('near', 'close'), each=W('near', 'each'), restaurant=W('near', 'restaurant'),
    fast=W('fast', 'fast'), you=W('fast', 'you'),
    traffic=W('traffic', 'traffic'), weather=W('traffic', 'weather'),
    bundle=W('bundle', 'bundle'), another=W('bundle', 'another'), one=W('bundle', 'one'),
    same=W('area', 'same'), area=W('area', 'area'),
    best=W('ping', 'best'), ping=W('ping', 'ping'),
    pay=W('pay', 'paying'), distance=W('pay', 'distance'),
    accept=W('choose', 'accept'), pass_=W('choose', 'pass'),
    nope=W('next', 'pass'), goes=W('next', 'goes'), next=W('next', 'next'), driver=W('next', 'driver'),
    dinner=W('matched', 'dinner'), match=W('matched', 'matched'),
    even=W('cooked', 'even'), cooked=W('cooked', 'cooked'),
    follow=W('follow', 'follow'), more=W('follow', 'more'),
)
C = CUES
CITY = dict(lens=14, shadow=12)                 # near-isometric toy city

SHOTS = [
    Shot('hook', 0, lines=('Who brings', 'your dinner?'),
         cams=(Cam(yaw=14, pitch=18, width=4.6, at=(0, .85, -.5), fy=.595), Cam(yaw=-2, pitch=14, width=4.1, at=(0, .98, -.6), fy=.605))),
    Shot('random', S('random'),
         cams=(Cam(yaw=-20, pitch=22, width=4.6, at=(0, -.9, 0), fy=.46), Cam(yaw=-12, pitch=17, width=4.1, at=(0, -.9, 0), fy=.46))),
    Shot('place', S('place'), smooth=True,
         cams=(Cam(yaw=12, pitch=52, width=3.7, at=(.1, .1, .25), fy=.46, roll=3), Cam(yaw=2, pitch=60, width=3.1, at=(.1, .1, .45), fy=.46, roll=2))),
    Shot('system', S('system'), label='The system', lines=('DeepRed', ''),
         cams=(Cam(yaw=-18, pitch=9, width=5.6, at=(0, -.1, 0), fy=.50), Cam(yaw=-6, pitch=6, width=5.1, at=(0, 0, 0), fy=.50))),
    Shot('weigh', S('weigh'),
         cams=(Cam(yaw=20, pitch=6, width=6.0, at=(0, 1.05, 0), fy=.45), Cam(yaw=5, pitch=4, width=5.5, at=(0, 1.15, 0), fy=.45))),
    Shot('near', S('near'), label='1', lines=('How close?', ''), **CITY,
         cams=(Cam(yaw=26, pitch=54, width=6.9, at=(0, -1.2, -.2), fy=.54), Cam(yaw=12, pitch=50, width=5.9, at=(0, -1.2, -.2), fy=.54))),
    Shot('fast', S('fast'), label='2', lines=('How fast?', ''), **CITY,
         cams=(Cam(yaw=-20, pitch=34, width=3.8, at=(.75, -1.1, .9), fy=.54), Cam(yaw=-8, pitch=30, width=3.3, at=(1.15, -1.0, 1.7), fy=.54))),
    Shot('traffic', S('traffic'), label='3', lines=('What’s in the way?', ''), **CITY,
         cams=(Cam(yaw=28, pitch=34, width=3.3, at=(-.25, -1.15, .1), fy=.57), Cam(yaw=18, pitch=28, width=3.4, at=(-.1, -.85, .1), fy=.57))),
    Shot('bundle', S('bundle'),
         cams=(Cam(yaw=18, pitch=16, width=3.7, at=(.1, .75, 0), fy=.46), Cam(yaw=-4, pitch=12, width=3.3, at=(0, .75, 0), fy=.46))),
    Shot('area', S('area'), **CITY,
         cams=(Cam(yaw=22, pitch=46, width=4.6, at=(.75, -1.1, 1.6), fy=.48), Cam(yaw=10, pitch=42, width=4.0, at=(.75, -1.0, 1.8), fy=.48))),
    Shot('ping', S('ping'), label='Best match', lines=('Ping!', ''),
         cams=(Cam(yaw=-16, pitch=6, width=6.2, at=(0, .5, 0), fy=.55), Cam(yaw=-2, pitch=4, width=4.9, at=(0, 1.0, 0), fy=.55))),
    Shot('pay', S('pay'),
         cams=(Cam(yaw=-12, pitch=48, width=3.4, at=(0, .1, .1), fy=.46, roll=-4), Cam(yaw=2, pitch=58, width=2.9, at=(0, .1, .1), fy=.46, roll=-3))),
    Shot('choose', S('choose'), label='Their call', lines=('Yes or no?', ''),
         cams=(Cam(yaw=10, pitch=5, width=5.0, at=(0, 1.0, 0), fy=.55), Cam(yaw=-4, pitch=4, width=4.5, at=(0, 1.1, 0), fy=.55))),
    Shot('next', S('next'),
         cams=(Cam(yaw=-14, pitch=11, width=6.8, at=(0, -.35, 0), fy=.47), Cam(yaw=4, pitch=8, width=6.4, at=(.05, -.3, 0), fy=.47))),
    Shot('matched', S('matched'),
         cams=(Cam(yaw=-16, pitch=24, width=4.9, at=(0, .65, -.3), fy=.45), Cam(yaw=-4, pitch=19, width=4.3, at=(0, .75, -.3), fy=.45))),
    Shot('cooked', S('cooked'),
         cams=(Cam(yaw=24, pitch=38, width=4.4, at=(.28, .15, 0), fy=.46), Cam(yaw=12, pitch=32, width=4.0, at=(.28, .2, 0), fy=.46))),
    Shot('follow', S('follow'), lines=('More like', 'this?'),
         cams=(Cam(yaw=8, pitch=8, width=4.7, at=(0, 1.0, -.6), fy=.59), Cam(yaw=-3, pitch=6, width=4.4, at=(0, 1.05, -.6), fy=.60))),
]

CHANNELS = []
ATLAS = (2048, 2048)
REGIONS = dict(                             # x, y, width, height. art.py paints them, scene.hpp reads art::order
    icons=(0, 0, 2048, 512),                # 8 by 2 grid, named in toybox.hpp
    order=(0, 512, 496, 1030), offer=(496, 512, 496, 1030),
    pay=(992, 512, 560, 280), miles=(992, 792, 560, 280), button=(992, 1072, 600, 150),
    deepred=(992, 1232, 800, 200), shop=(992, 1442, 496, 106),
)

# Colours this film adds to the kit's palette. VANA, VANB and VANC are the three drivers.
MATERIALS = {'VANA': '#3c62cf', 'VANB': '#12998a', 'VANC': '#ef6c98', 'WALL4': '#f8cf6e',
             'MUSTARD': '#dc9a1e', 'MUSTARD2': '#b97812', 'HOSTBLUE': '#2f6fb5', 'HOSTBLUE2': '#24558f', 'DEEPRED': '#b8261f', 'DEEPRED2': '#8f1a19',
             'KRAFT': '#d79a5e', 'KRAFT2': '#bd7f46', 'BREAD': '#e79a45', 'RAWMEAT': '#e27d78', 'STORM': '#8fa3b8'}

SFX = [
    ('pop', C['wonder'], dict(gain=.035, pitch=420)), ('pop', C['order'], dict(gain=.04, pitch=520, pan=.1)),
    *run('tap', S('random') + .06, .17, 3, gain=.08, pitch=260, up=-25), ('pop', C['random'] + .02, dict(gain=.08, pitch=200)),
    ('whoosh', S('place'), dict(dur=.5, gain=.04)), ('click', C['press'] + .02, dict(gain=.12, pitch=520)), ('chime', C['press'] + .14, dict(gain=.035)),
    ('whoosh', C['land'] - .34, dict(dur=.4, gain=.07)), ('tap', C['land'], dict(gain=.20, pitch=105)), ('pop', C['jump'], dict(gain=.06, pitch=380)), ('tap', C['inside'] + .2, dict(gain=.09, pitch=300)),
    ('slide', C['weighs'] - .1, dict(dur=.6, gain=.04)), *run('click', C['weighs'], .22, 4, gain=.035, pitch=440, up=30),
    *[('whoosh', C[k] - .1, dict(dur=.5, gain=.03, pan=p)) for k, p in (('close', -.3), ('each', .3))], ('chime', C['restaurant'] + .1, dict(gain=.035)),
    ('hum', S('fast'), dict(dur=C['you'] - S('fast') + .2, gain=.03, pitch=120)), *run('click', S('fast') + .1, .1, 11, gain=.02, pitch=700), ('tap', C['you'] + .1, dict(gain=.07, pitch=300)),
    *run('pop', C['traffic'], .13, 3, gain=.05, pitch=300, up=-15), ('whoosh', C['weather'] - .1, dict(dur=1.0, gain=.07)),
    ('tap', C['bundle'], dict(gain=.07, pitch=250, pan=-.2)), ('slide', C['another'] - .5, dict(dur=.55, gain=.06, pan=.3)), ('click', C['one'] + .05, dict(gain=.10, pitch=330)),
    *run('pop', C['same'], .14, 2, gain=.06, pitch=420, up=90), ('chime', C['area'] + .1, dict(gain=.03)),
    ('hum', C['ping'] - .04, dict(dur=.42, gain=.05, pitch=140)), ('chime', C['ping'], dict(gain=.07)),
    ('pop', C['pay'] - .04, dict(gain=.07, pitch=440, pan=-.1)), ('pop', C['distance'] - .04, dict(gain=.07, pitch=540, pan=.1)),
    ('pop', C['accept'] - .04, dict(gain=.07, pitch=560, pan=-.2)), ('pop', C['pass_'] - .04, dict(gain=.07, pitch=260, pan=.2)),
    ('whoosh', C['goes'] + .05, dict(dur=.6, gain=.05, pan=.2)), ('tap', C['driver'], dict(gain=.10, pitch=230, pan=.2)), ('chime', C['driver'] + .06, dict(gain=.035)),
    ('slide', C['match'] - .4, dict(dur=.4, gain=.05)), ('click', C['match'] + .02, dict(gain=.12, pitch=360)), ('chime', C['match'] + .08, dict(gain=.05)),
    ('tap', C['even'] + .02, dict(gain=.10, pitch=190)), ('whoosh', C['even'] + .04, dict(dur=1.0, gain=.06)),
    ('pop', C['follow'], dict(gain=.04, pitch=460)),
]
FINALE = C['more'] + .1
