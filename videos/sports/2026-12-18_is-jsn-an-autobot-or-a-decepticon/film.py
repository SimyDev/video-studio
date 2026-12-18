"""Is JSN an Autobot or a Decepticon? A giant robot in Lions blue has stood in the fog of a river since 2012: its height is
Calvin Johnson's record. JSN, in Seahawks green, is a climber on its shoulder, as high up it as his yards.
Format, narration, cues and sound effects live here, the picture is in world.js, and numbers are in data/stats.json."""
from kit import Shot, run
from voice import Voice

TITLE = 'Is JSN an Autobot or a Decepticon?'
SIZE, FPS = (1080, 1920), 30
STYLES = ['sports-data']        # the channel's name for its videos, and the music. The film's own look is in look.py
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {}                  # numbers on screen that count nothing, with the reason: {'49ers': 'a team name'}

# One entry per shot, in the words of the recording: the script file's 17 scenes, in their order.
V = Voice([
    ('hook',     'This NFL receiver needs 113 yards a game to hit 2000.'),
    ('never',    'Nobody in the NFL has ever done it.'),
    ('jsn',      'Jackson Smith and Jigma has just a little over 1500 yards throughout 13 games. And with 4 games left,'),
    ('megatron', "he's got the freaking potential to beat Calvin Johnson. We're talking about Megatron."),
    ('record',   'The Detroit Decepticon got 1964 yards back in 2012.'),
    ('years',    'Remember 2012? That was 14 years ago.'),
    ('gangnam',  'Back then, while we were hitting the Gundam style dance, Calvin Johnson was catching over 3 defenders.'),
    ('which',    'So which one is JSN, an Autobot coming to take Megatron down or the next decepticon looking to steal the title?'),
    ('average',  "I mean look at the stat line, he's averaging 119 yards per game, he's the sole reason why I'm getting into my fantasy playoffs this year."),
    ('giants',   'Last week against the Giants, 171 yards in 3 touchdowns,'),
    ('pace',     "if he keeps this pace up he'll finish a little higher than 2 ,000 yards,"),
    ('need',     "and to break the record, Jackson Smith the jig butt needs just 417 yards, that's 105 per game,"),
    ('catch',    "but here's the catch, Megatron John did it in 16 games. JSN gets 17. Calvin Johnson averaged 123 per game, and JSN is at 119."),
    ('kupp',     'Cooper Cup had 17 games in 2021 too, and he still came up 17 yards short.'),
    ('dallas',   'And although it looks a lot closer than it is, earlier this month against Dallas, he had just 32 yards. One more game like that, and the 2 ,000 yard dream is in trouble.'),
    ('philly',   'And it starts Saturday in Philadelphia.'),
    ('closer',   'If he breaks the record with an extra game, does it still count? Is JSN, Autobot or decepticon? Will he break the record? Tell me in the comments!'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
NAMES = ('hook', 'never', 'jsn', 'megatron', 'record', 'years', 'gangnam', 'which', 'average', 'giants', 'pace', 'need', 'catch', 'kupp', 'dallas', 'philly', 'closer')
SHOTS = [Shot(name, S(name)) for name in NAMES]

# Every moment that world.js moves on, hung on a word. There they are k.cue.needs and so on.
CUES = dict(
    needs=W('hook', 'needs'), n113=W('hook', '113'), hit=W('hook', 'hit'),
    nobody=W('never', 'Nobody'), ever=W('never', 'ever'),
    jackson=W('jsn', 'Jackson'), n1500=W('jsn', '1500'), n13=W('jsn', '13'), n4=W('jsn', '4'),
    potential=W('megatron', 'potential'), calvin=W('megatron', 'Calvin'), megatron=W('megatron', 'Megatron.'),
    detroit=W('record', 'Detroit'), n1964=W('record', '1964'), back=W('record', 'back'), y2012=W('record', '2012.'),
    remember=W('years', 'Remember'), n14=W('years', '14'), ago=W('years', 'ago.'),
    then=W('gangnam', 'then,'), gundam=W('gangnam', 'Gundam'), catching=W('gangnam', 'catching'),
    which=W('which', 'which'), autobot=W('which', 'Autobot'), take=W('which', 'take'), deception=W('which', 'decepticon'), title=W('which', 'title?'),
    look=W('average', 'look'), averaging=W('average', 'averaging'), n119=W('average', '119'), sole=W('average', 'sole'), fantasy=W('average', 'fantasy'),
    giants=W('giants', 'Giants,'), n171=W('giants', '171'), td=W('giants', 'touchdowns,'),
    keeps=W('pace', 'keeps'), finish=W('pace', 'finish'), higher=W('pace', 'higher'), k2000=W('pace', ',000'),
    breakit=W('need', 'break'), n417=W('need', '417'), n105=W('need', '105'),
    catch=W('catch', 'catch,'), n16=W('catch', '16'), gets=W('catch', 'gets'), n17=W('catch', '17.'), averaged=W('catch', 'averaged'), n123=W('catch', '123'), at119=W('catch', '119.'),
    cooper=W('kupp', 'Cooper'), kgames=W('kupp', '17'), y2021=W('kupp', '2021'), short=W('kupp', '17', 2), shortword=W('kupp', 'short.'),
    closer=W('dallas', 'closer'), dallas=W('dallas', 'Dallas,'), n32=W('dallas', '32'), onemore=W('dallas', 'One'), dream=W('dallas', 'dream'), trouble=W('dallas', 'trouble.'),
    starts=W('philly', 'starts'), saturday=W('philly', 'Saturday'), philadelphia=W('philly', 'Philadelphia.'),
    extra=W('closer', 'extra'), count=W('closer', 'count?'), isjsn=W('closer', 'JSN,'), cautobot=W('closer', 'Autobot'), cdecepticon=W('closer', 'decepticon?'),
    will=W('closer', 'Will'), tell=W('closer', 'Tell'), comments=W('closer', 'comments!'),
)
C = CUES
SFX = [
    ('whoosh', .05, dict(dur=1.4, gain=.04)), ('tap', C['n113'], dict(gain=.10, pitch=150)),
    ('whoosh', S('never') - .25, dict(dur=1.1, gain=.04)), ('tap', C['ever'], dict(gain=.07, pitch=120)),
    ('whoosh', S('jsn') - .3, dict(dur=1.2, gain=.05)), ('tap', C['n1500'], dict(gain=.09, pitch=190)),
    ('whoosh', C['potential'] - .2, dict(dur=1.8, gain=.05)), ('hum', C['megatron'], dict(dur=1.6, gain=.05, pitch=55)), ('tap', C['megatron'], dict(gain=.14, pitch=90)),
    ('whoosh', S('record') - .2, dict(dur=1.0, gain=.04)), *run('click', C['n1964'], .09, 8, gain=.04, pitch=380, up=18), ('tap', C['y2012'], dict(gain=.08, pitch=140)),
    ('whoosh', S('years') - .3, dict(dur=1.4, gain=.04)), *run('click', C['n14'] - .45, .045, 14, gain=.03, pitch=300, up=8),
    ('whoosh', C['which'] - .3, dict(dur=1.4, gain=.04)), ('pop', C['autobot'], dict(gain=.06, pitch=520)), ('pop', C['deception'], dict(gain=.06, pitch=260)),
    ('whoosh', C['look'] - .2, dict(dur=2.4, gain=.04)), ('tap', C['n119'], dict(gain=.10, pitch=170)),
    ('tap', C['n171'], dict(gain=.12, pitch=200)), *run('pop', C['td'], .12, 3, gain=.05, pitch=480, up=60),
    ('whoosh', C['keeps'] - .2, dict(dur=1.6, gain=.05)), ('chime', C['k2000'], dict(gain=.05)),
    ('whoosh', S('need') - .2, dict(dur=1.0, gain=.04)), ('tap', C['n417'], dict(gain=.12, pitch=130)), *run('click', C['n105'], .1, 4, gain=.05, pitch=420, up=40),
    ('whoosh', C['catch'] - .3, dict(dur=1.6, gain=.05)), *run('click', C['n16'] - .2, .05, 16, gain=.025, pitch=300, up=6), *run('click', C['gets'], .05, 17, gain=.025, pitch=380, up=6),
    ('whoosh', S('kupp') - .3, dict(dur=1.4, gain=.04)), ('tap', C['short'], dict(gain=.10, pitch=110)),
    ('whoosh', C['dallas'] - .5, dict(dur=1.4, gain=.04)), ('tap', C['n32'], dict(gain=.12, pitch=80)), ('hum', C['dream'], dict(dur=1.4, gain=.04, pitch=48)),
    ('whoosh', S('philly') - .2, dict(dur=1.0, gain=.04)), ('pop', C['saturday'], dict(gain=.06, pitch=440)),
    ('whoosh', S('closer') - .2, dict(dur=2.0, gain=.05)), ('tap', C['cdecepticon'], dict(gain=.10, pitch=100)),
]
FINALE = C['comments']
