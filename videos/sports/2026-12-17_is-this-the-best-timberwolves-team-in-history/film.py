"""Is this the best Timberwolves team in history? v1, "Wolf moon" (from the hyper test build of the 16th, with the Dec 17 take): one night with the pack, under a basketball moon.
Words, shots, cues and sounds live here. The picture is in world.js (the night and the camera) and places.js (where it goes)."""
from kit import Shot, run
from voice import Voice

TITLE = 'Is this the best Timberwolves team in history?'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {'2003-04': 'a season', '2023-24': 'a season', '2026-27': 'a season', '2004': 'a season', '2024': 'a season', '2025': 'a season', '2024-25': 'a season'}

V = Voice([
    ('hook',    "Is this the best Minnesota Timberwolves team ever? Data shows that they're insane. Here's the thing, they've been playing without their best player for the majority of the season so far."),
    ('record',  "Minnesota is 20-8. That's a 71% win rate."),
    ('pace',    "And if they keep this up for the rest of the season, they'll get about 59 wins."),
    ('history', "And that, my friends, would be a franchise record. I mean, before this Timberwolves team, there was the Kevin Garnett MVP season of 2004. They had won 58 games and made the conference finals. The 2024 Timberwolves team won 56"),
    ('finals',  "and made it there too. Then they went back to back like the cover of Lethal Weapon. Back to back like they're Jordan 96-97."),
    ('defense', "And it's not by luck. Their defense is top two in the entire NBA,"),
    ('margin',  "and they're beating teams by 8.3 points per game. The 2004 team only won by a difference of 5.4."),
    ('then',    "The 2024 team had the league's best defense, winning by an entire 6.5 points per game."),
    ('never',   "No Wolves team has ever finished a season with a margin that big."),
    ('edwards', "Now, here's the crazy part. Anthony Edwards has played only four games this season. He hasn't been on the court since October 26 after his knee injury."),
    ('since',   "And since then, the Wolves are 17-7."),
    ('deep',    "This Minnesota team is hella deep. They've got people like Ayo, LaMelo,"),
    ('scorers', "Jaden McDaniels with a career high of 34. And like it or not, Rudy Gobert is still an elite paint deterrent."),
    ('sample',  "Of course, it's only December and 28 games are a small sample size. But if they keep this up and Anthony Edwards comes back, this team is going to be scary."),
    ('ask',     "So is this the best Minnesota Timberwolves team ever? Or is it too early to tell? Tell me in the comments."),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
SHOTS = [Shot(name, S(name)) for name, _ in V.script]

CUES = dict(
    title=W('hook', 'Data'), insane=W('hook', 'insane'), been=W('hook', 'been'), without=W('hook', 'without'), major=W('hook', 'majority'),
    minn=W('record', 'Minnesota'), num=W('record', '20-8') + .35, pct=W('record', '71%'),
    and_=W('pace', 'And'), keep=W('pace', 'keep'), pace=W('pace', '59'),
    would=W('history', 'would'), record=W('history', 'record'), before=W('history', 'before'), garnett=W('history', 'Garnett'), y04=W('history', '2004'), w58=W('history', '58'), y24=W('history', '2024'), w56=W('history', '56'),
    too=W('finals', 'there'), back=W('finals', 'back'), weapon=W('finals', 'Weapon'), again=W('finals', 'back', 3), jordan=W('finals', 'Jordan'),
    luck=W('defense', 'luck'), number=W('defense', 'top'), nba=W('defense', 'NBA'),
    m88=W('margin', '8.3'), t04=W('margin', '2004'), m54=W('margin', '5.4'),
    t24=W('then', '2024'), best=W('then', 'best'), winning=W('then', 'winning'), m65=W('then', '6.5'),
    no=W('never', 'No'), ever=W('never', 'ever'), margin=W('never', 'margin'), big=W('never', 'big'),
    crazy=W('edwards', 'crazy'), edwards=W('edwards', 'Edwards'), four=W('edwards', 'four'), hasnt=W('edwards', 'hasn\'t'), oct=W('edwards', 'October'), knee=W('edwards', 'knee'),
    then=W('since', 'then'), w17=W('since', '17-7'), l6=W('since', '17-7') + .4,
    hella=W('deep', 'hella'), deep=W('deep', 'deep'), ayo=W('deep', 'Ayo'), lamelo=W('deep', 'LaMelo'),
    jaden=W('scorers', 'McDaniels'), high=W('scorers', '34'), like=W('scorers', 'like'), gobert=W('scorers', 'Gobert'), paint=W('scorers', 'paint'),
    december=W('sample', 'December'), games=W('sample', '28'), small=W('sample', 'small'), but=W('sample', 'But'), ae=W('sample', 'Anthony'), comes=W('sample', 'comes'), scary=W('sample', 'scary'),
    isthis=W('ask', 'is'), askbest=W('ask', 'best'), askever=W('ask', 'ever'), or_=W('ask', 'Or'), early=W('ask', 'early'), tell=W('ask', 'Tell'),
)
C = CUES
SFX = [
    ('whoosh', .02, dict(dur=.8, gain=.04)), ('chime', C['insane'], dict(gain=.04)), ('whoosh', C['without'], dict(dur=1.2, gain=.04)),
    ('whoosh', C['minn'] - .6, dict(dur=.9, gain=.06)), *run('tap', C['minn'] + .12, .04, 20, gain=.02, pitch=300, up=6), *run('tap', C['num'] + .16, .04, 7, gain=.02, pitch=180),
    ('chime', C['pct'], dict(gain=.04)), *run('tap', C['keep'], (C['pace'] - C['keep']) / 20, 20, gain=.015, pitch=320, up=5), ('chime', C['pace'], dict(gain=.05)),
    ('whoosh', S('history') - .4, dict(dur=.8, gain=.06)), ('pop', C['record'], dict(gain=.05, pitch=300)), ('whoosh', C['before'] - .2, dict(dur=1.0, gain=.04)),
    *run('tap', C['y04'], (C['w58'] - C['y04']) / 12, 12, gain=.02, pitch=220, up=10), ('whoosh', C['y24'] - .5, dict(dur=1.2, gain=.04)), *run('tap', C['y24'] + .1, (C['w56'] - C['y24']) / 12, 12, gain=.02, pitch=220, up=10),
    ('whoosh', S('finals') - .5, dict(dur=1.0, gain=.06)), ('tap', C['back'], dict(gain=.08, pitch=140)), ('whoosh', C['again'], dict(dur=1.4, gain=.05)),
    ('whoosh', S('defense') - .4, dict(dur=.8, gain=.06)), ('pop', C['luck'], dict(gain=.05, pitch=260)), ('tap', C['number'], dict(gain=.12, pitch=110)),
    ('whoosh', S('margin') - .45, dict(dur=.9, gain=.06)), ('whoosh', C['m88'] - .3, dict(dur=.9, gain=.05)), ('step', C['m88'] + .6, dict(gain=.06)), ('whoosh', C['m54'] - .3, dict(dur=.8, gain=.05)), ('step', C['m54'] + .5, dict(gain=.06)),
    ('whoosh', S('then') - .5, dict(dur=1.0, gain=.05)), ('pop', C['best'], dict(gain=.05, pitch=280)), *run('click', C['winning'], (C['m65'] - C['winning'] + .1) / 7, 7, gain=.03, pitch=900, up=40),
    ('whoosh', S('never') - .45, dict(dur=.9, gain=.05)), *run('step', S('never') + .1, .3, 9, gain=.03), ('chime', C['big'], dict(gain=.04)),
    ('whoosh', S('edwards') - .45, dict(dur=.9, gain=.05)), *run('pop', C['four'] - .3, .14, 4, gain=.04, pitch=360), ('whoosh', C['hasnt'] - .2, dict(dur=1.1, gain=.03)),
    ('whoosh', S('since') - .4, dict(dur=.8, gain=.06)), *run('step', S('since'), .1, 14, gain=.025), ('tap', C['w17'], dict(gain=.07, pitch=200)),
    ('whoosh', S('deep') - .5, dict(dur=1.6, gain=.05)), ('pop', C['ayo'], dict(gain=.05, pitch=300)), ('pop', C['lamelo'], dict(gain=.05, pitch=340)),
    ('whoosh', S('scorers') - .45, dict(dur=.9, gain=.05)), *run('tap', S('scorers'), .12, 6, gain=.03, pitch=200, up=30), ('whoosh', C['high'] - .4, dict(dur=.7, gain=.05)), ('tap', C['gobert'], dict(gain=.10, pitch=90)),
    ('whoosh', S('sample') - .4, dict(dur=.8, gain=.06)), *run('click', C['games'] - .5, .033, 27, gain=.015, pitch=700, up=4), ('whoosh', C['but'] - .5, dict(dur=1.0, gain=.05)),
    ('whoosh', C['ae'], dict(dur=1.4, gain=.04)), ('tap', C['scary'], dict(gain=.14, pitch=80)),
    ('whoosh', S('ask') - .45, dict(dur=1.0, gain=.05)), ('pop', C['askbest'], dict(gain=.04, pitch=300)), ('pop', C['or_'], dict(gain=.04, pitch=360)), ('chime', C['tell'], dict(gain=.04)),
]
FINALE = C['tell']
