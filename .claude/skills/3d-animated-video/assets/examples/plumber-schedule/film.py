"""The film. Format, narration, shots, captions, cues and sound effects live here and nowhere else.
kit.py hands every number to the C++ engine, so a retimed cut stays in sync with poses, type and score."""
from kit import Shot, Cam, run
from voice import Voice

TITLE = 'How a plumber’s software schedules ten jobs'
SIZE = (1080, 1920)
FPS = 24
SUPERSAMPLE = 4 / 3
STYLES = ['clay']
SHADOW_SPAN = 10

# One entry per shot. No recording yet, so voice.py estimates the timing. Put the recording in
# voice/take.wav and run python3 voice.py: every cut and cue below moves to the real delivery.
V = Voice([
    ('hook',   'How does a plumber’s software schedule ten jobs across a city?'),
    ('guess',  'Just send vans to the closest house?'),
    ('closed', 'Nobody’s home there until three,'),
    ('leak',   'and a leak across town was promised nine.'),
    ('card',   'So systems like this usually turn jobs into cards:'),
    ('facts',  'where, when, how long, and what skill it needs.'),
    ('rules',  'Gas work, for example, only goes to a licensed plumber.'),
    ('drive',  'Then it estimates the drive between every stop.'),
    ('count',  'One van alone has over three million possible orders.'),
    ('draft',  'So it drafts one decent plan,'),
    ('swap',   'swaps two jobs, and asks: is that less driving?'),
    ('keep',   'Better? Keep it. Worse? Undo it.'),
    ('again',  'Often it does that thousands of times.'),
    ('loops',  'The tangle becomes three tidy routes.'),
    ('burst',  'Then at eleven in the morning, a pipe bursts.'),
    ('slot',   'It goes in. Only flexible jobs move.'),
    ('text',   'Customers get new arrival times,'),
    ('human',  'and a person can still overrule it.'),
    ('worth',  'Less driving can mean one more paid job.'),
    ('payoff', 'Ten jobs, three vans, and one plan that actually works.'),
])
VOICE, DURATION = V, V.duration

# Named moments. C++ reads them as cue::closest, Python as film.CUES['closest'].
CUES = dict(
    ten=V.said('hook', 'ten'),
    send=V.start('guess') + .25, closest=V.said('guess', 'closest'),
    nobody=V.said('closed', 'nobody’s'), three=V.said('closed', 'three'),
    leak=V.said('leak', 'leak'), nine=V.said('leak', 'nine'),
    cards=V.said('card', 'cards'), lift=V.said('card', 'systems'),
    where=V.said('facts', 'where'), when=V.said('facts', 'when'), howlong=V.said('facts', 'long'), skill=V.said('facts', 'skill'),
    gas=V.said('rules', 'gas'), only=V.said('rules', 'only'), licensed=V.said('rules', 'licensed'),
    estimates=V.said('drive', 'estimates'), every=V.said('drive', 'every'),
    alone=V.said('count', 'alone'), million=V.said('count', 'million'),
    drafts=V.start('draft') + .1, planned=V.said('draft', 'plan'),
    swaps=V.said('swap', 'swaps'), less=V.said('swap', 'less'),
    better=V.said('keep', 'better'), worse=V.said('keep', 'worse'), back=V.said('keep', 'undo'),
    again=V.start('again') + .05, times=V.said('again', 'times'),
    tangle=V.said('loops', 'tangle'), tidy=V.said('loops', 'tidy'),
    burst=V.said('burst', 'pipe'),
    goes=V.said('slot', 'goes'), flexible=V.said('slot', 'flexible'),
    text=V.said('text', 'customers'),
    person=V.said('human', 'person'), overrule=V.said('human', 'overrule'),
    more=V.said('worth', 'one'), paid=V.said('worth', 'paid'),
    jobs=V.said('payoff', 'ten'), works=V.said('payoff', 'works'),
)
C = CUES
S = V.start
CITY = dict(lens=14, shadow=12)                 # near-isometric toy city

