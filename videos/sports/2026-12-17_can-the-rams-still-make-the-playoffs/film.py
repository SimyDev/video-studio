"""Can the Rams still make the playoffs? The flyover: one LA freeway at dusk, and every shot is another place on it. The jam is
the season, the gold cars that get away up the flyover are the playoff odds, and the signs over the road carry the numbers.
Format, narration, cues and sound effects live here, the picture is in world.js, and numbers are in data/stats.json."""
from kit import Shot, run
from voice import Voice

TITLE = 'Can the Rams still make the playoffs?'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']        # the channel's name for its videos, and the music. The film's own look is in look.py
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {}                  # numbers on screen that count nothing, with the reason

# One entry per shot, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',     'The Rams started this season as Super Bowl favorites.'),
    ('odds',     "Now they've only got a 17% chance at reaching the playoffs."),
    ('record',   'I mean, look, LA is 7-6.'),
    ('streak',   'Three weeks ago, they won five games straight. Then they lost two in a row,'),
    ('sf',       'including on Sunday, when San Francisco whooped them hard of them. My mama whooped me after tracking dirt into the house. And since losing that, their room for error is gone.'),
    ('race',     'I mean, look at the race for the wild card spot, right? Seattle holds it at 8-5 and the Rams are just one game behind. And Green Bay is right behind them, like a fat kid chasing cake.'),
    ('tiebreak', 'On the flip side of that, though, the Rams own the tiebreaker with the Green Bay Packers since their 26-13 win during and Thanksgiving break.'),
    ('nacua',    "And here's the thing. They're playing without their best receiver. Puka Nakua had 70-something catches in the first 7 games. Over 700 yards and then this dude goes and hurts his knee. Now he's out for the season."),
    ('sweeney',  'This is worse than that time he tweeted at Sidney Sweeney.'),
    ('seattle',  "But look, here's the thing. After Dallas this Sunday, the Rams play Seattle twice. Christmas night in Seattle, then the final week at home. Two games against the exact team that they're chasing. And you can't script it any better than that."),
    ('sweep',    "And that's the whole season. Win both games and they can jump right past Seattle. If they lose either one, they're going to need a lot of luck on their side."),
    ('close',    'Again, a 17% chance at the playoffs. Are the Rams sweeping Seattle? Or is the season over? Tell me in the comments.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
NAMES = ('hook', 'odds', 'record', 'streak', 'sf', 'race', 'tiebreak', 'nacua', 'sweeney', 'seattle', 'sweep', 'close')
SHOTS = [Shot(name, S(name)) for name in NAMES]

# Every moment that world.js moves on, hung on a word. There they are k.cue.now and so on.
CUES = dict(
    super=W('hook', 'Super'), favorites=W('hook', 'favorites.'),
    now=W('odds', 'Now'), pct=W('odds', '17%'), playoffs=W('odds', 'playoffs.'),
    la=W('record', 'LA'), rec=W('record', '7-6.'),
    won=W('streak', 'won'), five=W('streak', 'five'), straight=W('streak', 'straight.'), lost=W('streak', 'lost'), two=W('streak', 'two'),
    sunday=W('sf', 'Sunday,'), francisco=W('sf', 'Francisco'), whooped=W('sf', 'whooped'), mama=W('sf', 'mama'), losing=W('sf', 'losing'), room=W('sf', 'room'), gone=W('sf', 'gone.'),
    wild=W('race', 'wild'), seattle=W('race', 'Seattle'), r85=W('race', '8-5'), rams=W('race', 'Rams'), behind=W('race', 'behind.'),
    green=W('race', 'Green'), chasing=W('race', 'chasing'), cake=W('race', 'cake.'),
    flip=W('tiebreak', 'flip'), tiebreaker=W('tiebreak', 'tiebreaker'), packers=W('tiebreak', 'Packers'), score=W('tiebreak', '26-13'), thanks=W('tiebreak', 'Thanksgiving'),
    receiver=W('nacua', 'receiver.'), puka=W('nacua', 'Puka'), catches=W('nacua', '70-something'), games7=W('nacua', '7'), yards=W('nacua', '700'),
    hurts=W('nacua', 'hurts'), knee=W('nacua', 'knee.'), out=W('nacua', 'out'),
    worse=W('sweeney', 'worse'), tweeted=W('sweeney', 'tweeted'),
    dallas=W('seattle', 'Dallas'), twice=W('seattle', 'twice.'), christmas=W('seattle', 'Christmas'), final=W('seattle', 'final'), home=W('seattle', 'home.'),
    against=W('seattle', 'Two'), team=W('seattle', 'team'), script=W('seattle', 'script'),
    whole=W('sweep', 'whole'), win=W('sweep', 'Win'), jump=W('sweep', 'jump'), past=W('sweep', 'past'), lose=W('sweep', 'lose'), luck=W('sweep', 'luck'),
    again=W('close', 'Again,'), pct2=W('close', '17%'), sweeping=W('close', 'sweeping'), over=W('close', 'over?'), comments=W('close', 'comments.'),
)
C = CUES
SFX = [
    ('hum', 0, dict(dur=2.9, gain=.03, pitch=70)), ('slide', C['now'] - .1, dict(dur=.9, gain=.05)), ('tap', C['pct'], dict(gain=.10, pitch=170)), ('chime', C['playoffs'], dict(gain=.04)),
    ('whoosh', S('record') - .2, dict(dur=.6, gain=.05)), *run('click', C['la'], .07, 7, gain=.04, pitch=480, up=18), ('tap', C['rec'], dict(gain=.10, pitch=150)),
    ('whoosh', S('streak') - .2, dict(dur=.6, gain=.05)), *run('pop', C['five'], .09, 5, gain=.05, pitch=600, up=20), *run('tap', C['two'], .22, 2, gain=.09, pitch=130, up=-20),
    ('whoosh', S('sf') - .2, dict(dur=.6, gain=.05)), ('tap', C['francisco'], dict(gain=.10, pitch=120)), *run('click', C['losing'], .14, 12, gain=.035, pitch=320, up=6), ('tap', C['gone'], dict(gain=.12, pitch=100)),
    ('whoosh', S('race') - .2, dict(dur=.8, gain=.06)), ('tap', C['seattle'], dict(gain=.09, pitch=200)), ('tap', C['rams'], dict(gain=.09, pitch=170)), ('whoosh', C['green'] - .1, dict(dur=.7, gain=.05)), ('pop', C['cake'], dict(gain=.06, pitch=520)),
    ('whoosh', S('tiebreak') - .2, dict(dur=.6, gain=.05)), ('tap', C['tiebreaker'], dict(gain=.10, pitch=180)), ('tap', C['score'], dict(gain=.10, pitch=150)), ('chime', C['thanks'], dict(gain=.04)),
    ('whoosh', S('nacua') - .2, dict(dur=.6, gain=.05)), *run('click', C['catches'], .06, 10, gain=.035, pitch=420, up=14), ('tap', C['games7'], dict(gain=.09, pitch=180)),
    *run('click', C['yards'], .06, 10, gain=.035, pitch=440, up=14), ('slide', C['hurts'], dict(dur=.8, gain=.07)), ('tap', C['out'], dict(gain=.12, pitch=100)),
    *run('click', C['worse'] - .3, .5, 6, gain=.03, pitch=900),
    ('whoosh', C['twice'] - .7, dict(dur=.9, gain=.06)), ('tap', C['twice'], dict(gain=.10, pitch=170)), ('tap', C['christmas'], dict(gain=.08, pitch=200)), ('tap', C['final'], dict(gain=.08, pitch=200)), ('whoosh', C['against'], dict(dur=.8, gain=.05)),
    ('whoosh', S('sweep') - .2, dict(dur=.6, gain=.05)), ('slide', C['jump'], dict(dur=.9, gain=.06)), ('chime', C['past'] + .3, dict(gain=.04)), ('tap', C['lose'], dict(gain=.10, pitch=110)),
    ('whoosh', S('close') - .2, dict(dur=.9, gain=.06)), ('tap', C['pct2'], dict(gain=.10, pitch=170)), ('pop', C['sweeping'], dict(gain=.06, pitch=520)), ('pop', C['over'], dict(gain=.06, pitch=440)),
]
FINALE = C['comments']
