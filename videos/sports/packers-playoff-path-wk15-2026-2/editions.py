"""Word-driven stat cards, seeded standings, schedule, scoreboards and projections."""
from dataclasses import dataclass
from math import sin, tau
from kit import blend, ease, out, sat
from draw import INK
from stats import stat, say
from charts import ComparisonBars
from venues import BACKDROPS, PALETTES, ball, chicago, helmet, polar, snowflake, star

GAMES = (('miami','mia','Miami','Home'),('chicago','chi','Chicago','Away'),
         ('houston','hou','Houston','Home'),('detroit','det','Detroit','Home'))
SEEDS = (('sea','Seattle'),('lar','LA Rams'),('gb','Green Bay'))


def record(team):
    return say('{}-{}',stat(team+'_wins'),stat(team+'_losses'))


@dataclass(frozen=True)
class Board:
    edition: str
    voice: object

    def draw(self,c,t,shot):
        Stage(c,t,shot,self.edition,self.voice).paint()


class Stage:
    def __init__(self,c,t,shot,edition,voice):
        self.c,self.t,self.shot,self.ed,self.voice = c,t,shot,edition,voice
        self.bg,self.panel,self.a,self.dim=PALETTES[edition]
        self.name=shot.name
        self.elapsed=t-shot.start
        self.enter=out(t,shot.start,.65)

    def at(self,word,n=1):
        return self.voice.said(self.name,word,n)

    def cue(self,word,n=1,length=.47):
        return out(self.t,self.at(word,n),length)

    def big(self,x,y,s,size,color=INK,fit=830,align='ms'):
        self.c.text(x,y,s,'number',size,color,align,fit)

    def label(self,x,y,s,size=38,color=INK,fit=830,align='ms'):
        self.c.text(x,y,s,'label',size,color,align,fit)

    def top(self,topic,title):
        if self.ed=='tickets':
            self.label(510,212,topic.upper(),34,self.dim,560)
            self.c.rect(70,251,950,393,self.a)
            self.big(92,369,title,146,self.bg,690,'ls')
            ball(self.c,866,322,.91,-.53+.13*sin(self.elapsed*4),self.bg,self.a)
        elif self.ed=='lights':
            self.label(510,220,topic.upper(),36,self.a)
            self.big(510,373-10*self.enter,title,160,INK,844)
        else:
            self.c.rect(345,157,675,162,self.a)
            self.label(510,222,topic.upper(),33,self.a)
            self.big(510,363,title,150,INK,826)

    def foot(self,text,q=1):
        c,a=self.c,self.a
        if self.ed=='lights':
            c.area([(66,1164),(954,1164),(912,1289),(108,1289)],self.bg)
            c.rect(510-381*q,1164,510+381*q,1172,a)
            self.big(510,1260,text,91,blend(self.dim,a,q),740)
        elif self.ed=='tickets':
            for x in (128,892): star(c,x,1196,29+q*6,a)
            self.big(510,1237-18*(1-q),text,109,blend(self.dim,INK,q),655)
        else:
            self.c.circle(510,1166,7+q*5,a)
            self.big(510,1283,text,103,blend(self.dim,a,q),840)

    def dial(self,r=324,y=758,phase=0):
        c,a,bg=self.c,self.a,self.bg
        if self.ed=='orbit':
            for j in range(3):
                ang=self.elapsed*.68+j*tau/3+phase
                c.line([polar(510,y,r,ang+i*.048) for i in range(36)],a,5)
                c.circle(*polar(510,y,r,ang),13,a)
                for i in range(10):
                    c.circle(*polar(510,y,r-21,ang+i*.05),4,self.dim)
            c.circle(510,y,r-42,ring=self.panel,width=9)
        elif self.ed=='lights':
            for side in (-1,1):
                x=510+side*r
                c.line([(x,477),(x,1045),(510,1045)],a,14)
                c.line([(x,473),(x,446-12*sin(self.elapsed*4))],INK,10)
            c.rect(501,1045,519,1164,a)
        else:
            for i in range(32):
                x=112+i*25
                c.line([(x,455),(x+22,431)],a,7)
                c.line([(x,1057),(x+22,1033)],a,7)

    def hero(self,text,below,size=450,q=1):
        self.dial(329+14*(1-q))
        if self.ed=='tickets':
            self.big(102,848+29*(1-q),text,size,self.a,813,'ls')
            self.label(109,972,below.upper(),73,INK,790,'ls')
            if self.name in ('hook','twist','pressure'):
                helmet(self.c,744,688,.77,INK,self.a,self.bg,True)
        else:
            self.big(510,818+20*(1-q),text,size,self.a,504)
            self.label(510,920,below.upper(),52,INK,431)

    def paint(self):
        c=self.c
        c.rect(0,0,1080,1920,self.bg)
        BACKDROPS[self.ed](c,self.t,*PALETTES[self.ed])
        if self.name in [g[0] for g in GAMES]:
            self.schedule()
        else:
            getattr(self,self.name)()

    def hook(self):
        q=self.cue('but')
        self.top('Green Bay Packers','Still alive?' if not q else 'Still alive.')
        self.hero(say('{}th',stat('gb_nfc_rank')),'in the NFC',401,self.enter)
        self.foot(say('{} game back',stat('gap')),self.enter)
        if self.ed=='lights':
            p=ease(self.t,self.at('but'),self.at('yet',1)+.32)
            if p:
                for i in range(12):
                    f=max(0,p-i*.015)
                    self.c.circle(36+1130*f,604-167*sin(f*tau/2),8-i*.57,self.a)
                ball(self.c,36+1130*p,604-167*sin(p*tau/2),.94,tau*p,INK,self.bg)

    def club(self):
        self.top('NFC standings','Green Bay')
        q=self.cue('Bay')
        if self.ed=='tickets':
            helmet(self.c,286,716,.94,self.a,INK,self.bg)
            self.big(720,835,record('gb'),324,INK,384)
        else:
            helmet(self.c,486,598+24*(1-q),1.08,self.a,INK,self.bg)
            self.big(510,1060,record('gb'),313+22*self.cue('6-7'),INK,758)
        self.foot(say('{}th in the NFC',stat('gb_nfc_rank')),self.cue('9th'))

    def cutoff(self):
        self.top('NFC standings','Last playoff spot')
        c,a=self.c,self.a
        cut=self.cue('spot',length=.82)
        for i,((team,name),y) in enumerate(zip(SEEDS,(558,818,1018))):
            focus=self.cue('Seattle') if not i else self.cue('Rams') if i==1 else self.cue('Just')
            arrive=out(self.elapsed+.11,.09*i,.64)
            x=113+42*(1-arrive)
            color=blend(self.dim,INK,focus)
            if self.ed=='tickets':
                c.rect(90,y-119,930,y+26,self.bg)
            if (i==0 and self.t<self.at('Rams')) or (i==1 and focus):
                c.rect(80,y-99,89,y+5,a)
                color=a
            self.big(x,y,stat(team+'_nfc_rank').show(),117,color,94,'ls')
            self.big(x+132,y,name,125,color,416,'ls')
            beat=self.cue(('8-5','6-7','one')[i])
            self.big(908,y,record(team),113+15*beat,color,215,'rs')
            if not i:
                if self.t>=self.at('defending'):
                    self.label(245,613,'Defending champs',36,a,680,'ls')
                for j in range(29):
                    if j<29*cut: c.rect(88+j*29,647,105+j*29,654,a)
        if self.t>=self.at('Rams'):
            self.foot('Tied with Green Bay',self.cue('Rams'))
        elif self.t>=self.at('Just'):
            self.foot(say('GB trails by {} game',stat('gap')),self.cue('one'))
        elif self.t>=self.at('Seattle'):
            self.foot('Seattle holds it',self.cue('Seattle'))
        else:
            self.foot('Wild card',cut)

    def final(self):
        self.top(say('Week {}  /  Final',stat('lar_gb_week')),'November')
        q=self.cue('26-13',length=.57)
        for i,(name,key,x) in enumerate([('Rams','lar_score_vs_gb',303),('Packers','gb_score_vs_lar',717)]):
            color=INK if i else self.a
            helmet(self.c,x+(-1 if not i else 1)*32*(1-self.enter),560,.75,color,self.dim if i else INK,self.bg,bool(i))
            self.big(x,811,name,115,color,368)
            self.big(x,1062,stat(key).show(q) if q else '–',295,color,343)
        self.foot('Rams win',q)

    def tie(self):
        self.top('Wild card','Tiebreaker')
        ComparisonBars('LA Rams','Green Bay',[(k.title(),stat('lar_'+k),stat('gb_'+k)) for k in ('wins','losses')],
                       colors=(self.a,INK),times=[self.shot.start,self.at('two-way')],box=(104,461,916,990)).draw(self.c,self.t,self.shot)
        self.label(510,1051,'Head-to-head',42)
        self.foot(say('Rams  /  {} win',stat('lar_gb_h2h_wins')),self.cue('LA'))

    def path(self):
        q=self.cue('path',length=.72)
        self.top('Green Bay','Playoff path')
        self.hero(say('Step {}',stat('step_win_out')),'Win out' if self.cue('win') else '',356,q)
        if self.ed=='tickets':
            for i in range(stat('gb_games_left').value):
                x=556+i*103
                r=out(self.t,self.at('win')+i*.23,.32)
                self.c.circle(x,941,37,ring=self.a,width=4)
                if r: star(self.c,x,941,27*r,self.a)
        self.foot(say('{} games left',stat('gb_games_left')),self.cue('four'))

    def schedule(self):
        active=next(i for i,g in enumerate(GAMES) if g[0]==self.name)
        self.top('Green Bay','Games left')
        c,a=self.c,self.a
        first=self.voice.start('miami')
        for i,(name,k,team,site) in enumerate(GAMES):
            y=423+i*171
            q=out(self.t,self.voice.start(name),.48)
            if i>active:
                for j in range(23):
                    c.rect(107+j*36,y+73,126+j*36,y+77,blend(self.panel,self.dim,.29))
                continue
            hot=i==active
            shift=(13 if i==3 else 54)*(1-q)
            word=('1-12','11-2','5-8','at')[i]
            show=self.voice.said(name,word)
            pop=out(self.t,show,.37)
            if self.ed=='tickets':
                c.rect(88,y+shift,932,y+152+shift,a if hot else self.bg)
                for x in (88,932): c.circle(x,y+76+shift,15,self.panel)
                for j in range(9):
                    c.rect(668,y+10+j*16+shift,671,y+18+j*16+shift,self.panel)
                color=self.bg if hot else INK
                self.big(126,y+111+shift,team,111,color,357,'ls')
                self.label(629,y+98+shift,site,38,color if hot else self.dim,140,'rs')
                if self.t>=show:
                    self.big(891,y+111+shift,record(k),86+pop*28,color,196,'rs')
                elif i==1 and self.t>=self.at('Christmas'):
                    snowflake(c,796,y+78,53*self.cue('Christmas'),color)
                else:
                    ball(c,796,y+78+shift,.84,-self.elapsed*2,color,a)
            else:
                x=120 if self.ed=='lights' else 173
                if self.ed=='orbit':
                    if i: c.rect(116,y-94,122,y+76,a)
                    c.circle(119,y+76,17,a if hot else self.bg,a,5)
                color=a if hot else INK
                self.big(x,y+117+shift,team,117,color,350,'ls')
                self.label(655,y+97+shift,site,38,self.dim,126,'rs')
                if self.t>=show:
                    self.big(903,y+117+shift,record(k),91+pop*32,color,205,'rs')
                else:
                    ball(c,807,y+78+shift,.88,-self.elapsed*2,color,self.bg)
        home='At Lambeau'
        text=(home,'On the road',home,'Home finale')[active]
        if active==1 and self.cue('Christmas'): text='Christmas Day'
        self.foot(text,self.cue('Christmas') if active==1 else out(self.t,first))

    def home(self):
        self.top('Green Bay','Lambeau Field')
        g=self.cue('Three')
        self.hero(say('{} / {}',stat('gb_home_games_left'),stat('gb_games_left')),'at home',441,g)
        self.foot('MIA   /   HOU   /   DET',self.cue('Lambeau'))

    def help(self):
        self.top('Green Bay','Playoff path')
        self.hero(say('Step {}',stat('step_help')),'Get help',329,self.cue('two'))
        if self.ed=='orbit':
            for i in range(2):
                u=self.elapsed*.67+i*tau/2
                x,y=polar(510,758,330,u)
                self.c.circle(x,y,47,self.bg,self.a,3)
                ball(self.c,x,y,.62,u,self.a if i else INK,self.bg)
        self.foot('Seattle  /  LA Rams',self.cue('need'))

    def twist(self):
        q=self.cue('twice')
        self.top(say('Last {} weeks',stat('stretch')),'Seattle vs Rams')
        self.hero(stat('sea_lar_games_left').show(),'meetings',464,q)
        self.foot(say('Weeks {} & {}',stat('sea_lar_first'),stat('sea_lar_last')),q)

    def duel(self):
        self.top(say('Week {}',stat('sea_lar_first')),'Who loses?')
        q=self.cue('Somebody')
        for i,(x,name) in enumerate(((295,'Seattle'),(725,'LA Rams'))):
            color=self.a if i==0 else INK
            helmet(self.c,x+(1 if i else -1)*68*(1-q),694,.95,color,self.dim,self.bg,bool(i))
            self.big(x,1006,name,128,color,383)
        self.foot('A tie is possible',self.cue('lose'))

    def projection(self):
        self.top('Green Bay','If they win out')
        c,a=self.c,self.a
        hi=stat('gb_max_wins')
        p=ease(self.t,self.at('Green'),self.at('11-6'))
        def pt(f): return 148+696*f,923-411*f
        self.big(148,758,record('gb'),145,INK,212,'ls')
        for i,s in enumerate(['Now','MIA','CHI','HOU','DET']):
            x,y=pt(i/len(GAMES))
            c.rect(x-2,y,x+2,987,blend(self.panel,self.dim,.4))
            self.label(x,1052,s,40,INK if i<=p*len(GAMES) else self.dim)
        for j in range(24):
            if j/24<p: c.line([pt(j/24),pt(min(p,(j+.58)/24))],a,10)
        for i in range(len(GAMES)+1):
            f=i/len(GAMES)
            c.circle(*pt(f),15,a if p>=f else self.panel,a if p>=f else self.dim,4)
        x,y=pt(p)
        c.circle(x,y,26+6*sin(self.elapsed*7),ring=a,width=4)
        if p>.74:
            self.big(748,530,say('{}-{}',hi,stat('gb_max_losses')),133,a,225,'rs')
        self.foot('Projected wins',p)

    def chase(self):
        self.top('Wild card race','Current wins')
        c,a=self.c,self.a
        most=max(stat(k+'_wins').value for k,_ in SEEDS)
        for i,((key,team),word) in enumerate(zip(SEEDS,('Seattle','Rams','Packers'))):
            q=.22*self.enter+.78*self.cue(word,length=.52)
            s=stat(key+'_wins')
            x=244+266*i
            color=a if i==2 else INK
            h=393*q*s.value/most
            c.rect(x-76,936-h,x+76,936,color)
            c.rect(x-76,936,x+76,942,self.dim)
            if self.t>=self.at(word): self.big(x,903-h,s.show(q),121,color)
            self.big(x,1051,key.upper(),99,color)
        self.foot('Rival losses help',self.cue('Packers'))

    def pressure(self):
        self.top('Green Bay','The stretch run')
        self.hero(stat('gb_games_left').show(),'games left',475,self.cue('four'))
        self.foot('No room for error',self.cue('zero'))

    def christmas(self):
        self.top('Christmas Day','Packers at Bears')
        q=self.cue('Chicago')
        chicago(self.c,self.elapsed,q,self.bg,self.panel,self.a,self.dim)
        self.foot('Chicago',q)

    def pick(self):
        self.top('Your prediction','Packers playoffs?')
        q=self.cue('Drop')
        self.dial(300+q*26)
        self.big(510,835,'IN / OUT',246+q*18,self.a,494)
        ball(self.c,510,615,.85,-.6+tau*q,INK,self.bg)
        self.foot('Make your call',q)
