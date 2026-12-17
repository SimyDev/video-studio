"""The Wolves through 27 games. All timing comes from the confirmed recording."""
from kit import Shot, Cam, run
from voice import Voice, decode, RATE
from brand import CHANNELS, MASCOT, outro
import numpy as np

TITLE = 'Best Wolves team ever?'
SIZE = (1080, 1920)
FPS = 24
SUPERSAMPLE = 4 / 3
STYLES = ['clay']
SHADOW_SPAN = 11

class ContinuousTake(Voice):
    def track(self):
        # The source was edited and checked before delivery. Keep even the room tone
        # after the last timecode and avoid fades between camera angles.
        x = decode(self.folder / 'take.wav')
        return np.pad(x, (0, int(self.duration * RATE) - len(x)))

V = ContinuousTake([
    ('hook', 'Yes. Is this the best 10 worlds team ever?'),
    ('swish', "Data shows that they're insane and here's the thing,"),
    ('missing', "they've been playing without their best player for the majority of the season so far."),
    ('record', "Minnesota is 27. That's a 74% win rate."),
    ('pace', "And if they keep this up for the rest of the season, they'll get about 61 wins."),
    ('high', 'And that, my friends, would be a franchise record.'),
    ('mvp', 'I mean, before this Minnesota Timberwolves team, there was the Kevin Garnett MVP season in 2004.'),
    ('old', 'They had won 58 games and made the conference final.'),
    ('recent', 'In 2024, the Timberwolves team won 56 games and made it there, too.'),
    ('repeat', 'They went back to back like the cover of Lead the Weapon.'),
    ('pair', "Back to back like they're Jordan, 96-97."),
    ('guard', "And it's not by luck. Their defense is number one in the entire NBA."),
    ('current', "They're beating teams by 8.8 points a game."),
    ('first', 'The 2004 team only won by a difference of 5.4.'),
    ('stopper', "The 2024 team also had the league's best defense,"),
    ('second', 'winning by an entire 6.5 points per game.'),
    ('spread', 'No Wolves team has ever finished the season with a margin that big.'),
    ('four', "Now here's the crazy part. Anthony Edwards has played only four games this season."),
    ('date', "He hasn't been on the court since October 26 after his knee surgery."),
    ('split', 'And since then, the wolves are 17 and 6.'),
    ('bench', 'This Minnesota team is hella deep.'),
    ('depth', "They've got people like Ayo, Lamello,"),
    ('career', 'Jada McDaniels with a career high of 34,'),
    ('rim', 'and like it or not, Rudy Gobert is still an elite paint deterrent.'),
    ('sample', "Of course, it's only December, and 27 games are a small sample."),
    ('returning', 'But if they keep this up and Anthony Edwards comes back, this team is going to be scary.'),
    ('ask', 'So, is this the best Minnesota Timberwolves team ever?'),
    ('end', 'Or is it too early to tell? Tell me in the comments.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said
C = CUES = dict(
    bounce=W('hook','Yes',after=True), lookUp=W('hook','Is'), best=W('hook','best'),
    net=W('swish','insane'), absent=W('missing','without'), star=W('missing','player'),
    games=W('record','27'), rate=W('record','74%'), startRun=W('pace','keep'), wins=W('pace','61'),
    mark=W('high','franchise'), rise=W('mvp','before'), kg=W('mvp','Kevin'), award=W('mvp','MVP'),
    historic=W('old','58'), finals=W('old','conference'), newer=W('recent','2024'), fifty=W('recent','56'),
    back=W('repeat','back',2), chicago=W('pair','back',2), rings=W('pair','96-97'),
    luck=W('guard','luck'), rank=W('guard','one'), now=W('current','8.8'), then=W('first','5.4'),
    defense=W('stopper','best'), modern=W('second','6.5'), big=W('spread','margin'),
    ant=W('four','Anthony'), four=W('four','four'), oct=W('date','October'), knee=W('date','knee'),
    streak=W('split','17'), losses=W('split','6'), bench=W('bench','Minnesota'), deep=W('bench','deep'),
    ayo=W('depth','Ayo'), ball=W('depth','Lamello'), jaden=W('career','McDaniels'), pts=W('career','34'),
    gobert=W('rim','Gobert'), paint=W('rim','paint'), dec=W('sample','December'), small=W('sample','27'),
    ifBack=W('returning','Anthony'), full=W('returning','back'), scary=W('returning','scary'),
    ask=W('ask','best'), early=W('end','early'), tell=W('end','Tell',2), outro=outro(V),
)

def view(name, width, yaw, pitch, y=0, z=0, fy=.445, lines=('', ''), label='', x=0, roll=0):
    a, b = (Cam(yaw[i], pitch[i], width[i], (x,y,z), fy, roll*(1-i*.65)) for i in range(2))
    return Shot(name, S(name), (a,b), label=label, lines=lines, lens=9)

SHOTS = [
    view('hook',(5.17,4.92),(11,-6),(14,9),1.3,-.65,.483,('Best Wolves','team ever?')),
    view('swish',(4.52,4.4),(-33,-12),(18,8),.02,.12,.444),
    view('missing',(5.8,5.1),(21,3),(24,14),-.48,0,.45),
    view('record',(4.8,4.2),(-13,4),(7,3)),
    view('pace',(5.7,5.1),(9,-4),(63,78),-.65,0,.46,('82 games',''),roll=-2),
    view('high',(5.14,4.89),(-23,-6),(17,10),.10,0,.45,('Franchise record?','')),
    view('mvp',(5.82,5.55),(26,-9),(11,5),.23,0,.45,('2004','')),
    view('old',(4.13,4.36),(-15,0),(2,7),0,0,.447,('Regular season wins','')),
    view('recent',(5.8,5.15),(14,-4),(9,2),0,0,.45,('Regular season wins','')),
    view('repeat',(5.84,5.33),(-15,5),(0,6),0,0,.46,('Back to back','')),
    view('pair',(4.6,4.1),(24,-6),(39,28),-.82),
    view('guard',(5.3,4.6),(-30,-3),(24,10),-.24,.25),
    view('current',(5.12,4.96),(19,0),(11,5),.05,0,.45,('Scoring margin','')),
    view('first',(5.11,4.91),(-21,1),(13,6),-.02),
    view('stopper',(4.85,4.5),(20,2),(8,1),.03,.36),
    view('second',(4.66,4.52),(-13,3),(19,6),-.28),
    view('spread',(6.6,5.9),(19,-3),(17,7),-.15,0,.46,('Scoring margin','')),
    view('four',(5.26,4.91),(-11,6),(61,81),-.85,0,.445,('Games played',''),roll=3),
    view('date',(4.37,4.04),(20,-4),(18,9),-.2),
    view('split',(5.15,4.54),(-19,3),(4,10)),
    view('bench',(6.2,5.4),(33,12),(34,19),-.6),
    view('depth',(5.32,5.06),(-19,1),(8,5),-.42),
    view('career',(4.32,4.73),(12,-6),(11,4)),
    view('rim',(5.7,4.9),(-22,9),(20,11),-.16,.42),
    view('sample',(5.6,5.05),(15,-3),(61,76),-.85,0,.45,('Season so far',''),roll=-3),
    view('returning',(5.8,5.05),(-23,6),(22,14),-.4,0,.46,('If he returns…','')),
    view('ask',(5.4,4.98),(-14,3),(15,9),1.28,-.65,.48,('Best Wolves','team ever?')),
    view('end',(4.94,5.12),(8,-4),(6,9),1.46,-.88,.448,('Too early?','')),
]

MATERIALS = {**MASCOT, 'VANA':'#3c62cf','VANB':'#12998a','VANC':'#ef6c98','WALL4':'#f8cf6e',
    'DEEPRED':'#b8261f','DEEPRED2':'#8f1a19','KRAFT':'#d79a5e','KRAFT2':'#bd7f46',
    'BREAD':'#e79a45','RAWMEAT':'#e27d78','STORM':'#8fa3b8',
    'NIGHT':'#183356','POOL':'#0cb39d','LAKE':'#356ace','FROST':'#bce5ec','PULP':'#fff6de',
    'HONEY':'#ffcb45','RUBBER':'#ff752c','SEAM':'#492633','CHERRY':'#e84c47',
    'MAPLE':'#ecb574','OAK':'#f7c990','STEELBLUE':'#54748e'}
# Labels live on clay objects. Each occupies the centre of a separate atlas cell.
INK = dict(
    minny='MINNESOTA',wl='20–7',rate='74% WIN RATE',pace='61 WINS',twenty='20',endpt='82',
    old='2004',recent='2024',next='2025',season='2026–27',mvp='MVP',kg='GARNETT',
    oldwins='58',newwins='56',unit='WINS',west='WEST FINALS', chi='CHICAGO',a='96',b='97',
    rank='#1',defense='DEFENSE',now='+8.8',then='+5.4',modern='+6.5',calc='94.5 − 89.1',
    ant='EDWARDS',out='OUT',four='4 OF 27',last='LAST GAME',oct='OCT',day='26',surgery='KNEE SURGERY',
    split='17–6',without='WITHOUT EDWARDS',ayo='AYO',lamelo='LaMELO',jaden='McDANIELS',pts='34',
    career='CAREER HIGH',gobert='GOBERT',dec='DECEMBER',sample='27 OF 82',q='?',record='RECORD?',
    past='58 WINS',nowlabel='23 GAMES',crew='WOLVES',projected='ON PACE FOR',back='BACK TO BACK',
    plus='+',min='MIN',win='WIN RATE',shot='POINTS',label='GAMES PLAYED')
ATLAS = (1536, 1792)
REGIONS = {name: (i%4*384,i//4*120,384,120) for i,name in enumerate(INK)}
REGIONS.update(icons=(0,1710,256,64),deepred=(256,1710,80,20),shop=(336,1710,80,20))

MUSIC=.32
SFX = [
    *[('tap',C['bounce']+delay,dict(gain=g,pitch=155)) for delay,g in ((.78,.065),(1.28,.048),(1.59,.03),(1.78,.019))],
    ('tap',C['net']+.4,dict(gain=.08,pitch=135)), ('tap',C['net']+1.08,dict(gain=.045,pitch=145)),
    ('tap',C['newer']+.49,dict(gain=.062,pitch=240)), ('click',C['fifty']+.95,dict(gain=.052,pitch=370)),
    *[('tap',C[k],dict(gain=.095,pitch=135)) for k in ('bounce','star','award','chicago','rings','paint','full')],
    *[('click',C[k],dict(gain=.065,pitch=420)) for k in
      ('games','rate','historic','finals','newer','fifty','back','rank','defense','oct','knee','streak','losses','ayo','ball','jaden','pts','small')],
    *[('slide',C[k]-.46,dict(gain=.035,dur=.46)) for k in ('absent','kg','now','then','modern','ant','gobert','ifBack')],
    *[('chime',C[k],dict(gain=.028)) for k in ('wins','mark','award','rank','big','pts','scary')],
    *[('whoosh',C[k]-.12,dict(dur=.43,gain=.045)) for k in ('net','luck','dec')],
    *run('pop',C['four']-.39,.13,4,gain=.04,pitch=280,up=60),
    *run('tap',C['bench'],(C['deep']-C['bench'])/4,5,gain=.065,pitch=145,up=20),
]
FINALE=C['outro']
