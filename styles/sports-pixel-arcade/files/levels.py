"""Word-driven sports charts on a side-scrolling football field."""
from dataclasses import dataclass
from math import sin, cos, pi
from charts import ComparisonBars
from kit import out, ease, mix, blend, sat
from stats import stat, say
from arcade import (BG, PANEL, LINE, QUIET, MUTED, INK, LIME, LILAC, MILK, BLACK,
                    glint, token, stamp, HELMET, player, night, turf, burst, track, stands, snow, pine)

def title(c,y,msg,size=160,col=INK,x=510,fit=850,anchor='ms'):
    c.text(x,y,msg,'number',size,col,anchor,fit=fit)

def label(c,y,msg,size=46,col=MUTED,x=510,fit=850,anchor='ms'):
    c.text(x,y,msg,'label',size,col,anchor,fit=fit)

def record(team,q=1):
    return say('{}–{}',stat(team+'_wins').show(q),stat(team+'_losses').show(q))

def seed(team):
    return say('{}th',stat(team+'_nfc_rank'))

def rule(c,y,q=1):
    c.rect(90,y,930,y+4,LINE)
    c.rect(90,y,90+840*q,y+5,LIME)

def pointer(c,x,y,p=10,col=LIME):
    for j in range(4):
        c.rect(x+j*p,y-p*(3.5-j),x+(j+1)*p,y+p*(3.5-j),col)

def heading(c,y,s,size=44,col=LIME):
    w=min(c.measure(s,'label',size),650)
    label(c,y,s,size,col,fit=650)
    for sign in [-1,1]:
        x=510+sign*(w/2+54)
        glint(c,x,y-size*.37,16,col)

def comparison(S,W):
    return ComparisonBars('LA Rams','Green Bay',
        [('Wins',stat('lar_wins'),stat('gb_wins')),('Losses',stat('lar_losses'),stat('gb_losses'))],
        colors=(LILAC,LIME),times=[S('tie')-.08,W('tie','two-way')],box=(95,479,925,928))

def platform_jump(c,clock,q,finish=False):
    y=980
    # Gap opens under the runner. The last leap stops before we see the landing.
    stands(c,y,clock,.8)
    a=414+15*q
    b=624+25*q
    turf(c,y,clock,0,a)
    turf(c,y,clock,b,1080)
    c.rect(a,y,b,y+96,BG)
    x=mix(272,782,q)
    jump=119*sin(pi*q)
    if finish or q<.7:
        token(c,806,656+sin(clock*5)*14,10)
    elif q<1:
        burst(c,806,656,(q-.7)/.3)
    player(c,x,y,8,clock,jump=jump if .001<q<.999 else 0)
    if finish and q>.4:
        for j in range(5):
            glint(c,x-136-j*47,y-jump-88+32*sin(clock*6+j),15-j*2,LIME)

