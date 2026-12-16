"""Word-timed sports posters. The printed shapes live in press.py."""
from math import sin, cos
from kit import mix, ease, out, sat, blend
from charts import ComparisonBars
from stats import stat, say
from press import (DARK, PINK, PAPER, SHADE, GREY, WINE, BERRY, surface, bleed, ball,
                   jersey, glove, shine, trails, Plate, tree, vignette)

def big(c,x,y,s,size,ink=PAPER,fit=846,anchor='ms'):
    return c.text(x,y,s.upper(),'number',size,ink,anchor,fit=fit)

def tag(c,x,y,s,size=40,ink=PAPER,fit=830,anchor='ms'):
    return c.text(x,y,s,'label',size,ink,anchor,fit=fit)

def rec(team):
    return say('{}–{}',stat(team+'_wins'),stat(team+'_losses'))

def ribbon(c,y,s,q=1,ink=PINK,wide=830):
    a,b = 510-wide/2,510+wide/2
    c.area([(a-17,y+32),(a+13,y-65),(b+17,y-65),(b-13,y+32)],ink)
    tag(c,510,y,s,46,DARK,wide-56)
    for i in range(2):
        x=a-33-i*21-13*(1-q)
        c.area([(x,y+32),(x+29,y-65),(x+40,y-65),(x+11,y+32)],ink)

def streak(c,y,t,ink=PINK):
    x = 92
    c.rect(x,y,927,y+5,ink)
    for j in range(4):
        a=92+((t*196+j*27)%788)
        c.area([(a,y+13),(a+13,y-9),(a+28,y-9),(a+15,y+13)],ink)

def starburst(c,x,y,k,theta=0,ink=PINK):
    p=Plate(c,x,y,k,theta)
    p.shape(ink,*[(r*cos(i*.314159),r*sin(i*.314159)) for i in range(20) for r in [1 if i%2==0 else .64]])

def catch(c,t,q):
    for flip in [-1,1]:
        x = 510-flip*(415-153*q)
        glove(c,x,1205-105*q,.85,flip*(19-9*q),flip,PAPER,3-4*q)
    ball(c,510,625+193*q,.86+.22*q,-29+36*q)
    for j in (-1,1):
        shine(c,510+j*326,585-j*33,24+9*sin(t*4+j),PINK)

TEAMS = [('sea','Seattle'),('lar','LA Rams'),('gb','Green Bay')]
SLATE = [('miami','Miami','mia','1-12'), ('chicago','Bears','chi','11-2'),
         ('houston','Houston','hou','5-8'), ('detroit','Detroit','det','10-3')]

