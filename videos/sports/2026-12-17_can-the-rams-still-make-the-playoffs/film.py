"""Can the Rams still make the playoffs? v2, Curtain call. One old downtown LA movie palace, and a camera that walks through it:
the stage whose blue velvet curtains have nearly closed (the gap of gold light is the playoff odds), the marquee on the street,
the turf stage from the fly loft, the aisle with its velvet rope, the box office, the star's dressing room, the lobby's posters,
and the balcony at the end. Format, narration, cues and sound effects live here, the picture is in world.js."""
from kit import Shot, run
from voice import Voice

TITLE = 'Can the Rams still make the playoffs?'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']        # the channel's name for its videos, and the music. The film's own look is in look.py
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {'DOUBLE FEATURE': 'a movie palace bill of two films, the two Seattle games; the count itself is the stat beside it'}

# One entry per row of the script file's scene list, in the words of the recording. voice/take.wav sets every time below.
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

# Every moment that world.js moves on, hung on a word. There they are k.cue.super and so on.
CUES = dict(
    super=W('hook', 'Super'), favorites=W('hook', 'favorites.'),
    now=W('odds', 'Now'), only=W('odds', 'only'), odds=W('odds', '17%'), reaching=W('odds', 'reaching'),
    look=W('record', 'look,'), la=W('record', 'LA'), record=W('record', '7-6.'),
    won=W('streak', 'won'), five=W('streak', 'five'), straight=W('streak', 'straight.'), lost=W('streak', 'lost'), two=W('streak', 'two'),
    sunday=W('sf', 'Sunday,'), francisco=W('sf', 'San'), whooped=W('sf', 'whooped'), mama=W('sf', 'mama'), house=W('sf', 'house.'),
    losing=W('sf', 'losing'), room=W('sf', 'room'), gone=W('sf', 'gone.'),
    race=W('race', 'race'), wild=W('race', 'wild'), seattle=W('race', 'Seattle'), holds=W('race', 'holds'), eightfive=W('race', '8-5'),
    rams=W('race', 'Rams'), back=W('race', 'one'), green=W('race', 'Green'), behind=W('race', 'behind', 2), fat=W('race', 'fat'), cake=W('race', 'cake.'),
    flip=W('tiebreak', 'flip'), own=W('tiebreak', 'own'), tiebreaker=W('tiebreak', 'tiebreaker'), packers=W('tiebreak', 'Packers'),
    score=W('tiebreak', '26-13'), win=W('tiebreak', 'win'), thanksgiving=W('tiebreak', 'Thanksgiving'),
    receiver=W('nacua', 'receiver.'), puka=W('nacua', 'Puka'), catches=W('nacua', '70-something'), games=W('nacua', '7'),
    yards=W('nacua', '700'), hurts=W('nacua', 'hurts'), knee=W('nacua', 'knee.'), out=W('nacua', 'out'), season=W('nacua', 'season.'),
    worse=W('sweeney', 'worse'), tweeted=W('sweeney', 'tweeted'),
    after=W('seattle', 'After'), dallas=W('seattle', 'Dallas'), twice=W('seattle', 'twice.'), christmas=W('seattle', 'Christmas'),
    final=W('seattle', 'final'), home=W('seattle', 'home.'), twogames=W('seattle', 'Two'), chasing=W('seattle', 'chasing.'), script=W('seattle', 'script'),
    whole=W('sweep', 'whole'), both=W('sweep', 'Win'), jump=W('sweep', 'jump'), past=W('sweep', 'past'), lose=W('sweep', 'lose'), luck=W('sweep', 'luck'),
    again=W('close', 'Again,'), again17=W('close', '17%'), sweeping=W('close', 'sweeping'), over=W('close', 'over?'), comments=W('close', 'comments.'),
)
C = CUES
SFX = [
    ('whoosh', .05, dict(dur=1.4, gain=.05)), ('chime', C['super'], dict(gain=.05)),
    ('slide', C['now'] - .05, dict(dur=.9, gain=.09)), ('tap', C['odds'], dict(gain=.14, pitch=120)),
    ('whoosh', S('record') - .15, dict(dur=.8, gain=.05)), *run('click', C['la'], .06, 7, gain=.05, pitch=520, up=18), ('tap', C['record'], dict(gain=.12, pitch=150)),
    *run('click', C['five'], .12, 5, gain=.06, pitch=600, up=30), ('pop', C['lost'], dict(gain=.09, pitch=300)), ('pop', C['two'], dict(gain=.09, pitch=240)),
    ('whoosh', S('sf') - .15, dict(dur=.9, gain=.05)), ('tap', C['whooped'], dict(gain=.16, pitch=100)), ('hum', C['room'] - .3, dict(dur=1.5, gain=.03, pitch=82)),
    ('whoosh', S('race') - .15, dict(dur=1.0, gain=.05)), ('tap', C['eightfive'], dict(gain=.10, pitch=200)), ('tap', C['back'], dict(gain=.10, pitch=170)),
    ('step', C['green'], dict(gain=.08)), ('step', C['fat'], dict(gain=.10)), ('pop', C['cake'], dict(gain=.08, pitch=420)),
    ('whoosh', S('tiebreak') - .15, dict(dur=.9, gain=.05)), ('tap', C['tiebreaker'], dict(gain=.14, pitch=130)),
    *run('click', C['score'], .035, 26, gain=.035, pitch=380, up=6),
    ('whoosh', S('nacua') - .15, dict(dur=.9, gain=.05)), ('tap', C['catches'], dict(gain=.10, pitch=210)), ('tap', C['yards'], dict(gain=.10, pitch=190)),
    *run('pop', C['hurts'], .09, 7, gain=.05, pitch=360, up=-20), ('slide', C['out'] - .15, dict(dur=.5, gain=.07)),
    ('hum', S('sweeney'), dict(dur=3.0, gain=.025, pitch=73)),
    ('whoosh', S('seattle') - .15, dict(dur=1.0, gain=.05)), ('tap', C['dallas'], dict(gain=.09, pitch=180)), ('slide', C['twice'] - .3, dict(dur=.8, gain=.07)),
    ('chime', C['christmas'], dict(gain=.05)), ('tap', C['final'], dict(gain=.10, pitch=200)), ('tap', C['twogames'], dict(gain=.12, pitch=150)),
    *run('click', C['script'], .05, 12, gain=.04, pitch=600, up=10),
    ('slide', C['both'] - .1, dict(dur=.9, gain=.09)), ('chime', C['past'], dict(gain=.06)), ('slide', C['lose'] - .1, dict(dur=.6, gain=.09)), ('tap', C['luck'], dict(gain=.10, pitch=110)),
    ('whoosh', S('close') - .15, dict(dur=1.6, gain=.05)), ('tap', C['again17'], dict(gain=.14, pitch=120)), ('tap', C['sweeping'], dict(gain=.08, pitch=200)),
]
FINALE = C['comments']
