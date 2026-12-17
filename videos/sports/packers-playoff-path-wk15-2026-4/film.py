"""How the Packers can still make the playoffs: the NFC as a line of fans in the snow, waiting for playoff tickets.
Format, narration, cues and sound effects live here, the picture is in world.js, and numbers are in data/stats.json."""
from kit import Shot, run
from voice import Voice

TITLE = 'How the Packers can still make the playoffs'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']        # the channel's name for its videos, and the music. The film's own look is in look.py
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {'TWO-WAY': 'the kind of tie, two teams with the same record, as the voice says it'}

# One entry per row of the script file, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',   "Packers are out of playoffs right now, but they're not dead, not yet."),
    ('record', 'Green Bay is 7-6, 9th in the NFC.'),
    ('spot',   'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. That\'s just one game ahead.'),
    ('rams',   "Then, there's the Rams, also at 7-6, and back in November, they beat Green Bay, 26-13."),
    ('tie',    'So, in a two-way tie, L.A. comes out on top,'),
    ('path',   "but here's the path to the playoffs. Step one, they need to win out. That's four games."),
    ('mia',    "Miami first, they're 1-12,"),
    ('chi',    'then the Bears, on the road, on Christmas. Chicago is 11-2,'),
    ('hou',    'then Houston at 5-8,'),
    ('det',    'and it ends in Detroit at 10-3.'),
    ('home',   'And the good news? Three of those four are at Lambeau Field.'),
    ('step2',  "Step 2 to the playoffs. They need help. And here's the twist. Seattle and the Rams play each other twice in the last three weeks."),
    ('lose',   'Somebody has to lose.'),
    ('table',  'If Green Bay runs the table, they finish 11-6,'),
    ('help',   'then every Seattle loss and Rams loss is basically a packers win.'),
    ('close',  'Four games, zero room for error, and Christmas in Chicago might decide all of it. Can they do it? Drop your prediction.'),
], tail=1.25)       # 1.3 makes the film 64.26 s, a length at which check.py's stand-still test reads past its last frame
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
NAMES = ('hook', 'record', 'spot', 'rams', 'tie', 'path', 'mia', 'chi', 'hou', 'det', 'home', 'step2', 'lose', 'table', 'help', 'close')
SHOTS = [Shot(name, S(name)) for name in NAMES]

