"""Is Shedeur Sanders the next Brock Purdy? Varsity patch: every shot is another place on a varsity jacket, or on the jackets of
the two who came before him, and every number is sewn on: chenille, felt, satin stitch, stars for wins.
Format, narration, cues and sound effects live here, the picture is in world.js, and numbers are in data/stats.json."""
from kit import Shot, run
from voice import Voice

TITLE = 'Is Shedeur Sanders the next Brock Purdy?'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']        # the channel's name for its videos, and the music. The film's own look is in look.py
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {                   # numbers on screen that count nothing, with the reason
    '2025': 'the year of his rookie season and draft',
    '2001': "the year of Brady's season as a starter",
}

# One entry per shot, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',   'The most famous player in his draft class went 144th overall.'),
    ('hot',    "Now, 2 starts in, he's completing 81% of his passes."),
    ('slide',  'Shador Sanders was projected as high as a top 5 pick. Then he slid to the 5th round.'),
    ('rookie', 'His rookie year was rough, 7 touchdowns, 10 interceptions.'),
    ('brady',  'So have we seen this before? Kind of. Tom Brady went 199th. He got his shot when the starter got hurt and went 11-3.'),
    ('purdy',  'Brock Purdy went dead last, pick number 262. He took over on week 13, same as Shador, and went 5-0.'),
    ('now',    'Now look at Shador since Deshaun Watson went down. Two starts, two wins, three touchdowns, zero interceptions.'),
    ('streak', "Against Atlanta he completed his first 16 passes. That's Brown's record."),
    ('twist',  "But here's the difference. Brady and Purdy came out of nowhere. Nobody was watching them. Shador was the biggest name in the whole draft. He wasn't overlooked, he was doubted."),
    ('race',   "And 2 games in is a tiny sample. The Browns are 8-5, holding down the last AFC spot by 1 game. 4 games left, and that's when we find out if this is real."),
    ('ask',    'So, is Shador the next purdy, or is it just a hot 2 weeks? Tell me in the comments.'),
], tail=1.34)                   # 1.34, not 1.3: at 68.28 s the house check.py's stand-still scan reads past its own frame list
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
NAMES = ('hook', 'hot', 'slide', 'rookie', 'brady', 'purdy', 'now', 'streak', 'twist', 'race', 'ask')
SHOTS = [Shot(name, S(name)) for name in NAMES]

# Every moment that world.js moves on, hung on a word. There they are k.cue.pick and so on.
CUES = dict(
    pick=W('hook', '144th'),
    starts=W('hot', '2'), completing=W('hot', 'completing'), pct=W('hot', '81%'), passes=W('hot', 'passes.'),
    sanders=W('slide', 'Sanders'), top=W('slide', 'top'), slid=W('slide', 'slid'), round=W('slide', '5th'),
    rough=W('rookie', 'rough,'), td7=W('rookie', '7'), int10=W('rookie', '10'),
    kind=W('brady', 'Kind'), brady=W('brady', 'Brady'), b199=W('brady', '199th.'), shot=W('brady', 'shot'), b113=W('brady', '11-3.'),
    purdy=W('purdy', 'Purdy'), last=W('purdy', 'last,'), p262=W('purdy', '262.'), week=W('purdy', 'week'), same=W('purdy', 'same'), p50=W('purdy', '5-0.'),
    look=W('now', 'look'), down=W('now', 'down.'), two_starts=W('now', 'Two'), two_wins=W('now', 'two'), three=W('now', 'three'), zero=W('now', 'zero'),
    atlanta=W('streak', 'Atlanta'), first16=W('streak', 'first'), n16=W('streak', '16'), record=W('streak', 'record.'),
    nowhere=W('twist', 'nowhere.'), nobody=W('twist', 'Nobody'), biggest=W('twist', 'biggest'), overlooked=W('twist', 'overlooked,'), doubted=W('twist', 'doubted.'),
    tiny=W('race', 'tiny'), browns=W('race', 'Browns'), afc=W('race', 'AFC'), game1=W('race', '1'), left4=W('race', '4'), real=W('race', 'real.'),
    next=W('ask', 'next'), hot2=W('ask', 'hot'), comments=W('ask', 'comments.'),
)
C = CUES
SFX = [
    ('tap', C['pick'], dict(gain=.10, pitch=150)),
    ('whoosh', S('hot') - .2, dict(dur=.6, gain=.05)), ('scribble', C['completing'], dict(dur=1.2, gain=.04)), ('tap', C['pct'], dict(gain=.10, pitch=190)),
    ('whoosh', S('slide') - .2, dict(dur=.6, gain=.05)), ('pop', C['top'], dict(gain=.06, pitch=520)), ('slide', C['slid'], dict(dur=1.0, gain=.06)), ('tap', C['round'], dict(gain=.12, pitch=120)),
    ('whoosh', S('rookie') - .2, dict(dur=.6, gain=.05)), *run('click', C['td7'], .1, 7, gain=.04, pitch=420, up=12), *run('click', C['int10'], .08, 10, gain=.04, pitch=300, up=-8),
    ('whoosh', S('brady') - .2, dict(dur=.8, gain=.06)), ('tap', C['b199'], dict(gain=.10, pitch=170)), *run('pop', C['b113'], .07, 11, gain=.035, pitch=600, up=14),
    ('whoosh', S('purdy') - .2, dict(dur=.8, gain=.06)), ('tap', C['p262'], dict(gain=.12, pitch=130)), ('pop', C['week'], dict(gain=.06, pitch=480)), ('pop', C['same'], dict(gain=.06, pitch=560)), *run('pop', C['p50'], .09, 5, gain=.04, pitch=640, up=20), ('chime', C['p50'] + .5, dict(gain=.04)),
    ('whoosh', S('now') - .2, dict(dur=.8, gain=.06)), ('tap', C['two_starts'], dict(gain=.08, pitch=200)), ('pop', C['two_wins'], dict(gain=.06, pitch=620)), ('tap', C['three'], dict(gain=.08, pitch=230)), ('tap', C['zero'], dict(gain=.08, pitch=140)),
    ('whoosh', S('streak') - .2, dict(dur=.6, gain=.05)), *run('click', C['atlanta'], (C['n16'] - C['atlanta']) / 16, 16, gain=.035, pitch=380, up=10), ('chime', C['record'], dict(gain=.05)),
    ('whoosh', S('twist') - .2, dict(dur=.8, gain=.06)), ('slide', C['nowhere'] - .9, dict(dur=1.0, gain=.05)), ('tap', C['biggest'], dict(gain=.10, pitch=160)), ('tap', C['doubted'], dict(gain=.14, pitch=110)),
    ('whoosh', S('race') - .2, dict(dur=.8, gain=.06)), ('whoosh', C['browns'] - .1, dict(dur=.9, gain=.04)), ('tap', C['game1'], dict(gain=.10, pitch=180)), ('tap', C['left4'], dict(gain=.08, pitch=150)),
    ('whoosh', S('ask') - .2, dict(dur=.9, gain=.06)), ('pop', C['hot2'], dict(gain=.06, pitch=500)),
]
FINALE = C['comments']
