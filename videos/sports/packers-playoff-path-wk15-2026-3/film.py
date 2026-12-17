"""How the Packers can still make the playoffs, as an owner's stock certificate on a desk. One shot per row of the script file.
The words are the owner's recording, the picture is in world.js, and numbers are in data/stats.json."""
from kit import Shot, run
from voice import Voice

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']        # the channel's name for its videos, and the music. The film's own look is in look.py
SPONSOR = None
NOT_STATS = {}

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
    ('step2',  'Get help. Now we got step two to getting to the playoffs. First of all, they need help. And here\'s the twist. The Seattle Seahawks and the Rams play each other twice in the last three weeks.'),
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
    out=W('hook', 'out'), dead=W('hook', 'dead,'), notyet=W('hook', 'yet.'),
    green=W('record', 'Green'), rec=W('record', '6-7,'), ninth=W('record', '9th'),
    spot=W('spot', 'spot'), seattle=W('spot', 'Seattle,'), champs=W('spot', 'defending'), sea85=W('spot', '8-5.'), ahead=W('spot', 'ahead,'),
    rams=W('rams', 'Rams,'), also=W('rams', '6-7,'), november=W('rams', 'November,'), beat=W('rams', 'beat'), score=W('rams', '26-13.'),
    tie=W('tie', 'two-way'), la=W('tie', 'LA'), top=W('tie', 'top,'),
    path=W('step1', 'path.'), step1=W('step1', 'Step'), winout=W('step1', 'win'), four=W('step1', 'four'),
    miami=W('mia', 'Miami'), mia112=W('mia', '1-12,'),
    bears=W('chi', 'Bears'), xmas=W('chi', 'Christmas.'), chicago=W('chi', 'Chicago'), chi112=W('chi', '11-2,'),
    houston=W('hou', 'Houston'), hou58=W('hou', '5-8,'),
    detroit=W('det', 'Detroit'), det103=W('det', '10-3.'),
    good=W('home', 'good'), three=W('home', 'Three'), lambeau=W('home', 'Lambeau'), baby=W('home', 'baby.'),
    gethelp=W('step2', 'Get'), steptwo=W('step2', 'step'), needhelp=W('step2', 'need'), twist=W('step2', 'twist.'),
    seahawks=W('step2', 'Seahawks'), ramsb=W('step2', 'Rams'), twice=W('step2', 'twice'), weeks=W('step2', 'weeks.'),
    somebody=W('lose', 'Somebody'), lose=W('lose', 'lose.'),
    runs=W('table', 'runs'), finish=W('table', 'finish'), max=W('table', '11-6,'),
    sealoss=W('help', 'Seattle'), ramloss=W('help', 'Rams'), gbwin=W('help', 'Packers'),
    fourgames=W('close', 'four'), room=W('close', 'room'), christmas=W('close', 'Christmas'), decide=W('close', 'decide'), can=W('close', 'Can'), drop=W('close', 'Drop'),
)
C = CUES
SFX = [
    ('whoosh', .05, dict(dur=1.0, gain=.04)), ('tap', C['dead'], dict(gain=.14, pitch=120)),
    *run('tap', C['green'] + .1, .07, 7, gain=.05, pitch=300, up=12),
    ('whoosh', S('spot') - .2, dict(dur=1.0, gain=.05)), ('tap', C['seattle'], dict(gain=.08, pitch=260)), ('scribble', C['ahead'], dict(dur=.6, gain=.05)),
    ('slide', C['rams'] - .1, dict(dur=.5, gain=.06)), ('whoosh', C['november'] - .3, dict(dur=1.0, gain=.05)), ('tap', C['score'], dict(gain=.14, pitch=110)),
    ('whoosh', S('tie') - .2, dict(dur=.8, gain=.04)), ('pop', C['la'], dict(gain=.08)),
    ('whoosh', C['path'] - .1, dict(dur=1.1, gain=.05)), ('tap', C['winout'], dict(gain=.1, pitch=180)),
    ('slide', C['miami'] - .2, dict(dur=.5, gain=.05)), ('tap', C['mia112'], dict(gain=.1, pitch=140)),
    ('slide', C['bears'] - .2, dict(dur=.5, gain=.05)), ('chime', C['xmas'], dict(gain=.05)), ('tap', C['chi112'], dict(gain=.1, pitch=150)),
    ('slide', C['houston'] - .2, dict(dur=.5, gain=.05)), ('tap', C['hou58'], dict(gain=.1, pitch=160)),
    ('slide', C['detroit'] - .2, dict(dur=.5, gain=.05)), ('tap', C['det103'], dict(gain=.1, pitch=170)),
    ('whoosh', S('home') - .2, dict(dur=.9, gain=.05)), *run('tap', C['lambeau'] - .25, .18, 3, gain=.09, pitch=200, up=20),
    ('whoosh', S('step2') - .2, dict(dur=1.0, gain=.05)), ('slide', C['seahawks'] - .1, dict(dur=.5, gain=.06)), ('slide', C['twice'] - .1, dict(dur=.5, gain=.06)),
    ('whoosh', C['somebody'] - .1, dict(dur=.6, gain=.05)), ('tap', C['lose'], dict(gain=.16, pitch=100)),
    ('whoosh', S('table') - .2, dict(dur=.8, gain=.05)), *run('tap', C['runs'] + .1, (C['max'] - C['runs'] - .1) / 4, 4, gain=.07, pitch=260, up=30), ('chime', C['max'], dict(gain=.05)),
    ('tap', C['sealoss'] + .1, dict(gain=.12, pitch=120)), ('tap', C['ramloss'] + .1, dict(gain=.12, pitch=120)), ('pop', C['gbwin'], dict(gain=.08)),
    ('whoosh', S('close') - .2, dict(dur=1.2, gain=.05)), ('chime', C['christmas'], dict(gain=.04)), ('scribble', C['drop'], dict(dur=1.0, gain=.05)),
]
FINALE = C['drop']
