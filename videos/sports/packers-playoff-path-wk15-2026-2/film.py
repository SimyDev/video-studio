"""Green Bay's wild-card chase. The take is continuous across all picture edits."""
import numpy as np
from kit import Shot
from voice import Voice, RATE, decode
from stats import stat
from charts import ComparisonBars, Scoreboard
from draw import ACCENT, SECOND
from playbook import Board, Schedule

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {}


class ContinuousTake(Voice):
    def track(self):
        take = decode(self.folder / 'take.wav')
        return np.pad(take, (0, int(self.duration * RATE) - len(take)))


V = ContinuousTake([
    ('hook', "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('packers', 'Green Bay is 6-7, 9th in the NFC.'),
    ('race', 'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. Just one game ahead, and then you got the Rams, also 6-7,'),
    ('final', 'and back in November, they beat Green Bay 26-13.'),
    ('edge', 'So in a two-way tie, LA comes out on top,'),
    ('path', "but here's the path. Step 1, win out. That's four games."),
    ('schedule', "Miami first, they're 1-12, then the Bears on the road on Christmas. Chicago is 11-2, then Houston 5-8, and it ends with Detroit at 10-3."),
    ('home', 'The good news? Three of those four are at Lambeau Field, baby.'),
    ('help', 'Get help. Now we got step two to getting to the playoffs. First of all, they need help.'),
    ('rematch', "And here's the twist. The Seattle Seahawks and the Rams play each other twice in the last three weeks."),
    ('duel', 'Somebody has to lose.'),
    ('finish', 'If Green Bay runs the table, they finish 11-6,'),
    ('wins', 'and every Seattle loss and Rams loss is basically a Packers win.'),
    ('left', "We've got four games, zero room for error,"),
    ('road', 'and Christmas in Chicago might decide all of it.'),
    ('call', 'Can they do it? Drop your prediction.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said

def scene(name, *words, parts=()):
    cues = [W(name, *(word if isinstance(word, tuple) else (word,))) for word in words]
    return Shot(name, S(name), (*parts, Board(name, cues)))

# The house normalizer strips hyphens, so both records match "112".
opponents = [
    (code, name, W('schedule', word), W('schedule', record, nth))
    for code, name, word, record, nth in [
        ('mia', 'Miami', 'Miami', '1-12', 1),
        ('chi', 'Chicago', 'Bears', '11-2', 2),
        ('hou', 'Houston', 'Houston', '5-8', 1),
        ('det', 'Detroit', 'Detroit', '10-3', 1),
    ]
]
SHOTS = [
    scene('hook', 'out', 'dead', 'yet'),
    scene('packers', '6-7', '9th'),
    scene('race', 'last', 'Seattle', 'defending', '8-5', 'one', 'Rams', '6-7'),
    scene('final', 'November', 'beat', '26-13', parts=(
        Scoreboard('LA Rams', 'Green Bay', (stat('lar_score_vs_gb'), stat('gb_score_vs_lar')),
                   colors=(SECOND, ACCENT), box=(90, 494, 936, 1250), score_at=W('final', 'beat')),)),
    scene('edge', 'LA', 'top', parts=(
        ComparisonBars('Green Bay', 'LA Rams',
                       [(title, stat('gb_' + key), stat('lar_' + key)) for title, key in [('Wins', 'wins'), ('Losses', 'losses')]],
                       times=[W('edge', 'So') - .25, W('edge', 'two-way')], box=(90, 495, 936, 1040)),)),
    scene('path', 'path', 'Step', 'win', 'four'),
    Shot('schedule', S('schedule'), (Schedule(opponents, W('schedule', 'road'), W('schedule', 'Christmas'), W('schedule', 'Chicago')),)),
    scene('home', 'Three', 'four', 'Lambeau'),
    scene('help', 'help', 'two', 'playoffs', ('help', 2)),
    scene('rematch', 'twist', 'Seattle', 'Rams', 'twice', 'three'),
    scene('duel', 'has', 'lose'),
    scene('finish', 'runs', 'finish', '11-6'),
    scene('wins', 'Seattle', 'Rams', 'Packers'),
    scene('left', 'four', 'zero'),
    scene('road', 'Christmas', 'Chicago', 'decide'),
    scene('call', 'it', 'Drop', 'prediction'),
]

SFX = [
    ('tap', W('hook', 'Packers'), dict(pitch=170, gain=.085)),
    ('slide', W('hook', 'dead'), dict(gain=.045)),
    ('tap', W('packers', '6-7'), dict(pitch=240, gain=.07)),
    ('whoosh', S('race'), dict(dur=.48, gain=.05)),
    *[('click', W('race', word), dict(pitch=360, gain=.055)) for word in ('Seattle', 'one', 'Rams')],
    ('tap', W('final', 'beat'), dict(pitch=160, gain=.095)),
    ('click', W('edge', 'LA'), dict(pitch=380, gain=.06)),
    ('slide', S('path'), dict(gain=.055)),
    ('tap', W('path', 'win'), dict(pitch=190, gain=.09)),
    *[('tap', at, dict(pitch=230 + i * 40, gain=.075)) for i, (_, _, at, _) in enumerate(opponents)],
    ('chime', W('schedule', 'Christmas'), dict(gain=.03)),
    ('whoosh', W('home', 'Three'), dict(dur=.55, gain=.045)),
    ('tap', W('help', 'help'), dict(pitch=190, gain=.09)),
    ('slide', W('rematch', 'twist'), dict(gain=.05)),
    ('tap', W('rematch', 'twice'), dict(pitch=310, gain=.08)),
    ('tap', S('duel'), dict(pitch=150, gain=.07)),
    ('whoosh', W('finish', 'runs'), dict(dur=1.1, gain=.045)),
    ('chime', W('finish', '11-6'), dict(gain=.04)),
    *[('click', W('wins', word), dict(pitch=340, gain=.05)) for word in ('Seattle', 'Rams', 'Packers')],
    ('tap', W('left', 'four'), dict(pitch=210, gain=.08)),
    ('slide', S('road'), dict(gain=.04)),
    ('whoosh', S('call'), dict(dur=.48, gain=.055)),
    ('tap', W('call', 'Drop'), dict(pitch=260, gain=.07)),
]
FINALE = W('call', 'prediction')
