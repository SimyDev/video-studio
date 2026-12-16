"""Packers playoff chase. The review cut switches designs at the two steps."""
import os
import numpy as np
from kit import Shot
from voice import Voice, RATE, decode
from editions import Board

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {}
EDITION = os.environ.get('PACKERS_EDITION', 'sampler')
MUSIC = .37


class WholeRecording(Voice):
    """Use word alignment for pictures only. Keep the take continuous across cuts."""
    def track(self):
        samples = decode(self._file('take'))
        return np.pad(samples, (0, int(self.duration * RATE) - len(samples)))


V = WholeRecording([
    ('hook', "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('club', 'Green Bay is 6-7, 9th in the NFC.'),
    ('cutoff', 'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. Just one game ahead, and then you got the Rams, also 6-7,'),
    ('final', 'and back in November, they beat Green Bay 26-13.'),
    ('tie', 'So in a two-way tie, LA comes out on top,'),
    ('path', "but here's the path. Step 1, win out. That's four games."),
    ('miami', "Miami first, they're 1-12,"),
    ('chicago', 'then the Bears on the road on Christmas. Chicago is 11-2,'),
    ('houston', 'then Houston 5-8,'),
    ('detroit', 'and it ends with Detroit at 10-3.'),
    ('home', 'The good news? Three of those four are at Lambeau Field, baby.'),
    ('help', 'Get help. Now we got step two to getting to the playoffs. First of all, they need help.'),
    ('twist', "And here's the twist. The Seattle Seahawks and the Rams play each other twice in the last three weeks."),
    ('duel', 'Somebody has to lose.'),
    ('projection', 'If Green Bay runs the table, they finish 11-6,'),
    ('chase', 'and every Seattle loss and Rams loss is basically a Packers win.'),
    ('pressure', "We've got four games, zero room for error,"),
    ('christmas', 'and Christmas in Chicago might decide all of it.'),
    ('pick', 'Can they do it? Drop your prediction.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said


def edition(name):
    if EDITION != 'sampler':
        return EDITION
    if S(name) < S('path'):
        return 'lights'
    if S(name) < S('help'):
        return 'tickets'
    return 'orbit'


SHOTS = [Shot(n, S(n), (Board(edition(n), V),)) for n, _ in V.script]
SFX = [
    ('whoosh', W('hook','Packers'), dict(dur=.55, gain=.042)),
    ('tap', W('hook','yet'), dict(gain=.08,pitch=160)),
    ('pop', W('club','9th'), dict(gain=.044,pitch=340)),
    ('slide', W('cutoff','spot'), dict(gain=.04)),
    ('click', W('cutoff','one'), dict(gain=.055,pitch=460)),
    ('tap', W('cutoff','Rams'), dict(gain=.068,pitch=220)),
    ('tap', W('final','26-13'), dict(gain=.095,pitch=130)),
    ('click', W('tie','LA'), dict(gain=.06,pitch=350)),
    ('whoosh', W('path','path'), dict(dur=.6,gain=.05)),
    ('step', W('path','win'), dict(gain=.096)),
    *[('tap', W(n,w),dict(gain=.085,pitch=p)) for n,w,p in (
        ('miami','Miami',200),('chicago','Bears',250),('houston','Houston',300),('detroit','Detroit',350))],
    ('chime', W('chicago','Christmas'),dict(gain=.03,pitch=660)),
    ('slide', W('home','Three'),dict(gain=.05)),
    ('chime', W('home','Lambeau'),dict(gain=.034,pitch=440)),
    ('hum', S('help'),dict(gain=.032,dur=W('help','two')-S('help'))),
    ('tap', W('help','two'),dict(gain=.075,pitch=150)),
    ('whoosh', W('twist','twist'),dict(gain=.046,dur=.6)),
    ('click', W('twist','Seattle'),dict(gain=.06,pitch=370,pan=-.28)),
    ('click', W('twist','Rams'),dict(gain=.06,pitch=490,pan=.28)),
    ('pop', W('twist','twice'),dict(gain=.046,pitch=290)),
    ('slide', W('projection','runs'),dict(gain=.041,dur=.82)),
    ('chime', W('projection','11-6'),dict(gain=.034,pitch=440)),
    *[('tap', W('chase',w),dict(gain=.06,pitch=p)) for w,p in [('Seattle',250),('Rams',300),('Packers',390)]],
    ('tap', W('pressure','zero'),dict(gain=.09,pitch=110)),
    ('chime', W('christmas','Christmas'),dict(gain=.03,pitch=660)),
    ('pop', W('pick','Drop'),dict(gain=.054,pitch=320)),
]
FINALE = W('pick','prediction')
