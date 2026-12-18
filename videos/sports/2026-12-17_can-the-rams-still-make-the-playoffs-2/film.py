"""Can the Rams still make the playoffs? Pinned deep: one afternoon in SoFi Stadium, and a camera that moves through it. The field is
the season and the gold PLAYOFFS end zone is the playoffs. The Rams line up on their own 17 of 100 yards, the odds, and every other
number is somewhere in the same stadium: on the long screen, in the stands, on the ribbon boards and painted on the turf.
Format, narration, cues and sound effects live here, the picture is in world.js, and numbers are in data/stats.json."""
from kit import Shot, run
from voice import Voice

TITLE = 'Can the Rams still make the playoffs?'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']        # the channel's name for its videos, and the music. The film's own look is in look.py
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {}                  # numbers on screen that count nothing, with the reason: {'49ers': 'a team name'}

# One entry per row of the script file's scene list, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',     'The rams started this season as Super Bowl favorites,'),
    ('odds',     "now they've only got a 17 % chance at reaching the playoffs."),
    ('record',   'I mean look, LA is 7-6,'),
    ('streak',   '3 weeks ago they won 5 games straight, then they lost 2 in a row'),
    ('sf',       'including on Sunday when San Francisco whooped them hard of them, my mama whooped me after tracking dirt into the house. And since losing that, their room for error is gone.'),
    ('race',     'I mean look at the race for the wildcard spot, right? Seattle holds it at 8-5, and the rams are just one game behind, and Green Bay is right Right behind them, like a fat kid chasing cake.'),
    ('tiebreak', 'On the flip side of that, though, the Rams own the tiebreaker with the Green Bay Packers since their 26-13 win during Thanksgiving break.'),
    ('nacua',    "And here's the thing, they're playing without their best receiver. Puka Nakua had 70-something catches in the first seven games, over 700 yards and then this dude goes and hurts his knee. Now he's out for the season."),
    ('sweeney',  'This is worse than that time he tweeted at Sidney Sweeney.'),
    ('seattle',  "But look, here's the thing, after Dallas to Sunday, the Rams play Seattle twice. Christmas Night in Seattle, then the final week at home. Two games against the exact team that they're chasing, and you can't script it any better than that."),
    ('sweep',    "And that's the whole season. Win both games, and they can jump right past Seattle. If they lose either one, they're going to need a lot of luck on their side."),
    ('close',    'Again, a 17 % chance at the playoffs. Are the rams sweeping Seattle, or is the season over? Tell me in the comments.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
NAMES = ('hook', 'odds', 'record', 'streak', 'sf', 'race', 'tiebreak', 'nacua', 'sweeney', 'seattle', 'sweep', 'close')
SHOTS = [Shot(name, S(name)) for name in NAMES]

# Every moment that world.js moves on, hung on a word. There they are k.cue.super and so on.
CUES = dict(
    super=W('hook', 'Super'), favorites=W('hook', 'favorites,'),
    now=W('odds', 'now'), only=W('odds', 'only'), odds=W('odds', '17'), chance=W('odds', 'chance'), playoffs=W('odds', 'playoffs.'),
    look=W('record', 'look,'), la=W('record', 'LA'), record=W('record', '7-6,'),
    weeks=W('streak', 'weeks'), won=W('streak', 'won'), five=W('streak', '5'), straight=W('streak', 'straight,'), lost=W('streak', 'lost'), two=W('streak', '2'), row=W('streak', 'row'),
    sunday=W('sf', 'Sunday'), francisco=W('sf', 'San'), whooped=W('sf', 'whooped'), mama=W('sf', 'mama'), house=W('sf', 'house.'),
    losing=W('sf', 'losing'), room=W('sf', 'room'), gone=W('sf', 'gone.'),
    race=W('race', 'race'), wildcard=W('race', 'wildcard'), seattle=W('race', 'Seattle'), eightfive=W('race', '8-5,'), rams=W('race', 'rams'),
    one=W('race', 'one'), green=W('race', 'Green'), behind=W('race', 'behind', 2), fat=W('race', 'fat'), cake=W('race', 'cake.'),
    flip=W('tiebreak', 'flip'), own=W('tiebreak', 'own'), tiebreaker=W('tiebreak', 'tiebreaker'), packers=W('tiebreak', 'Packers'),
    score=W('tiebreak', '26-13'), win=W('tiebreak', 'win'), thanksgiving=W('tiebreak', 'Thanksgiving'),
    without=W('nacua', 'without'), receiver=W('nacua', 'receiver.'), puka=W('nacua', 'Puka'), catches=W('nacua', '70-something'), seven=W('nacua', 'seven'),
    yards=W('nacua', '700'), hurts=W('nacua', 'hurts'), knee=W('nacua', 'knee.'), out=W('nacua', 'out'), season=W('nacua', 'season.'),
    worse=W('sweeney', 'worse'), tweeted=W('sweeney', 'tweeted'), sweeney=W('sweeney', 'Sweeney.'),
    dallas=W('seattle', 'Dallas'), play=W('seattle', 'play'), twice=W('seattle', 'twice.'), christmas=W('seattle', 'Christmas'),
    final=W('seattle', 'final'), home=W('seattle', 'home.'), twogames=W('seattle', 'Two'), chasing=W('seattle', 'chasing,'), script=W('seattle', 'script'),
    whole=W('sweep', 'whole'), both=W('sweep', 'Win'), jump=W('sweep', 'jump'), past=W('sweep', 'past'), lose=W('sweep', 'lose'), luck=W('sweep', 'luck'),
    again=W('close', 'Again,'), again17=W('close', '17'), sweeping=W('close', 'sweeping'), over=W('close', 'over?'), comments=W('close', 'comments.'),
)
C = CUES
SFX = [
    ('whoosh', .05, dict(dur=1.4, gain=.04)), ('chime', C['super'], dict(gain=.05)),
    ('slide', C['now'] - .05, dict(dur=1.0, gain=.09)), ('tap', C['odds'], dict(gain=.14, pitch=120)),
    ('whoosh', S('record') - .3, dict(dur=.9, gain=.05)), *run('click', C['la'], .05, 7, gain=.05, pitch=520, up=18), ('tap', C['record'], dict(gain=.12, pitch=150)),
    ('whoosh', S('streak') - .35, dict(dur=1.0, gain=.05)), *run('click', C['won'], .11, 5, gain=.06, pitch=600, up=30),
    ('pop', C['lost'], dict(gain=.09, pitch=300)), ('pop', C['two'], dict(gain=.09, pitch=240)),
    ('whoosh', S('sf') - .3, dict(dur=1.0, gain=.05)), ('tap', C['whooped'], dict(gain=.16, pitch=100)), ('slide', C['room'] - .2, dict(dur=1.2, gain=.07)),
    ('whoosh', S('race') - .35, dict(dur=1.0, gain=.05)), ('tap', C['eightfive'], dict(gain=.10, pitch=200)), ('tap', C['one'], dict(gain=.10, pitch=170)),
    ('step', C['green'], dict(gain=.08)), ('step', C['fat'], dict(gain=.10)), ('pop', C['cake'], dict(gain=.08, pitch=420)),
    ('whoosh', C['flip'] - .4, dict(dur=1.1, gain=.06)), ('tap', C['tiebreaker'], dict(gain=.14, pitch=130)), ('tap', C['score'], dict(gain=.12, pitch=170)),
    ('whoosh', S('nacua') - .3, dict(dur=1.0, gain=.05)), ('tap', C['catches'], dict(gain=.10, pitch=210)), *run('click', C['catches'] + .1, .06, 10, gain=.03, pitch=500, up=12),
    ('tap', C['yards'], dict(gain=.10, pitch=190)), ('pop', C['hurts'], dict(gain=.10, pitch=200)), ('tap', C['out'], dict(gain=.12, pitch=90)),
    ('hum', S('sweeney'), dict(dur=2.8, gain=.025, pitch=73)),
    ('whoosh', S('seattle') - .3, dict(dur=1.0, gain=.05)), ('tap', C['dallas'], dict(gain=.09, pitch=180)), ('tap', C['christmas'], dict(gain=.10, pitch=200)),
    ('tap', C['final'], dict(gain=.10, pitch=200)), ('chime', C['twogames'], dict(gain=.05)),
    ('whoosh', S('sweep') - .3, dict(dur=1.0, gain=.05)), ('slide', C['jump'] - .2, dict(dur=.8, gain=.09)), ('chime', C['past'], dict(gain=.06)),
    ('tap', C['lose'], dict(gain=.12, pitch=110)), ('pop', C['luck'], dict(gain=.08, pitch=420)),
    ('whoosh', S('close') - .35, dict(dur=1.6, gain=.05)), ('tap', C['again17'], dict(gain=.14, pitch=120)), ('tap', C['sweeping'], dict(gain=.08, pitch=200)),
]
FINALE = C['comments']
