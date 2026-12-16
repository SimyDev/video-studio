"""Packers playoff path, fifth cut. The confirmed recording sets the clock."""
import numpy as np
from kit import COLORS, Shot
from voice import Voice, RATE, decode

# Set this film's team palette before the house components bind their colours.
COLORS.update(background='#031916', panel='#0B342B', line='#175243',
              quiet='#387666', muted='#B2CFC5', accent='#FFCB37', second='#83D5FF')
from cabinet import Board

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {}


class FullRecording(Voice):
    """Cut only the picture. Play the approved WAV once across all cue boundaries."""
    def track(self):
        x = decode(self.folder / 'take.wav')
        return np.pad(x, (0, int(self.duration * RATE) - len(x)))


V = FullRecording([
    ('alive', "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('green', 'Green Bay is 6-7, 9th in the NFC.'),
    ('seeds', 'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. Just one game ahead,'),
    ('rams', 'and then you got the Rams, also 6-7,'),
    ('final', 'and back in November, they beat Green Bay 26-13.'),
    ('tie', 'So in a two-way tie, LA comes out on top,'),
    ('win', "but here's the path. Step 1, win out. That's four games."),
    ('schedule', "Miami first, they're 1-12, then the Bears on the road on Christmas. Chicago is 11-2, then Houston 5-8, and it ends with Detroit at 10-3."),
    ('home', 'The good news? Three of those four are at Lambeau Field, baby.'),
    ('help', 'Get help. Now we got step two to getting to the playoffs. First of all, they need help.'),
    ('twist', "And here's the twist. The Seattle Seahawks and the Rams play each other twice in the last three weeks."),
    ('duel', 'Somebody has to lose.'),
    ('line', 'If Green Bay runs the table, they finish 11-6,'),
    ('wins', 'and every Seattle loss and Rams loss is basically a Packers win.'),
    ('left', "We've got four games, zero room for error,"),
    ('road', 'and Christmas in Chicago might decide all of it.'),
    ('call', 'Can they do it? Drop your prediction.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
SHOTS = [Shot(n, S(n), (Board(W),)) for n, words in V.script]
SFX = [
    ('tap', W('alive','out'), dict(gain=.075,pitch=145)),
    ('chime', W('alive','not'), dict(gain=.042,pitch=660)),
    ('pop', W('green','6-7'), dict(gain=.052,pitch=330)),
    ('click', W('seeds','spot'), dict(gain=.07,pitch=450)),
    ('chime', W('seeds','champs'), dict(gain=.035,pitch=550)),
    ('tap', W('rams','Rams'), dict(gain=.065,pitch=230)),
    ('tap', W('final','26-13'), dict(gain=.09,pitch=135)),
    ('click', W('tie','LA'), dict(gain=.065,pitch=520)),
    ('slide', W('win','path'), dict(gain=.05,dur=.35)),
    *[('pop', W('win', k), dict(gain=.038,pitch=p)) for k,p in zip(('Step','win',"That's",'four'),(245,308,367,490))],
    *[('click', W('schedule', k), dict(gain=.067,pitch=p)) for k,p in zip(('Miami','Bears','Houston','Detroit'),(392,494,587,784))],
    ('chime', W('home','Lambeau'), dict(gain=.044,pitch=588)),
    ('tap', W('help','two'), dict(gain=.08,pitch=270)),
    ('whoosh', W('twist','twist'), dict(gain=.06,dur=.46)),
    ('pop', W('twist','twice'), dict(gain=.055,pitch=440)),
    ('tap', S('duel'), dict(gain=.07,pitch=170)),
    ('chime', W('line','11-6'), dict(gain=.045,pitch=660)),
    *[('click', W('wins',k), dict(gain=.055,pitch=p)) for k,p in zip(('Seattle','Rams','Packers'),(392,493,587))],
    ('tap', W('left','zero'), dict(gain=.07,pitch=130)),
    ('slide', W('road','Christmas'), dict(gain=.043,dur=.42)),
    ('pop', W('call','Drop'), dict(gain=.057,pitch=390)),
]
FINALE = W('call','prediction')
