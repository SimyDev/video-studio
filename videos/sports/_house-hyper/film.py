"""The house film of the sports channel's browser kit: a short demo with invented numbers. New videos start from a copy of it.
Format, narration, cues and sound effects live here, the picture is in world.js, and numbers are in data/stats.json."""
from kit import Shot, run
from voice import Voice

TITLE = 'A city of scorers, with sample data'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']        # the channel's name for its videos, and the music. The film's own look is in look.py
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {}                  # numbers on screen that count nothing, with the reason: {'49ers': 'a team name'}

# One entry per shot, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',   'Who is the best scorer in this made-up league?'),
    ('race',   'Dre Holt led early. But watch the orange tower climb, season after season, until Ace Marlow takes over.'),
    ('table',  'That puts him first, with Miles Okada right behind.'),
    ('lead',   'He leads by 930 points. Every number here is sample data.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
SHOTS = [Shot(name, S(name)) for name in ('hook', 'race', 'table', 'lead')]

# Every moment that world.js moves on, hung on a word. There they are k.cue.holt and so on.
CUES = dict(
    best=W('hook', 'best'), league=W('hook', 'league'),
    holt=W('race', 'Holt'), climb=W('race', 'climb'), takes=W('race', 'takes'),
    first=W('table', 'first'), okada=W('table', 'Okada'),
    leads=W('lead', 'leads'), gap=W('lead', '930'), sample=W('lead', 'sample'),
)
C = CUES
SFX = [
    ('whoosh', .1, dict(dur=1.2, gain=.05)), ('tap', C['best'], dict(gain=.08, pitch=160)),
    *run('click', S('race') + .3, (C['takes'] - S('race') - .3) / 7, 7, gain=.05, pitch=420, up=22), ('chime', C['takes'], dict(gain=.05)),
    ('whoosh', S('table') - .2, dict(dur=1.0, gain=.06)), ('tap', C['first'], dict(gain=.10, pitch=200)), ('tap', C['okada'], dict(gain=.10, pitch=170)),
    ('whoosh', C['leads'] - .2, dict(dur=.9, gain=.05)), ('tap', C['gap'], dict(gain=.16, pitch=110)),
]
FINALE = C['sample']