@dataclass
class Level:
    name: str
    W: object
    S: object

    def draw(self,c,t,shot):
        clock=t-shot.start
        night(c,clock)
        def word(k,nth=1,after=False): return self.W(self.name,k,nth,after)
        getattr(self,self.name)(c,t,clock,word)

    def gap(self,c,t,u,w):
        heading(c,249,'GREEN BAY')
        title(c,455,'PACKERS OUT?',213)
        q=ease(t,w('but'),w('yet',1)+.06)
        platform_jump(c,u,q)
        title(c,1233,say('{} IN NFC',seed('gb')),193,LIME)
        a=out(t,w('out'))
        if a: label(c,1311+20*(1-a),say('{} game back',stat('gap')),56,blend(BG,INK,a))

    def green(self,c,t,u,w):
        heading(c,265,'NFC NORTH')
        title(c,477,'GREEN BAY',230)
        track(c,1030,u)
        player(c,505,1030,12,u)
        rule(c,1150,out(t,w('is')))
        if t>=w('is'):
            title(c,1311+19*(1-out(t,w('is'),.48)),record('gb'),192,LIME,265)
        if t>=w('9th'):
            title(c,1300+24*(1-out(t,w('9th'))),say('{} IN NFC',seed('gb')),118,INK,712,420)

    def race(self,c,t,u,w):
        heading(c,254,'NFC WILD CARD')
        title(c,439,'THE LAST SPOT',178)
        highlight=ease(t,w('and'),w('Rams'))
        pos=mix(622,905,highlight)
        pointer(c,84+9*sin(6*u),pos,10,LILAC if highlight>.5 else LIME)
        for i,(team,name,y) in enumerate([('sea','Seattle',622),('lar','LA Rams',905),('gb','Green Bay',1104)]):
            g=out(t,self.S('race')-.11+.18*i,.56)
            if not g: continue
            h=max(0,1-abs(pos-y)/190)
            col=LIME if i==2 else blend(INK,LILAC,h)
            c.rect(146,y-76,146+775*g,y+76,blend(PANEL,LINE,.72*h))
            x=206+27*(1-g)
            title(c,y+35,stat(team+'_nfc_rank').show(),101,col,x)
            label(c,y+19,name,56,col,x+73,385,'ls')
            title(c,y+37,record(team),110,col,894,194,'rs')
        if t>=w('defending'):
            g=out(t,w('defending'))
            label(c,766,'Defending champs',39,blend(BG,LILAC,g),515)
        for i in range(25):
            x=84+34*i
            c.rect(x,802,x+24,810,blend(LINE,LIME,out(t,w('spot')+.018*i)))
        rule(c,1234,out(t,w('Just')))
        if t>=w('one'):
            label(c,1315+18*(1-out(t,w('one'))),say('Green Bay trails by {} game',stat('gap')),49,INK)

    def final(self,c,t,u,w):
        heading(c,259,say('WEEK {}   /   FINAL',stat('lar_gb_week')))
        title(c,439,'NOVEMBER',198)
        q=out(t,w('beat'),.68)
        for side,name,key,col in [(-1,'LA Rams','lar',LILAC),(1,'Green Bay','gb',LIME)]:
            x=510+side*216
            label(c,566,name,55,col,x)
            if q:
                title(c,817,stat('lar_score_vs_gb' if key=='lar' else 'gb_score_vs_lar').show(q),291,INK,x)
        track(c,1220,u)
        run=ease(t,w('back'),w('26-13'))
        push=out(t,w('26-13'))
        player(c,188+174*run-58*push,1220,8,u,LILAC,ball=False,still=push>.4)
        player(c,829-184*run+112*push,1220,8,u,LIME,-1,jump=35*sin(push*pi))
        if 0<push<1: burst(c,500,1030,push)

    def tie(self,c,t,u,w):
        heading(c,260,'TIED RECORDS')
        title(c,422,'LA HAS THE EDGE',154)
        a=out(t,w('LA'),.42)
        stamp(c,HELMET,109+26*a,1022,10,LILAC)
        label(c,1097,'Head-to-head',45,MUTED,658)
        if a: title(c,1246,say('{} RAMS WIN',stat('lar_gb_h2h_wins')),142,LILAC,658,461)

    def run(self,c,t,u,w):
        title(c,316,'PLAYOFF PATH',169)
        if t>=w('Step'):
            heading(c,471+24*(1-out(t,w('Step'))),say('STEP {}',stat('step_win_out')),59)
        track(c,992,u)
        player(c,210,992,8,u)
        for j in range(stat('gb_games_left').value):
            x=454+137*j
            g=out(t,w('path')+.14*j)
            token(c,x,782+15*sin(6*u-j),7,False,blend(LINE,LIME,g))
        if t>=w('win'):
            title(c,1255+22*(1-out(t,w('win'))),'WIN OUT',212,LIME)
        if t>=w("That's"):
            label(c,1331,say('{} games',stat('gb_games_left')),48,INK)

    def miami(self,c,t,u,w):
        games=[('miami','Miami','mia','Miami','1-12'),('bears','Bears','chi','Chicago','11-2'),
               ('houston','Houston','hou','Houston','5-8'),('detroit','Detroit','det','Detroit','10-3')]
        times=[self.W(n,k) for n,k,*_ in games]
        active=max([0]+[j for j,a in enumerate(times) if t>=a])
        a=times[active]
        winter=active==1 and t>=self.W('bears','Christmas')
        title(c,323,'PACKERS SCHEDULE',148)
        track(c,694,u,winter)
        enter=out(t,a,.6)
        player(c,220,694,7,u)
        player(c,788+46*(1-enter),694,7,u,LILAC,-1,ball=False)
        c.rect(359,492,661,589,BG)
        if winter:
            title(c,567,'CHRISTMAS',71,LIME)
        elif active==1 and t>=self.W('bears','road'):
            title(c,567,'ON THE ROAD',73)
        else:
            title(c,567,games[active][2],101)
        for j,(n,_,team,name,key) in enumerate(games):
            y=870+132*j
            c.rect(92,y+62,928,y+66,LINE)
            g=out(t,times[j]-.055,.45)
            if not g: continue
            focus=active==j
            col=LIME if focus else INK
            if focus:
                c.rect(91,y-60,91+837*g,y+62,PANEL)
                pointer(c,92+8*sin(u*7),y,8)
            label(c,y+13,'AT' if j==1 else 'VS',36,LILAC if j==1 else MUTED,198)
            label(c,y+20,name,57,col,296+55*(1-g),361,'ls')
            q=out(t,self.W(n,key)-.09,.36)
            if q: title(c,y+35+18*(1-q),record(team),101,col,904,223,'rs')

    def home(self,c,t,u,w):
        heading(c,267,'GREEN BAY')
        title(c,461,'HOME GAMES',192)
        track(c,1260,u)
        for i in range(stat('gb_home_games_left').value):
            jump=max(0,sin((u-i*.21)*6))*46
            player(c,235+i*275,1260,6,u,LIME,jump=jump,ball=False,still=True)
        g=out(t,w('news'),.62)
        if g:
            title(c,751+18*(1-g),say('{} OF {}',stat('gb_home_games_left'),stat('gb_games_left')),321,LIME)
        if t>=w('Lambeau'):
            label(c,853+30*(1-out(t,w('Lambeau'))),'Lambeau Field',65,INK)

    def help(self,c,t,u,w):
        title(c,393,'GET HELP',242)
        if t>=w('step'):
            heading(c,510+26*(1-out(t,w('step'))),say('STEP {}',stat('step_help')))
        track(c,1216,u)
        q=ease(t,w('First'),w('help',2))
        x=mix(223,603,q)
        j=53*sin(q*pi)
        player(c,x,1216,8,u,jump=j)
        p=out(t,w('they'))
        token(c,652,717+7*sin(u*6)-42*sin(p*pi),11,True)
        if p: burst(c,652,719,p,LIME,255)

    def twist(self,c,t,u,w):
        heading(c,278,'THE TWIST')
        title(c,451,'SEATTLE & LA',179)
        q=out(t,w('twist'),.85)
        for d,col in [(1,MILK),(-1,LILAC)]:
            x=510-d*(286-66*q)
            stamp(c,HELMET,x-12*d*12,563+10*sin(5*u+d),12,col,d)
        title(c,711,'VS',78)
        g=out(t,w('play'),.51)
        if g:
            title(c,1035+18*(1-g),say('{} GAMES',stat('sea_lar_games_left')),208,LIME)
            label(c,1130,say('in the last {} weeks',stat('stretch')),53,INK)
        if t>=w('twice'):
            label(c,1280+30*(1-out(t,w('twice'))),say('Weeks {} & {}',stat('sea_lar_first'),stat('sea_lar_last')),61,INK)

    def duel(self,c,t,u,w):
        heading(c,291,say('WEEK {}',stat('sea_lar_first')))
        title(c,512,'SEA   VS   LA',224)
        track(c,1060,u)
        q=ease(t,self.S('duel'),w('lose'))
        for d,col in [(1,MILK),(-1,LILAC)]:
            player(c,510-d*(292-114*q),1060,10,u,col,d,ball=False,still=q==1)
        if q==1: burst(c,510,883,sat((t-w('lose'))/.66),INK)
        label(c,1295,'A tie is possible',65,INK)

    def climb(self,c,t,u,w):
        heading(c,254,'GREEN BAY')
        title(c,445,'IF THEY WIN OUT',159)
        q=sat((t-w('runs'))/(w('finish')-w('runs')))
        a=stat('gb_wins').value
        b=stat('gb_max_wins').value
        n=stat('gb_games_left').value
        def point(x): return 153+706*x,1148-107*(mix(a,b,x)-a)
        for i,label_ in enumerate(('Now','MIA','CHI','HOU','DET')):
            x,y=point(i/n)
            c.rect(x-2,y,x+2,1212,LINE)
            label(c,1295,label_,43,INK,x)
        title(c,997,record('gb'),110,MUTED,182)
        for i in range(20):
            start=i/20
            if start<q: c.line([point(start),point(min(q,start+.026))],LIME,13)
        for i in range(n+1):
            x,y=point(i/n)
            c.rect(x-15,y-15,x+15,y+15,LIME if q>=i/n else QUIET)
        x,y=point(q)
        token(c,x,y,7)
        if t>=w('finish'):
            title(c,635+20*(1-out(t,w('finish'))),record('gb_max'),189,LIME,763,321)

    def chase(self,c,t,u,w):
        heading(c,256,'CURRENT WINS')
        title(c,430,'RIVAL LOSSES HELP',147)
        teams=[('Seattle','sea',MILK),('LA Rams','lar',LILAC),('Green Bay','gb',LIME)]
        most=max(stat(k+'_wins').value for _,k,_ in teams)
        for j,(name,key,col) in enumerate(teams):
            a=w(['Seattle','Rams','Packers'][j])
            y=614+j*266
            label(c,y,name,62,col,96,580,'ls')
            c.rect(96,y+57,922,y+125,PANEL)
            g=out(t,a,.52)
            h=stat(key+'_wins')
            if g:
                title(c,y+12,h.show(g),144,col,913,200,'rs')
                x=96+826*g*h.value/most
                c.rect(96,y+57,x,y+125,col)
                for i in range(1,most):
                    z=96+826*i/most
                    c.rect(z-5,y+57,z+5,y+125,BG)
                if j==2 and g==1: glint(c,x-46,y-32,18,LIME)

    def left(self,c,t,u,w):
        heading(c,267,'GREEN BAY')
        title(c,679,stat('gb_games_left').show(),446+46*out(t,w('got')),LIME)
        title(c,862,'GAMES LEFT',184)
        for j in range(stat('gb_games_left').value):
            g=out(t,w('four')+j*.17)
            token(c,212+j*200,1078+sin(5*u-j)*14,11,False,blend(LINE,LIME,g))
        if t>=w('zero'):
            label(c,1300,'Can they sweep?',58,INK)

    def winter(self,c,t,u,w):
        heading(c,288,'CHRISTMAS')
        title(c,530,'AT CHICAGO',215)
        track(c,1220,u,True)
        player(c,212+u*29,1220,9,u)
        player(c,799-u*29,1220,9,u,LILAC,-1,ball=False)
        token(c,510,759+sin(u*4)*12,8)

    def call(self,c,t,u,w):
        heading(c,256,'PACKERS')
        title(c,457,'IN OR OUT?',225)
        q=ease(t,w('they'),w('prediction',after=True))
        platform_jump(c,u,.63*q,True)
        if t>=w('Drop'):
            title(c,1250+30*(1-out(t,w('Drop'))),'YOUR PICK?',186,LIME)
