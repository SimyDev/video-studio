"""Word-driven scoreboards and cards for the arcade playoff chase."""
from math import sin, pi
from kit import mix, ease, out, sat, blend
from stats import say, stat
from charts import ComparisonBars
from pixels import (sky, heart, helmet, arena, bus, football, panel, star, gleam,
                    WHITE, GOLD, ICE, MUTED, BG, PANEL, LINE, QUIET, TURF, DARK)


def big(c,y,title,size=144,color=WHITE,x=510,w=850):
    c.text(x,y,title,'number',size,color,'ms',fit=w)


def tag(c,y,title,color=MUTED,x=510,size=39,w=840):
    c.text(x,y,title,'label',size,color,'ms',fit=w)


def record(team):
    return say('{}–{}',stat(team+'_wins'),stat(team+'_losses'))


def header(c,u,topic,title):
    tag(c,235,topic,GOLD,size=38,w=610)
    for i in range(6):
        for x in (92+i*16,918-i*16):
            h = 10+round(19*(1+sin(u*5-i*.83)))
            c.rect(x-5,220-h/2,x+5,220+h/2, GOLD if i<2 else QUIET)
    big(c,405,title,167)


def cursor(c,x,y,k,color=GOLD):
    for i in range(4):
        c.rect(x+i*k,y-(3.5-i)*k,x+(i+1)*k,y+(3.5-i)*k,color)


def life(c,x,y,k,u,lit=True):
    heart(c,x,y,k*(1+.09*max(0,sin(5*u))**4),lit)


def plaque(c,y,label,color=GOLD,size=67,width=652):
    panel(c,510-width/2,y-66,width,132,color,color)
    big(c,y+size*.35,label,size,BG,w=width-42)


def crest(c,y,u,size=18):
    gleam(c,510,y,21*size,u)
    helmet(c,520,y+17*sin(3*u),size,u)


def versus(c,u,y,a,b,colors):
    for j,(x,name,color) in enumerate(zip((277,743),(a,b),colors)):
        dx = (1 if j else -1)*19*(1-out(u,0,.38))
        helmet(c,x+dx,y+10*sin(u*3+j),10,u+j,color,j)
        big(c,y+274,name,108,color,x,370)
    big(c,y+35,'VS',90,MUTED)


def lives(c,u,y,lit):
    for i in range(stat('gb_games_left').value):
        life(c,222+i*192,y,9,u-i*.21,lit[i])