SHOTS = [
    Shot('hook', 0, lines=('10 jobs.', '1 city.'), **CITY,
         cams=(Cam(yaw=30, pitch=42, width=8.0, at=(.1, -1.2, 0), fy=.53), Cam(yaw=14, pitch=46, width=7.2, at=(.1, -1.2, 0), fy=.53))),
    Shot('guess', S('guess'), label='The obvious way', lines=('Closest first?', ''), **CITY,
         cams=(Cam(yaw=20, pitch=52, width=4.4, at=(.5, -1.1, -.45), fy=.53), Cam(yaw=8, pitch=45, width=3.6, at=(.95, -1.1, -.55), fy=.54))),
    Shot('closed', S('closed'), **CITY,
         cams=(Cam(yaw=-8, pitch=20, width=2.35, at=(1.45, -1.05, -.75), fy=.5), Cam(yaw=4, pitch=16, width=2.1, at=(1.45, -1.05, -.75), fy=.5))),
    Shot('leak', S('leak'), **CITY,
         cams=(Cam(yaw=24, pitch=24, width=2.4, at=(-1.5, -1.05, .9), fy=.5), Cam(yaw=10, pitch=19, width=2.1, at=(-1.5, -1.05, .9), fy=.5))),
    Shot('card', S('card'), **CITY,
         cams=(Cam(yaw=-24, pitch=46, width=6.4, at=(0, -1.0, 0), fy=.54), Cam(yaw=-10, pitch=40, width=6.9, at=(0, -.4, 0), fy=.52))),
    Shot('facts', S('facts'),
         cams=(Cam(yaw=20, pitch=10, width=5.0, at=(0, .35, 0), fy=.38), Cam(yaw=-6, pitch=6, width=4.55, at=(0, .35, 0), fy=.38))),
    Shot('rules', S('rules'), label='Hard rule', lines=('Right skill only', ''),
         cams=(Cam(yaw=-12, pitch=8, width=7.0, at=(0, .55, 0), fy=.54), Cam(yaw=6, pitch=5, width=6.4, at=(0, .55, 0), fy=.54))),
    Shot('drive', S('drive'), **CITY,
         cams=(Cam(yaw=24, pitch=58, width=7.4, at=(0, -1.2, 0), fy=.43), Cam(yaw=4, pitch=64, width=6.2, at=(0, -1.2, 0), fy=.43))),
    Shot('count', S('count'), label='10 jobs, 1 van', lines=('Possible orders', ''),
         cams=(Cam(yaw=22, pitch=9, width=6.9, at=(.15, .3, 0), fy=.47), Cam(yaw=-8, pitch=5, width=6.3, at=(.15, .3, 0), fy=.47))),
    Shot('draft', S('draft'),
         cams=(Cam(yaw=36, pitch=11, width=7.2, at=(0, 1.7, 0), fy=.39), Cam(yaw=20, pitch=7, width=6.5, at=(0, 1.7, 0), fy=.39))),
    Shot('swap', S('swap'),
         cams=(Cam(yaw=-16, pitch=4, width=5.6, at=(0, 2.0, .2), fy=.37), Cam(yaw=-4, pitch=3, width=5.1, at=(0, 2.1, .2), fy=.37))),
    Shot('keep', S('keep'),
         cams=(Cam(yaw=22, pitch=4, width=3.9, at=(0, 1.45, .2), fy=.38), Cam(yaw=8, pitch=8, width=4.2, at=(0, 1.4, .2), fy=.38))),
    Shot('again', S('again'),
         cams=(Cam(yaw=-22, pitch=10, width=7.0, at=(0, 1.7, 0), fy=.39), Cam(yaw=-10, pitch=6, width=6.4, at=(0, 1.7, 0), fy=.39))),
    Shot('loops', S('loops'), **CITY,
         cams=(Cam(yaw=4, pitch=74, width=6.1, at=(0, -1.3, 0), fy=.39), Cam(yaw=18, pitch=64, width=7.0, at=(0, -1.3, 0), fy=.41))),
    Shot('burst', S('burst'), **CITY,
         cams=(Cam(yaw=-18, pitch=24, width=2.6, at=(-.05, -.95, .85), fy=.5), Cam(yaw=-4, pitch=20, width=2.15, at=(-.12, -.9, .85), fy=.5))),
    Shot('slot', S('slot'), label='Re-plan', lines=('Make room', ''),
         cams=(Cam(yaw=18, pitch=5, width=5.2, at=(.55, 1.2, .2), fy=.42), Cam(yaw=4, pitch=4, width=4.4, at=(.7, 1.15, .2), fy=.42))),
    Shot('text', S('text'),
         cams=(Cam(yaw=-12, pitch=48, width=3.9, at=(0, .1, .2), fy=.46, roll=-4), Cam(yaw=2, pitch=58, width=3.4, at=(0, .1, .2), fy=.46, roll=-3))),
    Shot('human', S('human'),
         cams=(Cam(yaw=-18, pitch=6, width=7.3, at=(-.6, 1.1, .3), fy=.45), Cam(yaw=-4, pitch=4, width=6.7, at=(-.6, 1.15, .3), fy=.45))),
    Shot('worth', S('worth'), label='Why it pays', lines=('One more job', ''),
         cams=(Cam(yaw=-14, pitch=6, width=6.6, at=(0, .3, 0), fy=.54), Cam(yaw=6, pitch=4, width=5.6, at=(0, .5, 0), fy=.54))),
    Shot('payoff', S('payoff'), **CITY,
         cams=(Cam(yaw=6, pitch=50, width=6.6, at=(0, -1.2, 0), fy=.49), Cam(yaw=24, pitch=44, width=7.7, at=(0, -1.2, 0), fy=.49))),
]

