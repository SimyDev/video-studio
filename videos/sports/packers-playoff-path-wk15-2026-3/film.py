"""How the Packers can still make the playoffs, on the loading dock of an old meat-packing plant: a crate per win, a pallet per loss.
Format, narration, cues and sound effects live here, the picture is in world.js, and numbers are in data/stats.json."""
from kit import Shot, run
from voice import Voice

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']        # the channel's name for its videos, and the music. The film's own look is in look.py
SPONSOR = None
NOT_STATS = {}

# One entry per shot, one per row of the script file, in the words of the recording.
V = Voice([
    ('hook',   "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('record', 'Green Bay is 6-7, 9th in the NFC.'),
    ('spot',   'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. Just one game ahead,'),
    ('rams',   'and then you got the Rams, also 6-7, and back in November, they beat Green Bay 26-13.'),
    ('tie',    'So in a two-way tie, LA comes out on top,'),
    ('step1',  "but here's the path. Step 1, win out. That's four games."),
    ('mia',    "Miami first, they're 1-12,"),
    ('chi',    'then the Bears on the road on Christmas. Chicago is 11-2,'),
    ('hou',    'then Houston 5-8,'),
    ('det',    'and it ends with Detroit at 10-3.'),
    ('home',   'The good news? Three of those four are at Lambeau Field, baby.'),
    ('step2',  "Get help. Now we got step two to getting to the playoffs. First of all, they need help. And here's the twist. The Seattle Seahawks and the Rams play each other twice in the last three weeks."),
    ('lose',   'Somebody has to lose.'),
    ('table',  'If Green Bay runs the table, they finish 11-6,'),
    ('help',   'and every Seattle loss and Rams loss is basically a Packers win.'),
    ('close',  "We've got four games, zero room for error, and Christmas in Chicago might decide all of it. Can they do it? Drop your prediction."),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
NAMES = ('hook', 'record', 'spot', 'rams', 'tie', 'step1', 'mia', 'chi', 'hou', 'det', 'home', 'step2', 'lose', 'table', 'help', 'close')
SHOTS = [Shot(name, S(name)) for name in NAMES]

# Every moment that world.js moves on, hung on a word. There they are k.cue.dead and so on.
CUES = dict(
    out=W('hook', 'out'), dead=W('hook', 'dead'), notyet=W('hook', 'not', 2),
    gb=W('record', 'Green'), gbrec=W('record', '6-7'), ninth=W('record', '9th'),
    last=W('spot', 'last'), seattle=W('spot', 'Seattle'), champs=W('spot', 'defending'), sea85=W('spot', '8-5'), ahead=W('spot', 'Just'),
    rams=W('rams', 'Rams'), ramrec=W('rams', '6-7'), november=W('rams', 'November'), beat=W('rams', 'beat'), score=W('rams', '26-13'),
    twoway=W('tie', 'two-way'), la=W('tie', 'LA'), top=W('tie', 'top'),
    path=W('step1', 'path'), step1=W('step1', 'Step'), winout=W('step1', 'win'), four=W('step1', 'four'),
    miami=W('mia', 'Miami'), mia=W('mia', '1-12'),
    bears=W('chi', 'Bears'), road=W('chi', 'road'), christmas=W('chi', 'Christmas'), chicago=W('chi', 'Chicago'), chi=W('chi', '11-2'),
    houston=W('hou', 'Houston'), hou=W('hou', '5-8'),
    detroit=W('det', 'Detroit'), det=W('det', '10-3'),
    good=W('home', 'good'), three=W('home', 'Three'), lambeau=W('home', 'Lambeau'), baby=W('home', 'baby'),
    gethelp=W('step2', 'Get'), step2=W('step2', 'step'), needhelp=W('step2', 'need'), twist=W('step2', 'twist'),
    seahawks=W('step2', 'Seattle'), ramstoo=W('step2', 'Rams'), twice=W('step2', 'twice'), weeks=W('step2', 'last'),
    somebody=W('lose', 'Somebody'), lose=W('lose', 'lose'),
    runs=W('table', 'runs'), finish=W('table', 'finish'), max=W('table', '11-6'),
    sealoss=W('help', 'Seattle'), ramloss=W('help', 'Rams'), gbwin=W('help', 'Packers'),
    games=W('close', 'four'), zero=W('close', 'zero'), xmas=W('close', 'Christmas'), decide=W('close', 'decide'), can=W('close', 'Can'), drop=W('close', 'Drop'),
)
C = CUES
SFX = [
    ('whoosh', .05, dict(dur=1.0, gain=.05)), ('tap', C['dead'], dict(gain=.10, pitch=130)),
    *run('step', C['gbrec'] - .5, .07, 7, gain=.06, pitch=150), ('tap', C['ninth'], dict(gain=.08, pitch=180)),
    ('slide', C['last'] - .1, dict(dur=.7, gain=.05)), *run('step', C['seattle'], .1, 8, gain=.06, pitch=140), ('tap', C['ahead'], dict(gain=.10, pitch=200)),
    ('whoosh', S('rams') - .1, dict(dur=.9, gain=.05)), *run('step', C['rams'], .1, 7, gain=.06, pitch=135), ('scribble', C['beat'], dict(dur=.8, gain=.06)),
    ('whoosh', S('tie') - .1, dict(dur=.9, gain=.05)), ('tap', C['la'], dict(gain=.10, pitch=160)),
    ('whoosh', C['path'] - .2, dict(dur=.9, gain=.05)), *run('pop', C['four'], .12, 4, gain=.05, pitch=480),
    ('whoosh', S('mia') - .2, dict(dur=1.0, gain=.05)), ('step', C['mia'], dict(gain=.07)),
    *run('step', C['chicago'], .08, 11, gain=.06, pitch=140), ('chime', C['christmas'], dict(gain=.04)),
    *run('step', C['houston'] + .1, .1, 5, gain=.06, pitch=140), *run('step', C['detroit'] + .1, .08, 10, gain=.06, pitch=140),
    ('chime', C['lambeau'], dict(gain=.05)),
    ('whoosh', S('step2') - .2, dict(dur=1.0, gain=.05)), ('tap', C['twist'], dict(gain=.08, pitch=170)), *run('tap', C['twice'], .3, 2, gain=.08, pitch=150),
    ('slide', C['somebody'], dict(dur=.6, gain=.05)), ('tap', C['lose'], dict(gain=.10, pitch=110)),
    ('whoosh', S('table') - .2, dict(dur=.9, gain=.05)), *run('pop', C['runs'], .3, 4, gain=.05, pitch=520, up=2), ('chime', C['max'], dict(gain=.05)),
    ('step', C['sealoss'] + .25, dict(gain=.07)), ('step', C['ramloss'] + .25, dict(gain=.07)), ('pop', C['gbwin'], dict(gain=.06, pitch=560)),
    ('whoosh', S('close') - .2, dict(dur=1.0, gain=.05)), ('chime', C['xmas'], dict(gain=.04)), ('tap', C['drop'], dict(gain=.08, pitch=160)),
]
FINALE = C['drop']
