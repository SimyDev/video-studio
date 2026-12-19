"""Is Shedeur Sanders the next Brock Purdy? v1, "Prime time in oils": one small hero in an orange helmet gets zapped from film to film.
Words, shots, cues and sounds live here. The picture is in world.js (the paint and the camera) and in a file for every place."""
from kit import Shot, run
from voice import Voice

TITLE = 'Is Shedeur Sanders the next Brock Purdy?'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {}

V = Voice([
    ('hook',    'The most famous player in his draft class went 144th overall.'),
    ('now',     "Now, two starts in, he's completing 81 % of his passes."),
    ('slide',   'Shedeur-sanders was projected as high as a top 5 pick. Then he slid to the 5th round.'),
    ('rough',   'His rookie year was rough, 7 touchdowns, 10 interceptions.'),
    ('before',  'So have we seen this before? Kind of.'),
    ('brady',   'Tom Brady went 199th.'),
    ('fleet',   'He got his shot when the starter got hurt and went 11-3.'),
    ('purdy',   'Brock Purdy went dead last, picked number 262.'),
    ('five',    'He took over on week 13, same as Shedeur, and went 5-0.'),
    ('ring',    'Now look at Shedeur since Deshaun Watson went down.'),
    ('wins',    'Two starts, two wins, three touchdowns, zero interceptions.'),
    ('peach',   "Against Atlanta he completed his first 16 passes. That's a Brown's record."),
    ('nowhere', "But here's the difference. Brady and Purdy came out of nowhere. Nobody was watching them."),
    ('biggest', 'Shedeur was the biggest name in the whole draft.'),
    ('doubted', "He wasn't overlooked, he was doubted."),
    ('tiny',    'And two games in is a tiny sample.'),
    ('cliff',   'The Browns are 8 and 5, holding down the last AFC spot by one game. Four games left,'),
    ('real',    "and that's when we find out if this is real."),
    ('ask',     'So, is Shedeur the next purdy, or is it just a hot two weeks?'),
    ('tell',    'Tell me in the comments.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
# Five shots start a word late, so what came before can be read: 5TH ROUND, 11-3, 5-0, DOUBTED and REAL? are the last words of their lines.
LATE = {'rough': W('rough', 'rookie'), 'purdy': W('purdy', 'Purdy'), 'ring': W('ring', 'look'), 'tiny': W('tiny', 'two'), 'ask': W('ask', 'is')}
AT = {name: LATE.get(name, S(name)) for name, _ in V.script}
SHOTS = [Shot(name, AT[name]) for name, _ in V.script]

# Where the camera is in every shot. Every line is another film, and no place comes back.
PLACES = {
    'hook': 'red carpet under searchlights',
    'now': 'musical in the rain, a street of umbrellas from above',
    'slide': 'disaster film, a skyscraper that tips over',
    'rough': 'haunted mansion on a hill',
    'before': 'painted tomb by torchlight',
    'brady': 'silent film, redcoats marching in the snow',
    'fleet': 'sea film, tall ships in a harbour at sunrise',
    'purdy': 'prison island in the fog',
    'five': 'steep city street with cable cars',
    'ring': 'boxing ring under one lamp',
    'wins': 'sunlit bamboo forest',
    'peach': 'red dirt road with peach stands',
    'nowhere': 'the moon',
    'biggest': 'savanna with jeeps around one lion',
    'doubted': 'Roman arena',
    'tiny': "mad scientist's laboratory",
    'cliff': 'broken bridge over a snowy gap',
    'real': 'western town at high noon',
    'ask': 'volcano',
    'tell': 'snowy street with a TV in every house',
}

CUES = dict(
    famous=W('hook', 'famous'), went=W('hook', 'went'), pick=W('hook', '144th'),
    starts=W('now', 'starts'), completing=W('now', 'completing'), pct=W('now', '81'), passes=W('now', 'of'),
    projected=W('slide', 'projected'), top5=W('slide', 'top'), slid=W('slide', 'slid'), fifth=W('slide', '5th'), round=W('slide', 'round.'),
    rookie=W('rough', 'rookie'), rough=W('rough', 'rough,'), td=W('rough', '7'), int=W('rough', '10'),
    seen=W('before', 'seen'), before=W('before', 'before?'), kind=W('before', 'Kind'),
    brady=W('brady', 'Brady'), b199=W('brady', '199th.'),
    shot=W('fleet', 'shot'), hurt=W('fleet', 'hurt'), b113=W('fleet', '11-3.'), b3=W('fleet', '11-3.') + .3,      # "11-3" is one word in the transcript
    purdy=W('purdy', 'Purdy'), dead=W('purdy', 'dead'), p262=W('purdy', '262.'),
    took=W('five', 'took'), week=W('five', 'week'), same=W('five', 'same'), p50=W('five', '5-0.'),
    look=W('ring', 'look'), shedeur=W('ring', 'Shedeur'), since=W('ring', 'since'), down=W('ring', 'went'),
    start2=W('wins', 'starts,'), win2=W('wins', 'wins,'), td3=W('wins', 'three'), int0=W('wins', 'zero'),
    atlanta=W('peach', 'Atlanta'), completed=W('peach', 'completed'), p16=W('peach', '16'), record=W('peach', "That's"),
    diff=W('nowhere', "here's"), nbrady=W('nowhere', 'Brady'), npurdy=W('nowhere', 'Purdy'), nowhere=W('nowhere', 'came'), nobody=W('nowhere', 'Nobody'),
    biggest=W('biggest', 'biggest'), draft=W('biggest', 'whole'),
    over=W('doubted', "wasn't"), doubted=W('doubted', 'was'),
    games2=W('tiny', 'two'), tiny=W('tiny', 'tiny'),
    browns=W('cliff', 'Browns'), rec=W('cliff', '8'), last=W('cliff', 'last'), by1=W('cliff', 'one'), left=W('cliff', 'Four'),
    when=W('real', 'when'), find=W('real', 'find'), if_=W('real', 'if'),
    isit=W('ask', 'is'), next=W('ask', 'the'), orit=W('ask', 'or'), hot=W('ask', 'hot'),
    tell=W('tell', 'Tell'), comments=W('tell', 'comments.'),
)
C = CUES
zap = lambda shot, gain=.06, dur=.8: [('whoosh', AT[shot] - dur / 2, dict(dur=dur, gain=gain)), ('click', AT[shot], dict(gain=.035, pitch=640))]      # the camera, and a remote control
SFX = [
    *run('click', .12, .17, 12, gain=.045, pitch=900), *run('click', C['went'], .06, 10, gain=.05, pitch=980), ('tap', C['pick'], dict(gain=.15, pitch=110)), ('chime', C['pick'] + .04, dict(gain=.04)),
    *zap('now'), *run('pop', C['completing'] - .5, .075, 12, gain=.03, pitch=330, up=24), ('tap', C['pct'], dict(gain=.14, pitch=120)),
    *zap('slide'), ('tap', C['top5'], dict(gain=.12, pitch=150)), ('hum', C['slid'] - .25, dict(dur=1.9, gain=.05, pitch=52)), ('slide', C['slid'], dict(dur=.8, gain=.11)), ('tap', C['fifth'], dict(gain=.2, pitch=70)), *run('step', C['fifth'] + .05, .09, 6, gain=.06),
    *zap('rough'), ('tap', C['rough'], dict(gain=.2, pitch=62)), ('hum', C['rough'], dict(dur=1.4, gain=.04, pitch=48)), *run('pop', C['td'], .05, 7, gain=.04, pitch=420, up=30), *run('whoosh', C['int'] - .1, .09, 5, dur=.4, gain=.035),
    *zap('before'), ('whoosh', C['seen'] - .1, dict(dur=.7, gain=.05)), ('tap', C['kind'], dict(gain=.08, pitch=170)),
    *zap('brady'), *run('step', AT['brady'] + .1, .25, 8, gain=.1), ('tap', C['b199'], dict(gain=.15, pitch=110)),
    *zap('fleet'), ('tap', C['shot'], dict(gain=.24, pitch=58)), ('whoosh', C['shot'], dict(dur=.7, gain=.07)), *run('pop', C['b113'] - .3, .05, 11, gain=.03, pitch=360, up=20), ('tap', C['b113'], dict(gain=.13, pitch=120)), ('slide', C['b3'], dict(dur=.6, gain=.07)),
    *zap('purdy'), ('hum', AT['purdy'], dict(dur=3.2, gain=.016, pitch=74)), *run('slide', C['purdy'] + .2, .62, 5, dur=.4, gain=.04), ('tap', C['p262'], dict(gain=.16, pitch=100)),
    *zap('five'), ('tap', C['week'], dict(gain=.09, pitch=190)), *run('chime', C['p50'] - .12, .075, 5, gain=.025, pitch=880), ('tap', C['p50'], dict(gain=.13, pitch=120)),
    *zap('ring'), ('click', C['look'] + .08, dict(gain=.12, pitch=200)), ('tap', C['since'], dict(gain=.12, pitch=120)),
    *zap('wins'), ('tap', C['start2'], dict(gain=.10, pitch=150)), ('tap', C['win2'], dict(gain=.17, pitch=105)), *run('whoosh', C['td3'] - .08, .12, 3, dur=.3, gain=.07), ('tap', C['int0'], dict(gain=.09, pitch=170)),
    *zap('peach'), *run('pop', C['completed'] - .25, .062, 16, gain=.035, pitch=300, up=18), ('tap', C['p16'], dict(gain=.15, pitch=110)), ('tap', C['record'], dict(gain=.12, pitch=150)), ('chime', C['record'] + .04, dict(gain=.045)),
    *zap('nowhere'), ('hum', AT['nowhere'], dict(dur=4.0, gain=.02, pitch=60)), ('tap', C['nbrady'], dict(gain=.08, pitch=190)), ('tap', C['npurdy'], dict(gain=.08, pitch=210)), ('tap', C['nobody'], dict(gain=.11, pitch=120)),
    *zap('biggest'), *run('click', C['biggest'] - .3, .07, 22, gain=.035, pitch=940), ('tap', C['biggest'], dict(gain=.17, pitch=90)),
    *zap('doubted'), ('tap', C['over'], dict(gain=.08, pitch=180)), ('tap', C['doubted'], dict(gain=.2, pitch=70)), ('whoosh', C['doubted'] - .2, dict(dur=.8, gain=.07)),
    *zap('tiny'), *run('pop', AT['tiny'] + .1, .13, 9, gain=.03, pitch=520, up=14), ('tap', C['tiny'], dict(gain=.1, pitch=240)),
    *zap('cliff'), ('hum', AT['cliff'], dict(dur=4.6, gain=.022, pitch=66)), ('tap', C['rec'], dict(gain=.16, pitch=100)), ('tap', C['last'], dict(gain=.1, pitch=160)), ('tap', C['by1'], dict(gain=.1, pitch=170)), *run('step', C['left'], .1, 4, gain=.09),
    *zap('real'), *run('step', C['when'], .34, 4, gain=.09), ('tap', C['if_'], dict(gain=.18, pitch=80)),
    *zap('ask'), ('hum', AT['ask'], dict(dur=3.4, gain=.04, pitch=50)), ('tap', C['next'], dict(gain=.14, pitch=110)), ('tap', C['hot'], dict(gain=.24, pitch=55)), ('whoosh', C['hot'] - .05, dict(dur=1.1, gain=.1)),
    ('whoosh', AT['tell'] - .5, dict(dur=1.1, gain=.06)), ('click', AT['tell'], dict(gain=.08, pitch=420)), ('tap', C['tell'], dict(gain=.1, pitch=150)), ('chime', C['comments'], dict(gain=.05)),
]
FINALE = C['comments']