CHANNELS = []
ATLAS = (2304, 2048)
REGIONS = dict(                             # x, y, width, height. art.py paints them, scene.hpp reads art::card
    icons=(0, 0, 2048, 512),                # 8 by 2 grid: numbers 1 to 10, flame, drop, tick, +1, !, cross
    card=(0, 512, 896, 1152), screen=(896, 512, 496, 1030), message=(896, 1542, 496, 253), driving=(896, 1812, 496, 223),
    hours=(1392, 512, 160, 1536), after3=(0, 1664, 448, 192), by9=(448, 1664, 448, 192),
    van=(1552, 512, 496, 248), shop=(1552, 780, 496, 106), flame=(1552, 1008, 496, 496), digits=(2048, 0, 256, 2048),
)

# Van and wall colours this film adds to the kit's palette.
MATERIALS = {'VANA': '#3c62cf', 'VANB': '#12998a', 'VANC': '#ef6c98', 'WALL4': '#f8cf6e'}

SFX = [
    *run('pop', C['ten'] + .05, .05, 10, gain=.018, pitch=420, up=32),
    ('hum', C['send'], dict(dur=C['closest'] - C['send'] + .2, gain=.022, pitch=92, pan=.1)),
    *run('tap', C['nobody'] + .06, .18, 3, gain=.06, pitch=300, pan=-.1), ('pop', C['three'] - .28, dict(gain=.06, pitch=380, pan=.2)),
    *run('pop', S('leak') + .25, .44, 6, gain=.022, pitch=980, pan=.25), ('pop', C['nine'] - .28, dict(gain=.06, pitch=380, pan=-.2)),
    ('whoosh', C['lift'], dict(dur=1.5, gain=.045)), *run('click', C['lift'] + .90, .10, 10, gain=.03, pitch=520, up=14),
    *[('tap', C[k] - .02, dict(gain=.07, pitch=p, pan=-.15)) for k, p in (('where', 250), ('when', 280), ('howlong', 310), ('skill', 350))],
    ('whoosh', C['only'] + .05, dict(dur=.45, gain=.05)), ('tap', C['licensed'] + .1, dict(gain=.10, pitch=230)), ('chime', C['licensed'] + .16, dict(gain=.035)),
    *run('click', C['estimates'] - .4, .065, 22, gain=.018, pitch=600, up=16),
    *run('click', S('count') + .1, .085, int((C['million'] - S('count')) / .085), gain=.028, pitch=380, up=7), ('chime', C['million'] + .06, dict(gain=.05)),
    *run('tap', C['drafts'] + .26, .16, 10, gain=.055, pitch=230, up=8),
    ('whoosh', C['swaps'] + .1, dict(dur=.9, gain=.05)), ('slide', C['less'] - .3, dict(dur=.55, gain=.05)), ('tap', C['swaps'] + 1.06, dict(gain=.08, pitch=260, pan=-.2)), ('tap', C['swaps'] + 1.14, dict(gain=.08, pitch=220, pan=.2)),
    ('chime', C['better'], dict(gain=.045)), ('whoosh', C['worse'] - .1, dict(dur=.45, gain=.04)), ('pop', C['worse'] + .28, dict(gain=.07, pitch=190)), ('tap', C['back'] + .26, dict(gain=.07, pitch=240)),
    *run('tap', C['again'] + .38, (C['times'] - C['again'] + .35) / 4, 4, gain=.06, pitch=230, up=22),
    ('hum', S('loops'), dict(dur=C['tidy'] - S('loops') + .5, gain=.022, pitch=110)), ('whoosh', S('loops') - .12, dict(dur=.4, gain=.04)),
    ('pop', C['burst'], dict(gain=.08, pitch=240, pan=-.15)), ('whoosh', C['burst'] - .05, dict(dur=1.5, gain=.09, pan=-.15)), ('pop', C['burst'] + .14, dict(gain=.06, pitch=520)),
    ('slide', C['goes'], dict(dur=.55, gain=.05, pan=.15)), ('tap', C['goes'] + .64, dict(gain=.10, pitch=210, pan=.15)),
    *run('tap', C['flexible'] + .46, .10, 2, gain=.06, pitch=240, up=30, pan=.15),
    ('hum', C['text'] - .12, dict(dur=.42, gain=.05, pitch=140)), ('pop', C['text'] - .06, dict(gain=.07, pitch=560)),
    ('slide', C['person'], dict(dur=.85, gain=.05, pan=-.2)), ('tap', C['person'] + .95, dict(gain=.07, pitch=240, pan=-.2)),
    ('pop', C['more'] - .04, dict(gain=.07, pitch=460, pan=.1)), ('chime', C['more'] + .14, dict(gain=.045)),
    *run('pop', C['jobs'] + .16, .16, 10, gain=.03, pitch=440, up=34),
]
FINALE = C['works'] + .1
