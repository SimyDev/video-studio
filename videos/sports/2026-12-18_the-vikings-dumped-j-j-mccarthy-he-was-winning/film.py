"""The Vikings dumped J.J. McCarthy. He was winning. v1, "The barefoot case": one night and one morning on a trail of bare footprints.
Words, shots, cues and sounds live here. The picture is in world.js (the camera and its moves) and in the files with the places."""
from kit import Shot, run
from voice import Voice

TITLE = 'The Vikings dumped J.J. McCarthy. He was winning.'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {'ALL-IN-ONE': 'says what passer rating is, and counts nothing'}

V = Voice([
    ('hook',     'The Minnesota Vikings gave up on jj-mccarthy for a fifth round pick.'),
    ('blt',      'I mean, damn, they practically traded him away for a BLT sandwich'),
    ('now',      "But here's the crazy part. Now, he's kind of winning."),
    ('pick',     'He was the number 10 pick in 2024'),
    ('third',    'And in his third season, jj-mccarthy was a third stringer'),
    ('espn',     'ESPN even covered the Vikings talking about how surprised the Vikings were about how immature jj-mccarthy was'),
    ('story',    "And now we've got a frostbite story Back in his rookie year while rehabbing from his torn meniscus,"),
    ('barefoot', 'jj-mccarthy walked outside barefoot so he can toughen himself up apparently to get used to playing in the minnesota climate'),
    ('indoor',   'my guy us bank stadium is an indoor stadium'),
    ('late',     'jj gave himself frostbite and he was late to a quarterback meeting the next morning'),
    ('told',     "and i'm not making this up he told the athletic himself"),
    ('record',   "but look at the record as a viking starter he went six and four that's a winning record"),
    ('picks',    'the real problem was the picks 11 touchdowns 12 interceptions'),
    ('winston',  "he's playing like jamis winston if jamis winston was less cool."),
    ('york',     "But now in New York, he's 4-3 as a starter."),
    ('tally',    '7 touchdowns, 6 picks, and his quarterback rating'),
    ('rating',   'went from 73-82.'),
    ('hump',     "Now he's not an elite quarterback by any means, but he's getting the New York Giants over the hump."),
    ('top',      'Because right now the Giants are sitting at the top of the NFC East.'),
    ('jury',     'So was it really immaturity, or did Minnesota give up on him too early?'),
    ('garden',   'Or are the Giants just a better ecosystem for him?'),
    ('ask',      'Tell me in the comments.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
SHOTS = [Shot(name, S(name)) for name, _ in V.script]

# Where the camera is in every shot. Only the diner comes back, at the very end: the case closes where it began, by daylight.
PLACES = {
    'hook': 'all-night diner in the snow',
    'blt': 'pawnshop with a brass scale',
    'now': 'empty theatre stage in one spotlight',
    'pick': 'basement archive with drawers to the ceiling',
    'third': 'police line-up room',
    'espn': 'newspaper presses',
    'story': 'x-ray room in a hospital',
    'barefoot': 'snowy driveway under a porch lamp',
    'indoor': 'warm stadium under a glass roof',
    'late': 'meeting room behind the blinds',
    'told': 'phone booth on a wet street',
    'record': 'bowling alley',
    'picks': 'smoky card room with a green table',
    'winston': 'neon alley',
    'york': 'night train on a steel river bridge',
    'tally': 'washing lines between tenements',
    'rating': 'wet Manhattan rooftops with water towers',
    'hump': 'stone bridge in a misty park',
    'top': 'courthouse steps in the first sun',
    'jury': 'courtroom',
    'garden': 'palm house',
    'ask': 'all-night diner in the snow',
}

CUES = dict(
    vikings=W('hook', 'Vikings'), gave=W('hook', 'gave'), fifth=W('hook', 'fifth'),
    traded=W('blt', 'practically'), away=W('blt', 'for'), blt=W('blt', 'BLT'),
    crazy=W('now', 'crazy'), now=W('now', 'Now,'), kind=W('now', "he's"), winning=W('now', 'winning.'),
    was=W('pick', 'was'), ten=W('pick', '10'), y24=W('pick', 'pick'),                # the year is up a word early, because the shot ends on it
    season=W('third', 'season,'), him=W('third', 'jj-mccarthy'), third=W('third', 'was'),
    covered=W('espn', 'covered'), how=W('espn', 'how'), surprised=W('espn', 'surprised'), immature=W('espn', 'immature'),
    frost=W('story', 'frostbite'), back=W('story', 'Back'), rookie=W('story', 'rookie'), torn=W('story', 'rehabbing') + .3,
    walked=W('barefoot', 'walked'), barefoot=W('barefoot', 'barefoot'), tough=W('barefoot', 'toughen'), climate=W('barefoot', 'minnesota'),
    guy=W('indoor', 'guy'), bank=W('indoor', 'bank'), indoor=W('indoor', 'indoor'),
    bite=W('late', 'frostbite'), late=W('late', 'late'), meeting=W('late', 'quarterback'), morning=W('late', 'morning'),
    making=W('told', 'making'), told=W('told', 'told'), athletic=W('told', 'athletic'), himself=W('told', 'himself'),
    look=W('record', 'look'), viking=W('record', 'viking'), six=W('record', 'six'), four=W('record', 'four'), won=W('record', 'winning'),
    problem=W('picks', 'problem'), picks=W('picks', 'picks'), td=W('picks', '11'), int=W('picks', '12'), ints=W('picks', 'interceptions'),
    like=W('winston', 'like'), jameis=W('winston', 'jamis'), less=W('winston', 'less'), cool=W('winston', 'cool.'),
    york=W('york', 'York,'), w43=W('york', '4-3'), starter=W('york', 'starter.'),
    seven=W('tally', '7'), sixp=W('tally', '6'), rated=W('tally', 'rating'),
    r73=W('rating', '73-82.'), r82=W('rating', '73-82.') + .88,      # "73-82" is one word in the transcript. 82 is .88 s into it
    elite=W('hump', 'elite'), but=W('hump', 'but'), getting=W('hump', 'getting'), giants=W('hump', 'Giants'), over=W('hump', 'over'), hump=W('hump', 'hump.'),
    sitting=W('top', 'sitting'), theg=W('top', 'Giants'), top=W('top', 'top'), nfc=W('top', 'NFC'),
    immat=W('jury', 'immaturity,'), gaveup=W('jury', 'give'), early=W('jury', 'early?'),
    better=W('garden', 'better'), eco=W('garden', 'ecosystem'),
    tell=W('ask', 'Tell'), comments=W('ask', 'comments.'),
)
C = CUES
move = lambda shot, gain=.06, dur=.9: ('whoosh', S(shot) - dur / 2, dict(dur=dur, gain=gain))
SFX = [
    ('hum', .0, dict(dur=3.6, gain=.012, pitch=118)), ('tap', C['fifth'], dict(gain=.09, pitch=150)),
    move('blt'), ('tap', C['traded'], dict(gain=.08, pitch=210)), ('tap', C['blt'], dict(gain=.14, pitch=110)), ('click', C['blt'] + .12, dict(gain=.05, pitch=520)),
    move('now'), ('click', C['crazy'], dict(gain=.12, pitch=240)), *run('click', C['now'], .12, 4, gain=.06, pitch=420, up=40), ('chime', C['winning'], dict(gain=.035)),
    move('pick', .07), ('slide', C['ten'] - .22, dict(dur=.45, gain=.08)), ('tap', C['ten'] + .12, dict(gain=.12, pitch=120)), ('slide', C['y24'] - .1, dict(dur=.3, gain=.05)),
    move('third'), ('click', C['third'], dict(gain=.12, pitch=230)), ('tap', C['third'] + .05, dict(gain=.08, pitch=110)),
    move('espn'), *run('click', S('espn') + .1, .105, 21, gain=.035, pitch=190), ('whoosh', C['surprised'] - .5, dict(dur=.8, gain=.05)), ('tap', C['surprised'], dict(gain=.12, pitch=120)), ('scribble', C['immature'], dict(dur=.5, gain=.06)),
    move('story'), ('click', C['back'], dict(gain=.09, pitch=330)), ('hum', C['back'], dict(dur=2.8, gain=.012, pitch=120)), ('tap', C['torn'], dict(gain=.08, pitch=160)),
    move('barefoot'), *run('step', C['walked'], .36, 9, gain=.07), ('whoosh', C['climate'] - .6, dict(dur=1.4, gain=.045)),
    move('indoor', .07), ('click', C['indoor'], dict(gain=.12, pitch=230)), ('chime', C['indoor'] + .05, dict(gain=.035)),
    move('late'), *run('click', S('late') + .2, .25, 13, gain=.035, pitch=900), ('tap', C['late'], dict(gain=.12, pitch=110)),
    move('told'), *run('click', C['making'] - .3, .09, 5, gain=.03, pitch=620), ('tap', C['told'], dict(gain=.07, pitch=190)),
    move('record', .07), ('whoosh', C['look'], dict(dur=C['six'] - C['look'] + .1, gain=.05)), ('tap', C['six'], dict(gain=.18, pitch=100)), *run('click', C['six'] + .02, .06, 8, gain=.07, pitch=560, up=35), ('chime', C['won'], dict(gain=.04)),
    move('picks'), *run('slide', C['td'] - .1, .07, 11, dur=.1, gain=.035), ('tap', C['td'], dict(gain=.08, pitch=180)), ('tap', C['int'], dict(gain=.14, pitch=105)),
    move('winston'), ('click', C['jameis'], dict(gain=.09, pitch=300)), ('hum', C['jameis'], dict(dur=1.7, gain=.014, pitch=122)), ('click', C['less'], dict(gain=.1, pitch=170)), ('pop', C['cool'] + .05, dict(gain=.05, pitch=240)),
    move('york', .07), *run('step', S('york') + .2, .2, 12, gain=.045), ('chime', C['w43'], dict(gain=.04)),
    move('tally'), *run('tap', C['seven'], .05, 7, gain=.04, pitch=260, up=22), *run('tap', C['sixp'], .05, 6, gain=.04, pitch=170),
    move('rating'), ('tap', C['r73'], dict(gain=.10, pitch=130)), ('tap', C['r82'], dict(gain=.12, pitch=190)), ('chime', C['r82'] + .05, dict(gain=.035)),
    move('hump', .05), *run('step', S('hump') + .3, .3, 12, gain=.04), ('whoosh', C['over'], dict(dur=1.0, gain=.06)), ('tap', C['hump'], dict(gain=.1, pitch=120)),
    move('top', .07), ('chime', C['top'], dict(gain=.055)), ('tap', C['theg'], dict(gain=.08, pitch=160)),
    move('jury'), ('tap', C['immat'], dict(gain=.12, pitch=130)), ('tap', C['gaveup'], dict(gain=.12, pitch=110)),
    move('garden', .05), ('pop', C['eco'], dict(gain=.04, pitch=360)),
    move('ask', .05), ('tap', C['tell'], dict(gain=.08, pitch=160)), ('chime', C['comments'], dict(gain=.045)),
]
FINALE = C['comments']