class Poster:
    def __init__(self,v):
        self.voice=v

    def draw(self,c,t,s):
        n=s.name
        a=s.start
        u=sat((t-a)/(s.end-a))
        def w(word,nth=1):
            return self.voice.said(n,word,nth)
        def on(word,d=.56,nth=1):
            return out(t,w(word,nth),d)
        surface(c,t-a)
        if n=='reach':
            big(c,510,405,'Packers out?',220)
            q=ease(t,w('Packers'),w('right'))
            rise=ease(t,w('but'),w('yet'))
            bx,by=732-q*81+rise*32,611+44*q-4*rise
            trails(c,bx,by,1,-18,ink=WINE)
            glove(c,61+61*rise,1278-92*rise,1.05,32+4*rise,1,PAPER,1.5*rise)
            ball(c,bx,by,.94+u*.11,-39+25*q+11*u)
            shine(c,bx+192,by-113,22+10*sin(t*5))
            big(c,745,1058,say('{}th',stat('gb_nfc_rank')),265,PINK,367)
            tag(c,746,1122,'IN THE NFC',42)
            if t>=w('out'):
                big(c,738,1270+46*(1-on('out')),say('{} game back',stat('gap')),92,PAPER,400)
        elif n=='team':
            tag(c,510,258,'NFC  /  PLAYOFF RACE',40,PINK)
            k=.87+.085*out(t,w('Green'),.68)+.023*u
            y=355+57*(1-out(t,w('Green'),.6))
            jersey(c,y,k)
            big(c,510,y+265*k,'Green Bay',105*k,PAPER,437*k)
            q=on('6-7',.44)
            big(c,510,y+622*k,rec('gb'),395*k*(.91+.09*q),DARK,540*k)
            tag(c,510,y+739*k,say('{}th in the NFC',stat('gb_nfc_rank')),59*k,DARK,505*k)
            if t>=w('9th'): c.rect(325,y+764*k,325+370*on('9th'),y+774*k,PAPER)
        elif n in ('seeds','rams'):
            self.seeds(c,t,n)
        elif n=='final':
            tag(c,510,270,say('WEEK {}   /   NOVEMBER',stat('lar_gb_week')),40,PINK)
            big(c,510,459,'Final score',178)
            q=on('November')
            for j,(team,key) in enumerate([('LA Rams','lar_score_vs_gb'),('Green Bay','gb_score_vs_lar')]):
                y=568+345*j
                x=(1-q)*28*(1-j*2)
                ink=PAPER if j else PINK
                c.area([(89,y+316),(133,y),(932,y),(888,y+316)],ink)
                big(c,170+x,y+211,team,115,DARK,421,'ls')
                if t>=w('and'):
                    big(c,854+x,y+252,stat(key).show(out(t,w('and'),.57)),269,DARK,262,'rs')
                else:
                    big(c,854+x,y+252,'–',269,DARK,262,'rs')
            if t>=w('26-13'):
                shine(c,910,575,64*on('26-13'),PAPER)
        elif n=='tie':
            tag(c,510,260,'WILD CARD',42,PINK)
            big(c,510,417,'Tiebreaker',171)
            q=on('LA')
            ribbon(c,1138,say('Rams   /   {} head-to-head win',stat('lar_gb_h2h_wins')),q,blend(GREY,PAPER,q))
            if t>=w('LA'): big(c,510,1290,'LA gets the edge',96+q*12,PINK)
        elif n=='path':
            tag(c,510,255,'GREEN BAY   /   PLAYOFF PATH',40,PINK)
            big(c,510,505,'Win out',295)
            q=on('Step')
            # Four cuts of ink stack up as the goal comes into focus.
            for i in range(stat('gb_games_left').value):
                h=.1+.9*out(t,mix(w('but'),w('Step'),i/stat('gb_games_left').value),.65)
                x=151+i*93
                c.area([(x,693),(x+72,693),(x+72-92*h,693+471*h),(x-92*h,693+471*h)],PINK if t>=w('win') else BERRY)
            big(c,713,1048,stat('gb_games_left').show(),465+63*on('four'),PAPER,360)
            tag(c,715,1157,'GAMES',62)
            ribbon(c,1290,say('STEP {}',stat('step_win_out')),q,blend(PAPER,PINK,q),454)
        elif n=='miami':
            self.schedule(c,t)
        elif n=='home':
            tag(c,510,254,'GREEN BAY',42,PINK)
            big(c,510,485,'At home',247)
            q=on('Three',.49)
            big(c,510,854,say('{} of {}',stat('gb_home_games_left'),stat('gb_games_left')),336+24*q,PAPER)
            self.flags(c,t-a,on('Lambeau'))
        elif n=='help':
            tag(c,510,245,say('STEP {}',stat('step_help')),48,PINK)
            big(c,510,495,'Get help',271)
            q=ease(t,w('Get'),w('two'))
            r=ease(t,w('First'),w('help',2))
            for side in (-1,1):
                glove(c,510-side*(516-q*176-84*r),1100-62*q,.83,side*(39-8*q-14*r),side,PAPER if side>0 else PINK,2-3*r)
            if t>=w('two'):
                ribbon(c,1284,'Seattle vs LA',on('two'),GREY,512)
        elif n=='twist':
            tag(c,510,254,'THE RUN-IN',41,PINK)
            big(c,510,465,'Seattle vs LA',190)
            q=on('twist',.68)
            big(c,510,959,stat('sea_lar_games_left').show(),503+66*q,PINK)
            for j,side in enumerate([-1,1]):
                u0=on(('Seattle','Rams')[j])
                x=510+side*(347-53*u0)
                ball(c,x,748,.53,side*(56-21*u0))
                big(c,x,998,say('WK {}',stat(('sea_lar_first','sea_lar_last')[j])),95,blend(GREY,PAPER,u0))
            big(c,510,1126,'meetings',137)
            ribbon(c,1288,say('In the final {} weeks',stat('stretch')),on('twice'),blend(PAPER,PINK,on('twice')))
        elif n=='match':
            tag(c,510,274,say('WEEK {}',stat('sea_lar_first')),54,PINK)
            big(c,510,626,'Seattle',317)
            streak(c,796,t-a)
            starburst(c,510,796,131,u*32)
            big(c,510,830,'VS',96,DARK)
            big(c,510,1152,'LA Rams',317)
            tag(c,510,1287,'A tie is possible',55)
        elif n=='sweep':
            self.project(c,t,w)
        elif n=='race':
            self.bars(c,t,w)
        elif n=='left':
            tag(c,510,274,'GREEN BAY',45,PINK)
            big(c,510,910,stat('gb_games_left').show(),692+81*on('four',.42),PINK)
            big(c,510,1141,'Games left',232)
            q=on('zero')
            if q: ribbon(c,1292,'Can they win out?',q,PAPER,670)
            for i in (-1,1):
                for j in range(3):
                    x=510+i*(245+52*j+14*sin(u*3+j))
                    c.area([(x,525),(x+25,525),(x-31,810),(x-56,810)],PAPER)
        elif n=='holiday':
            tag(c,510,257,'PACKERS AT BEARS',45,PINK)
            big(c,510,458,'Christmas',211)
            big(c,510,648,'in Chicago',212,PINK)
            q=on('Christmas',.93)
            for j in range(13):
                tree(c,j*96,1350,1.1+.43*sin(j*7),WINE)
            for j in range(8):
                tree(c,j*162,1350,1.21+.62*cos(j*4),SHADE)
            # A football ornament hangs by its laces.
            g=Plate(c,510,690,1,10*sin(u*7)*(1-.65*u))
            g.line(PAPER,6,(0,0),(0,229))
            g.dot(PAPER,0,201,30)
            ball(c,*g.xy(0,361),1.14,-17+21*q+7*sin(u*7))
            for j in range(7):
                x=102+135*j
                shine(c,x,770+146*(1+sin(j*3.8+u)),12+7*sin(j-u*6),PAPER)
        elif n=='predict':
            big(c,510,414,'Can they do it?',198)
            q=ease(t,w('Can'),self.voice.said(n,'prediction',after=True))
            catch(c,t,q)
            if t>=w('Drop'):
                c.rect(0,1286,1080,1341,DARK)
                ribbon(c,1285,'Drop your prediction',on('Drop'))
        # The print ends above the automatic source and caption baselines.
        c.rect(0,1340,1080,1920,DARK)
        bleed(c,t-a,1)

    def seeds(self,c,t,n):
        w=lambda word:self.voice.said('seeds',word)
        focus=out(t,self.voice.said('rams','Rams'),.56)
        tag(c,510,254,'NFC   /   WILD CARD',44,PINK)
        big(c,510,441,'Last spot',209)
        for j,(key,name) in enumerate(TEAMS):
            y=[663,994,1173][j]
            q=out(t,w('The')+.12*j,.67)
            hot=(1-focus)*out(t,w('Seattle')) if j==0 else focus if j==1 else 0
            x=99+round((1-q)*41)
            ink=blend(PAPER,PINK,hot)
            big(c,x,y,stat(key+'_nfc_rank').show(),131,ink,129,'ls')
            big(c,x+134,y,name,128,ink,418,'ls')
            accent = out(t,w('8-5')) if j==0 else out(t,self.voice.said('rams','6-7')) if j==1 else 0
            big(c,918,y,rec(key),139+10*accent,ink,238,'rs')
            if accent: c.rect(918-accent*180,y+22,918,y+30,ink)
            if j==0 and t>=w('defending'):
                tag(c,x+138,y+67,'Defending champs',39,PAPER,557,'ls')
        a=out(t,w('last'),.78)
        c.rect(88,815,88+a*844,823,PINK)
        if a>.7:
            c.rect(355,781,665,855,DARK)
            tag(c,510,834,'PLAYOFF LINE',34,PINK)
        if t>=w('one'):
            tag(c,510,1295+26*(1-out(t,w('one'))),say('Green Bay is {} game back',stat('gap')),44,PINK)

    def schedule(self,c,t):
        W=self.voice.said
        active=max([i for i,(n,word,*_) in enumerate(SLATE) if t>=W(n,word)] or [0])
        n,word,*_=SLATE[active]
        q=out(t,W(n,word),.51)
        vignette(c,n,t,q)
        if active==1 and t>=W('chicago','Christmas'):
            # A glint above the trees on the spoken holiday.
            v=out(t,W('chicago','Christmas'),.67)
            shine(c,733,302,35*v,PAPER)
        big(c,94,370,'Games',171,PAPER,399,'ls')
        big(c,94,548,'left',210,PINK,394,'ls')
        for j,(n,word,key,record) in enumerate(SLATE):
            y=637+j*169
            c.rect(89,y,928,y+4,SHADE)
            if j>active: continue
            hot=j==active
            if hot:
                c.area([(70,y+157),(102,y+6),(941,y+6),(909,y+157)],PINK)
            ink=DARK if hot else PAPER
            x=116+(1-q)*33 if hot else 116
            name=('Miami','Chicago','Houston','Detroit')[j]
            venue='AWAY' if j==1 else 'HOME'
            big(c,x,y+118,name,104,ink,316,'ls')
            if j==1 and t>=W(n,'Christmas'):
                tag(c,550,y+75,venue,32,ink)
                tag(c,550,y+116,'Christmas',32,ink)
            else: tag(c,550,y+95,venue,33,ink)
            b=out(t,W(n,record),.38)
            big(c,867,y+121,rec(key),110+b*12,ink,205,'rs')

    def flags(self,c,t,q):
        for j in range(6):
            x=65+177*j
            a=Plate(c,x,1360,.94,-15+9*sin(t*2+j))
            h=337+43*sin(j*2.6)+q*58
            a.line(GREY,10,(0,0),(0,-h))
            a.shape(PINK if j%2 else PAPER,(0,-h),(158,-h+41+18*cos(t*3+j)),(0,-h+99))
            a.shape(DARK,(17,-h+18),(27,-h+21),(27,-h+75),(17,-h+78))
        c.rect(125,1199,895,1341,DARK)
        ribbon(c,1278,'Lambeau Field',q,blend(PAPER,PINK,q),619)

    def project(self,c,t,w):
        tag(c,510,253,'GREEN BAY   /   PROJECTED WINS',39,PINK)
        big(c,510,448,'If they win out',176)
        q=ease(t,w('Green'),w('11-6'))
        p=out(t,w('finish'),.46)
        finish=stat('gb_max_wins')
        count=stat('gb_games_left').value
        # Project a win per opponent. Only the supplied endpoints are labelled.
        point=lambda f:(154+713*f,1115-404*f)
        for j,label in enumerate(['Now','MIA','CHI','HOU','DET']):
            f=j/count
            x,y=point(f)
            c.rect(x-2,y,x+2,1188,SHADE)
            tag(c,x,1260,label,39,PAPER if q>=f else GREY)
        for j in range(20):
            if q>j/20: c.line([point(j/20),point(min(q,(j+.55)/20))],PINK,12)
        for j in range(count+1):
            if j/count<=q: c.circle(*point(j/count),16,PAPER)
        c.circle(*point(q),27,PINK)
        c.circle(*point(q),13,PAPER)
        big(c,101,1032,rec('gb'),116,PAPER,240,'ls')
        if t>=w('finish'):
            big(c,929,650,say('{}–{}',finish,stat('gb_max_losses')),152+34*p,PINK,383,'rs')

    def bars(self,c,t,w):
        tag(c,510,250,'NFC   /   WILD CARD',42,PINK)
        big(c,510,450,'Current wins',196)
        top=max(stat(k+'_wins').value for k,_ in TEAMS)
        for j,(key,name) in enumerate(TEAMS):
            at=w(('Seattle','Rams','Packers')[j])
            y=645+221*j
            power=out(t,at,.48)
            grow=out(t,mix(w('and'),w('Seattle'),j/2),.76)
            ink=blend(GREY,PINK if j==2 else PAPER,power)
            val=stat(key+'_wins')
            big(c,93,y,name,111,ink,610,'ls')
            if grow>0: big(c,918,y,val.show(grow),125,ink,165,'rs')
            c.rect(95,y+32,919,y+94,SHADE)
            c.rect(95,y+32,95+824*val.value/top*grow,y+94,ink)
        if t>=w('basically'): tag(c,510,1295,'Rival losses help Green Bay',46,PINK)