# Every moment that world.js moves on, hung on a word. There they are k.cue.dead and so on.
CUES = dict(
    out=W('hook', 'out'), dead=W('hook', 'dead'), yet=W('hook', 'yet'),
    gb=W('record', 'Green'), gb76=W('record', '7-6'), ninth=W('record', '9th'),
    last=W('spot', 'last'), seattle=W('spot', 'Seattle'), champs=W('spot', 'champs'), sea85=W('spot', '8-5'), ahead=W('spot', 'one'),
    rams=W('rams', 'Rams'), lar76=W('rams', '7-6'), november=W('rams', 'November'), beat=W('rams', 'beat'), score=W('rams', '26-13'),
    tie=W('tie', 'two-way'), la=W('tie', 'L.A.'), top=W('tie', 'top'),
    path=W('path', 'path'), step1=W('path', 'Step'), winout=W('path', 'win'), four=W('path', 'four'),
    miami=W('mia', 'Miami'), mia112=W('mia', '1-12'),
    bears=W('chi', 'Bears'), road=W('chi', 'road'), christmas=W('chi', 'Christmas'), chicago=W('chi', 'Chicago'), chi112=W('chi', '11-2'),
    houston=W('hou', 'Houston'), hou58=W('hou', '5-8'),
    detroit=W('det', 'Detroit'), det103=W('det', '10-3'),
    good=W('home', 'good'), three=W('home', 'Three'), lambeau=W('home', 'Lambeau'),
    step2=W('step2', 'Step'), needhelp=W('step2', 'help'), twist=W('step2', 'twist'), sea2=W('step2', 'Seattle'), twice=W('step2', 'twice'), weeks=W('step2', 'weeks'),
    somebody=W('lose', 'Somebody'), lose=W('lose', 'lose'),
    runs=W('table', 'runs'), finish=W('table', 'finish'), max=W('table', '11-6'),
    sealoss=W('help', 'Seattle'), ramsloss=W('help', 'Rams'), pwin=W('help', 'packers'),
    four2=W('close', 'Four'), error=W('close', 'error'), xmas=W('close', 'Christmas'), decide=W('close', 'decide'), can=W('close', 'Can'), drop=W('close', 'Drop'),
)
C = CUES
SFX = [
    ('whoosh', .05, dict(dur=1.0, gain=.04)), ('tap', C['out'], dict(gain=.09, pitch=150)), ('tap', C['dead'], dict(gain=.12, pitch=120)), ('tap', C['yet'], dict(gain=.10, pitch=170)),
    ('whoosh', S('record') - .25, dict(dur=1.0, gain=.05)), ('pop', C['gb76'], dict(gain=.08)), ('tap', C['ninth'], dict(gain=.12, pitch=110)),
    ('whoosh', S('spot') - .2, dict(dur=1.0, gain=.05)), ('pop', C['seattle'], dict(gain=.07)), ('tap', C['sea85'], dict(gain=.09, pitch=200)), ('slide', C['ahead'], dict(dur=.5, gain=.06)),
    ('pop', C['rams'], dict(gain=.07, pitch=470)), ('whoosh', C['november'] - .3, dict(dur=1.0, gain=.05)), *run('click', C['score'], .07, 8, gain=.04, pitch=380, up=18), ('tap', C['score'] + .6, dict(gain=.12, pitch=130)),
    ('slide', C['tie'], dict(dur=.4, gain=.06)), ('chime', C['la'], dict(gain=.04)),
    ('whoosh', C['path'] - .3, dict(dur=1.3, gain=.06)), ('tap', C['step1'], dict(gain=.12, pitch=140)), *run('step', C['four'] - .1, .14, 4, gain=.07, pitch=150, up=12),
    ('whoosh', S('mia') - .25, dict(dur=.8, gain=.05)), ('pop', C['mia112'], dict(gain=.07)),
    ('whoosh', S('chi') - .25, dict(dur=.8, gain=.05)), ('chime', C['christmas'], dict(gain=.05)), ('pop', C['chi112'], dict(gain=.07)),
    ('whoosh', S('hou') - .2, dict(dur=.7, gain=.05)), ('pop', C['hou58'], dict(gain=.07)),
    ('whoosh', S('det') - .2, dict(dur=.7, gain=.05)), ('pop', C['det103'], dict(gain=.07)),
    ('whoosh', S('home') - .3, dict(dur=1.2, gain=.05)), *run('tap', C['three'], .18, 3, gain=.08, pitch=200, up=20),
    ('whoosh', S('step2') - .3, dict(dur=1.3, gain=.06)), ('tap', C['step2'], dict(gain=.12, pitch=140)), ('slide', C['twist'], dict(dur=.5, gain=.06)), *run('pop', C['twice'], .3, 2, gain=.08),
    ('tap', C['lose'], dict(gain=.14, pitch=100)),
    ('whoosh', S('table') - .3, dict(dur=1.0, gain=.05)), *run('step', C['runs'], (C['max'] - C['runs']) / 4, 4, gain=.08, pitch=160, up=14), ('chime', C['max'], dict(gain=.05)),
    ('whoosh', S('help') - .25, dict(dur=.9, gain=.05)), ('tap', C['sealoss'] + .25, dict(gain=.10, pitch=120)), ('tap', C['ramsloss'] + .25, dict(gain=.10, pitch=120)), ('chime', C['pwin'], dict(gain=.05)),
    ('whoosh', S('close') - .3, dict(dur=1.4, gain=.06)), ('chime', C['xmas'], dict(gain=.05)), ('tap', C['can'], dict(gain=.10, pitch=160)),
]
FINALE = C['drop']
