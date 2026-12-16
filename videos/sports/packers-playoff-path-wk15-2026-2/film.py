"""A pass hanging in the air. All the cuts and changes of emphasis follow the take."""
from kit import Shot, COLORS
from voice import Voice, RATE, decode
from stats import stat
import numpy as np

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {}
# One ink for the graphics and the active caption word, local to this film.
COLORS['accent'] = '#FF427E'
from reception import Poster, ComparisonBars, PINK, PAPER

class FullTake(Voice):
    """Keep the original timeline across visual edits, including both ends of the WAV."""
    def track(self):
        audio = decode(self.folder / 'take.wav')
        return np.pad(audio, (0, int(RATE * self.duration) - len(audio)))

V = FullTake([
    ('reach', "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('team', 'Green Bay is 6-7, 9th in the NFC.'),
    ('seeds', 'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. Just one game ahead,'),
    ('rams', 'and then you got the Rams, also 6-7,'),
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
    ('match', 'Somebody has to lose.'),
    ('sweep', 'If Green Bay runs the table, they finish 11-6,'),
    ('race', 'and every Seattle loss and Rams loss is basically a Packers win.'),
    ('left', "We've got four games, zero room for error,"),
    ('holiday', 'and Christmas in Chicago might decide all of it.'),
    ('predict', 'Can they do it? Drop your prediction.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
OPPONENTS = [('miami','Miami'), ('chicago','Bears'), ('houston','Houston'), ('detroit','Detroit')]
SHOTS = []
for name, words in V.script:
    # Continuous table through the four cues, with no camera reset at row boundaries.
    if name in ('chicago','houston','detroit'):
        continue
    parts = [Poster(V)]
    if name == 'tie':
        parts.append(ComparisonBars('Rams', 'Packers',
                      [(label, stat('lar_'+key), stat('gb_'+key))
                       for label, key in [('Wins','wins'),('Losses','losses')]],
                      colors=(PAPER, PINK), times=[W(name,'So'), W(name,'two-way')],
                      box=(94,490,926,1010)))
    SHOTS.append(Shot(name, S(name), tuple(parts)))

MUSIC = .43
SFX = [
    ('whoosh', W('reach','Packers'), dict(dur=.51, gain=.066, pan=.2)),
    ('tap', W('reach','out'), dict(pitch=128, gain=.09)),
    ('slide', W('reach','but'), dict(dur=.54, gain=.05)),
    ('step', W('team','Green'), dict(gain=.075)),
    ('tap', W('team','6-7'), dict(pitch=207, gain=.063)),
    ('tap', W('team','9th'), dict(pitch=278, gain=.056)),
    ('scribble', W('seeds','last'), dict(dur=.4, gain=.04)),
    ('click', W('seeds','Seattle'), dict(pitch=350,gain=.05)),
    ('tap', W('seeds','one'), dict(pitch=170, gain=.06)),
    ('step', W('rams','Rams'), dict(gain=.07)),
    ('slide', W('final','November'), dict(dur=.5, gain=.06)),
    ('tap', W('final','26-13'), dict(pitch=122,gain=.12)),
    ('click', W('tie','LA'), dict(pitch=330, gain=.064)),
    ('whoosh', W('path','path'), dict(dur=.63,gain=.075)),
    ('step', W('path','Step'), dict(gain=.095)),
    ('tap', W('path','win'), dict(pitch=150,gain=.09)),
    *[('tap', W(n,w),dict(pitch=195+i*40,gain=.078)) for i,(n,w) in enumerate(OPPONENTS)],
    ('chime', W('chicago','Christmas'),dict(gain=.028,pitch=784)),
    ('whoosh', W('home','good'),dict(dur=.5,gain=.05)),
    ('pop', W('home','Three'),dict(pitch=230,gain=.07)),
    ('tap', W('home','Lambeau'),dict(pitch=200,gain=.075)),
    ('step', W('help','Get'),dict(gain=.09)),
    ('click', W('help','two'),dict(pitch=306,gain=.055)),
    ('slide', W('twist','twist'),dict(dur=.37,gain=.062)),
    ('tap', W('twist','Seattle'),dict(pitch=180,gain=.07,pan=-.4)),
    ('tap', W('twist','Rams'),dict(pitch=237,gain=.07,pan=.4)),
    ('click', W('twist','twice'),dict(pitch=375,gain=.06)),
    ('step', W('match','Somebody'),dict(gain=.075)),
    ('scribble', W('sweep','runs'),dict(dur=1.2,gain=.038)),
    ('chime', W('sweep','11-6'),dict(gain=.033,pitch=523)),
    *[('click', W('race',k),dict(gain=.055,pitch=p)) for k,p in [('Seattle',250),('Rams',300),('Packers',375)]],
    ('tap', W('left','four'),dict(pitch=131,gain=.095)),
    ('chime', W('holiday','Christmas'),dict(gain=.034,pitch=784)),
    ('whoosh', W('predict','Can'),dict(dur=.63,gain=.074)),
    ('tap', W('predict','Drop'),dict(pitch=154,gain=.075)),
]
FINALE = W('predict','prediction')