class Board:
    def __init__(self,said):
        self.said = said

    def draw(self,c,t,shot):
        u = t-shot.start
        cue = lambda word,n=1:self.said(shot.name,word,n)
        sky(c,u,shot.name in ('road','home','call'))
        getattr(self,shot.name)(c,t,u,cue)

    def alive(self,c,t,u,w):
        revived = t>=w('not')
        header(c,u,'NFC PLAYOFFS','Still alive!' if revived else 'Packers out?')
        crest(c,742,u)
        # The last life relights with the reversal in the narration.
        life(c,811,550,10,u,revived)
        big(c,1160,say('{}th in NFC',stat('gb_nfc_rank')),163,GOLD)
        tag(c,1260,say('{} game back',stat('gap')),WHITE,size=54)

    def green(self,c,t,u,w):
        header(c,u,'GREEN BAY','Packers')
        panel(c,88,481,844,774,PANEL,QUIET,30)
        helmet(c,510,690+14*sin(u*3),12,u)
        p=out(t,w('6-7'),.4)
        big(c,1094,record('gb'),238+46*p,blend(WHITE,GOLD,p))
        y=1190
        tag(c,y,say('{}th in the NFC',stat('gb_nfc_rank')),GOLD if t>=w('9th') else WHITE,size=53)
        if t>=w('9th'):
            cursor(c,277+6*sin(9*u),y-18,10)

    def standings(self,c,t,u,active,champ,behind):
        header(c,u,'NFC STANDINGS','Last playoff spot')
        for i,(code,name,y) in enumerate([('sea','Seattle',583),('lar','LA Rams',927),('gb','Green Bay',1151)]):
            shade=GOLD if code=='gb' else ICE
            focus = code==active
            panel(c,88,y-99,844,198, TURF if focus else PANEL,shade if focus else LINE)
            big(c,y+40,stat(code+'_nfc_rank').show(),115,shade,162)
            c.text(252,y+(1 if i==0 and champ else 20),name,'label',53,WHITE)
            if i==0 and champ:
                c.text(254,y+59,'Defending champs','label',34,ICE)
            big(c,y+40,record(code),118,shade if focus else WHITE,770,203)
            if focus: cursor(c,884+5*sin(u*7),y,9,shade)
        for i in range(25):
            x=92+34*i
            if not 335<x<670:
                c.rect(x,749,x+24,759,GOLD if (i-int(u*8))%7 else WHITE)
        tag(c,768,'PLAYOFF LINE',GOLD,size=36,w=300)
        if behind: tag(c,1320,say('Green Bay trails by {} game',stat('gap')),WHITE,size=38)

    def seeds(self,c,t,u,w):
        self.standings(c,t,u,'sea' if t<w('one') else 'gb', t>=w('defending'),t>=w('one'))

    def rams(self,c,t,u,w):
        self.standings(c,t,u,'lar',True,True)

    def final(self,c,t,u,w):
        header(c,u,say('WEEK {}   /   NOVEMBER',stat('lar_gb_week')),'Final score')
        versus(c,u,655,'LA Rams','Green Bay',(ICE,GOLD))
        for i,(key,x,col) in enumerate([('lar_score_vs_gb',277,ICE),('gb_score_vs_lar',743,GOLD)]):
            p=out(t,w('beat')+i*.09,.49)
            panel(c,x-186,990,372,296,PANEL,LINE)
            big(c,1224,stat(key).show(p) if p else '–',245,col,x)

    def tie(self,c,t,u,w):
        header(c,u,'TIEBREAKER','LA has the edge')
        ComparisonBars('LA Rams','Green Bay',
                       [('Wins',stat('lar_wins'),stat('gb_wins')),
                        ('Losses',stat('lar_losses'),stat('gb_losses'))],
                       at=w('So'),colors=(ICE,GOLD),times=[w('So')-.19,w('in')-.10],
                       box=(94,513,926,1030)).draw(c,t,None)
        q=out(t,w('LA'),.5)
        panel(c,90,1063,840,210,PANEL,blend(LINE,ICE,q))
        helmet(c,235,1170+9*sin(4*u),6,u,ICE)
        big(c,1164,say('{} head-to-head win',stat('lar_gb_h2h_wins')),75,WHITE,625,520)
        tag(c,1225,'LA beat Green Bay',ICE,625,35)

    def win(self,c,t,u,w):
        header(c,u,'PLAYOFF PATH',say('Step {}',stat('step_win_out')))
        football(c,560+26*sin(4*u),663+26*sin(3*u),u)
        big(c,1072,'Win out',208,GOLD if t>=w('win') else WHITE)
        lives(c,u,1192,[t>=w(k) for k in ('Step','win',"That's",'four')])
        tag(c,1321,say('{} games left',stat('gb_games_left')),WHITE,size=49)

    def schedule(self,c,t,u,w):
        header(c,u,'GREEN BAY','Games left')
        data=[('Miami','mia','1-12','HOME'),('Chicago','chi','11-2','AWAY'),
              ('Houston','hou','5-8','HOME'),('Detroit','det','10-3','HOME')]
        cues = [w(k) for k in ('Miami','Bears','Houston','Detroit')]
        active = max([0]+[i for i,a in enumerate(cues) if t>=a])
        for i,(name,key,k,venue) in enumerate(data):
            y=564+i*211
            focus=i==active
            color=ICE if key=='chi' else GOLD
            if i>active:
                panel(c,92,y-88,836,178,'#072620',PANEL)
                for j in range(3):
                    x=482+j*24
                    c.rect(x,y-7,x+14,y+7,QUIET if (int(u*4)+i)%3==j else LINE)
                continue
            q=out(t,cues[i],.38)
            panel(c,92,y-88,836,178,TURF if focus else PANEL,color if focus else LINE)
            if focus:
                cursor(c,119+7*sin(u*8),y,10,color)
            c.text(197+(1-q)*38,y+9,name,'number',88,WHITE)
            label=venue
            if i==1 and t>=w('Christmas'): label+='  /  CHRISTMAS'
            c.text(198,y+59,label,'label',31,color)
            # Voice removes hyphens, so Miami and Chicago both match "112".
            spoken = w(k,2 if key=='chi' else 1)
            if t>=spoken or key=='det':
                p=out(t,spoken,.23)
                big(c,y+41,record(key),111+18*p,WHITE,792,219)
            else:
                if key=='chi' and t>=w('road'):
                    for n in range(13):
                        a=614+((n*86+int(9*u)*8)%273)
                        b=y-67+((n*n*29+int(12*u)*7)%135)
                        c.rect(a,b,a+8,b+8,MUTED)
                helmet(c,785,y+7*sin(4*u),5,u,ICE,True)

    def home(self,c,t,u,w):
        header(c,u,'GREEN BAY','Lambeau Field')
        p=out(t,w('Lambeau'),.44)
        big(c,699,say('{} of {}',stat('gb_home_games_left'),stat('gb_games_left')),274,GOLD)
        tag(c,789,'games at home',WHITE,size=55)
        arena(c,1255,u,.15+.85*p)
        for i,key in enumerate(('MIA','CHI','HOU','DET')):
            x=190+i*213
            col=ICE if i==1 else GOLD
            panel(c,x-89,874,178,103,BG,col if t>=w('Three') else LINE)
            big(c,951,key,72,col if t>=w('Three') else MUTED,x)

    def help(self,c,t,u,w):
        header(c,u,'PLAYOFF PATH',say('Step {}',stat('step_help')))
        big(c,681,'Get help',260,GOLD)
        # A signal travels out from Green Bay toward both rival teams.
        helmet(c,512,881+10*sin(3*u),9,u)
        for j,(x,label) in enumerate(((247,'Seattle'),(773,'LA Rams'))):
            for i in range(3):
                q=(u*.9+i/3)%1
                px=mix(510,x,q)
                c.rect(px-8,1030+95*q,px+8,1046+95*q,blend(GOLD,ICE,q))
            panel(c,x-150,1159,300,123,PANEL,ICE if t>=w('need') else LINE)
            big(c,1251,label,83,ICE,x)

    def twist(self,c,t,u,w):
        header(c,u,'NFC WILD CARD','Seattle vs LA')
        versus(c,u,631,'Seahawks','Rams',(WHITE,ICE))
        p=out(t,w('twice'),.34)
        big(c,1090,say('{} games',stat('sea_lar_games_left')),171,blend(WHITE,GOLD,p))
        for x,key,k in ((314,'sea_lar_first','Seattle'),(706,'sea_lar_last','Rams')):
            panel(c,x-170,1126,340,100,PANEL,GOLD if t>=w(k) else LINE)
            big(c,1201,say('Week {}',stat(key)),72,WHITE,x)
        tag(c,1302,say('Final {} weeks',stat('stretch')),MUTED,size=41)

    def duel(self,c,t,u,w):
        header(c,u,say('WEEK {}',stat('sea_lar_first')),'Who loses?')
        versus(c,u,753,'Seattle','LA Rams',(WHITE,ICE))
        plaque(c,1204,'A tie is possible',GOLD,70)

    def line(self,c,t,u,w):
        header(c,u,'GREEN BAY   /   WINS','If they win out')
        a,b=w('runs'),w('11-6')
        q=sat((t-a)/(b-a))
        total=stat('gb_games_left').value
        for i,key in enumerate(('NOW','MIA','CHI','HOU','DET')):
            x=148+181*i
            y=1100-420*i/total
            c.rect(x-2,y,x+2,1190,LINE)
            tag(c,1263,key,WHITE if i<=q*total else MUTED,x,36)
            c.rect(x-13,y-13,x+13,y+13,QUIET)
        for j in range(16):
            f=j/16
            if f>=q: break
            g=min(f+.029,q)
            c.line([(148+724*f,1100-420*f),(148+724*g,1100-420*g)],GOLD,13)
        for i in range(int(q*total)+1):
            x=148+181*i
            y=1100-420*i/total
            c.rect(x-15,y-15,x+15,y+15,GOLD)
        life(c,148+724*q,1100-420*q,6,u)
        big(c,923,record('gb'),109,WHITE,160)
        if t>=w('finish'):
            big(c,598,record('gb_max'),147,GOLD,790,278)
            tag(c,562,'Projected',MUTED,488,43)

    def wins(self,c,t,u,w):
        header(c,u,'CURRENT WINS','Rival losses help')
        teams=[('Seattle','sea',ICE),('LA Rams','lar',ICE),('Packers','gb',GOLD)]
        most=max(stat(k+'_wins').value for _,k,_ in teams)
        for i,(team,key,color) in enumerate(teams):
            y=598+252*i
            s=stat(key+'_wins')
            a=w(('Seattle','Rams','Packers')[i])
            p=out(t,a,.62)
            c.text(96,y,team,'number',98,WHITE)
            c.rect(96,y+40,924,y+118,PANEL)
            c.rect(96,y+40,96+828*p*s.value/most,y+118,color)
            for j in range(1,most):
                x=96+j*828/most
                c.rect(x-4,y+40,x+4,y+118,BG)
            if p:
                big(c,y,s.show(p),132,color,859)
            if a<=t<a+.86:
                cursor(c,484+16*sin(u*9),y-36,10,color)

    def left(self,c,t,u,w):
        header(c,u,'GREEN BAY','Games left')
        gleam(c,510,740,330,u)
        big(c,921,stat('gb_games_left').show(),547+50*out(t,w('four'),.32),GOLD)
        lives(c,u,1076,[True]*stat('gb_games_left').value)
        if t>=w('zero'):
            plaque(c,1243,'Win out',GOLD,79,490)

    def road(self,c,t,u,w):
        header(c,u,'CHRISTMAS','At Chicago')
        bus(c,u)
        plaque(c,1150,say('Bears   {}',record('chi')),ICE,95,560)
        tag(c,1290,'Can Green Bay win on the road?',WHITE,size=43)

    def call(self,c,t,u,w):
        header(c,u,'PACKERS PLAYOFFS','In or out?')
        crest(c,722,u,16)
        life(c,783,560,9,u)
        for i,(x,word) in enumerate(((310,'IN'),(710,'OUT'))):
            panel(c,x-168,1040,336,150,PANEL,GOLD)
            big(c,1152,word,107,WHITE,x)
        if t>=w('Drop'):
            tag(c,1318,'Drop your prediction',GOLD,size=54)
