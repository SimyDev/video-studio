"""How the Packers Can Still Make the Playoffs. All cues use the approved take."""
import numpy as np
from kit import Shot, COLORS
from voice import Voice, RATE, decode

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4/3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {}
COLORS.update(background='#120E24', panel='#2A2144', line='#483B68', quiet='#74658F',
              muted='#C4BBDB', accent='#CDFF45', second='#B397FF')

class ContinuousVoice(Voice):
    """Use the house alignment and subtitles, but play the whole edited WAV once."""
    def track(self):
        x = decode(self.folder / 'take.wav')
        return np.pad(x, (0, int(self.duration * RATE) - len(x)))

V = VOICE = ContinuousVoice([
    ('gap', "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('green', 'Green Bay is 6-7, 9th in the NFC.'),
    ('race', 'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. Just one game ahead, and then you got the Rams, also 6-7,'),
    ('final', 'and back in November, they beat Green Bay 26-13.'),
    ('tie', 'So in a two-way tie, LA comes out on top,'),
    ('run', "but here's the path. Step 1, win out. That's four games."),
    ('miami', "Miami first, they're 1-12,"),
    ('bears', 'then the Bears on the road on Christmas. Chicago is 11-2,'),
    ('houston', 'then Houston 5-8,'),
    ('detroit', 'and it ends with Detroit at 10-3.'),
    ('home', 'The good news? Three of those four are at Lambeau Field, baby.'),
    ('help', 'Get help. Now we got step two to getting to the playoffs. First of all, they need help.'),
    ('twist', "And here's the twist. The Seattle Seahawks and the Rams play each other twice in the last three weeks."),
    ('duel', 'Somebody has to lose.'),
    ('climb', 'If Green Bay runs the table, they finish 11-6,'),
    ('chase', 'and every Seattle loss and Rams loss is basically a Packers win.'),
    ('left', "We've got four games, zero room for error,"),
    ('winter', 'and Christmas in Chicago might decide all of it.'),
    ('call', 'Can they do it? Drop your prediction.'),
])
DURATION = V.duration
S, W = V.start, V.said
from levels import Level, comparison

# Keep the four schedule reveals on one field. The camera never resets mid-run.
SHOTS = [Shot(n, S(n), (Level(n, W, S),) + ((comparison(S, W),) if n == 'tie' else ()))
         for n, _ in V.script if n not in ('bears','houston','detroit')]
MUSIC = .38
FINALE = W('call', 'Drop')
SFX = [
    ('step', W('gap','out'), dict(pitch=145)),
    ('pop', W('gap','but'), dict(pitch=330, gain=.065)),
    ('step', W('gap','yet'), dict(pitch=202)),
    ('click', W('green','6-7'), dict(pitch=400)),
    ('click', W('green','9th'), dict(pitch=520)),
    ('slide', W('race','last'), dict(gain=.048)),
    ('chime', W('race','champs'), dict(pitch=587,gain=.032)),
    ('click', W('race','one'), dict(pitch=420)),
    ('click', W('race','Rams'), dict(pitch=360)),
    ('tap', W('final','26-13'), dict(pitch=152)),
    ('slide', S('tie'), dict(gain=.058)),
    ('tap', W('tie','LA'), dict(pitch=230)),
    ('whoosh', W('run','path'), dict(dur=.52)),
    ('pop', W('run','win'), dict(pitch=330,gain=.055)),
    *[('click', W(n,k), dict(pitch=p, gain=.085)) for n,k,p in
      [('miami','Miami',330),('bears','Bears',392),('houston','Houston',494),('detroit','Detroit',587)]],
    ('chime', W('bears','Christmas'), dict(pitch=784, gain=.03)),
    ('tap', W('home','Three'), dict(pitch=190)),
    ('chime', W('home','Lambeau'), dict(pitch=494,gain=.04)),
    ('pop', S('help'), dict(pitch=330,gain=.055)),
    ('step', W('help','need'), dict(pitch=250)),
    ('pop', W('twist','twist'), dict(pitch=430,gain=.05)),
    ('click', W('twist','twice'), dict(pitch=570)),
    ('tap', W('duel','lose'), dict(pitch=120)),
    ('slide', W('climb','runs'), dict(dur=.82,gain=.048)),
    ('chime', W('climb','11-6'), dict(pitch=494,gain=.036)),
    *[('click', W('chase',w), dict(pitch=p)) for w,p in [('Seattle',392),('Rams',330),('Packers',587)]],
    ('step', W('left','zero'), dict(pitch=110)),
    ('chime', W('winter','Christmas'), dict(pitch=784,gain=.04)),
    ('pop', W('call','Drop'), dict(pitch=330,gain=.065)),
    ('chime', W('call','prediction'), dict(pitch=587,gain=.04)),
]
