"""Word-timed sports graphics. All layout is in the house Canvas coordinates."""
from dataclasses import dataclass
from math import sin, pi
from draw import ACCENT, BG, INK, LINE, MUTED, PANEL, QUIET, SECOND
from field import ball, field, route, runner, snow
from kit import blend, ease, mix, out, sat
from stats import say, stat

L, R, MID = 90, 936, 513


def big(c, x, y, text, size, color=INK, width=846, align='ls'):
    c.text(x, y, text, 'number', size, color, align, fit=width)


def label(c, x, y, text, size=38, color=MUTED, width=846, align='ls'):
    c.text(x, y, text, 'label', size, color, align, fit=width)


def rec(team):
    return say('{}–{}', stat(team+'_wins'), stat(team+'_losses'))


def stripe(c, x, y, w, h, color, lean=20):
    c.area([(x+lean,y),(x+w+lean,y),(x+w,y+h),(x,y+h)],color)


def heading(c, tag, title, u):
    ball(c, 127, 240, 39, -.47)
    label(c, 189, 253, tag, 36, INK, 600)
    for j in range(8):
        stripe(c, 790+18*j, 221, 9, 36, blend(QUIET, ACCENT, sat(1-abs(j-7*u))), 11)
    if title:
        big(c, L, 425, title, 154)


def footer(c, text, q, y=1272, color=INK):
    if q <= 0:
        return
    c.rect(L,y-62,L+10,y+10,ACCENT)
    label(c,L+38+35*(1-q),y-8,text,51,blend(BG,color,q),770)


def poster(c, u, impulse, end=False):
    # The still cutout tracks forward against a faster moving sideline.
    x = 378 - 23*u - 19*impulse
    stripe(c, x, 486, 850, 630, ACCENT, 216)
    stripe(c, x-34, 486, 19, 630, ACCENT, 216)
    for i in range(12):
        a = x + 23 + i*65
        c.rect(a,1116-(48 if i%4==0 else 20),a+6,1116,INK)
    for i in range(4):
        y = 690 + i*86
        a = x + (1116-y)*.34
        c.rect(max(390,a-40-34*sin(u*6+i)),y,a+250,y+8,INK)
    k = .902 + .034*u
    runner(c, 397+21*u+13*impulse, 477-28*impulse, k)
    if end:
        big(c, L, 734, 'YES', 236, INK, 287)
        big(c, L, 973, 'NO', 236, INK, 230)
        stripe(c, L, 765, 205*impulse+48, 12, ACCENT, 5)
    else:
        big(c,L,936,say('{}',stat('gb_nfc_rank')),548,INK,251)
        big(c,326,664,'TH',139,INK,120)
        label(c,L,1035,'IN THE NFC',44,INK,231)


def stations(c, y, q, mode):
    for i, name in enumerate(('MIA','CHI','HOU','DET')):
        x = 118+i*210
        lit = (mode=='home' and i!=1) or (mode=='road' and i==1) or mode=='all'
        g = out(q,i*.16,.5)
        color = blend(LINE, ACCENT if lit else QUIET, g)
        stripe(c, x-28, y, 186, 17, color, 6)
        big(c,x+64, y+105, name, 82, INK if lit else MUTED, 174,'ms')


@dataclass
class Schedule:
    rows: list
    away: float
    holiday: float
    city: float

    def draw(self,c,t,s):
        u = sat((t-s.start)/(s.end-s.start))
        heading(c, 'GREEN BAY', 'Remaining games', u)
        starts = [r[2] for r in self.rows]
        levels = [out(t,a,.56) for a in starts]
        # Expand the first matchup, then compact it smoothly as the table fills.
        scale = 1 + .58*(1-levels[1]) + .2*(1-levels[2])
        y = 502 + (788 - 200*scale*(1+sum(levels[1:]))) / 2
        for i, (team,name,a,record) in enumerate(self.rows):
            if t < a and i:
                continue
            g = out(t,a-(.15 if i==0 else 0),.48)
            hot = 1-levels[i+1] if i<3 else 1
            top = y + i*200*scale
            row_scale = scale*(.75+.25*g)
            h = 188*row_scale
            c.rect(L,top,R,top+h,blend(PANEL,LINE,hot*.56))
            c.rect(L,top,L+12,top+h,blend(LINE,ACCENT,hot))
            big(c,128,top+97*row_scale,name,102*row_scale,INK,460)
            if team != 'chi' or t >= self.away:
                venue = 'HOME' if team!='chi' else ('AWAY  /  CHRISTMAS' if t>=self.holiday else 'AWAY')
                label(c,132,top+154*row_scale,venue,33*row_scale,INK if team=='chi' else MUTED)
            if team=='chi' and t>=self.holiday:
                snow(c,575,top+92*row_scale,37+10*ease(t,self.holiday,self.city),INK)
            if t >= record:
                p = out(t,record,.38)
                big(c,R-32,top+139*row_scale+15*(1-p),rec(team),137*row_scale,blend(MUTED,INK,p),min(310,250*row_scale),'rs')
            else:
                # An expanding set of yard marks gives way to the opponent's record.
                for j in range(10):
                    z = sat((t-a)/(record-a))
                    c.rect(683+j*21,top+85*row_scale,691+j*21,top+85*row_scale+(47 if j%3==0 else 28),
                           blend(QUIET,ACCENT,sat(z*11-j)))
        # The pip advances on each opponent's name.
        for j in range(4):
            c.rect(L+j*214, 468, L+j*214+203, 476, LINE)
            c.rect(L+j*214, 468, L+j*214+203*levels[j], 476, ACCENT)


@dataclass
class Board:
    name: str
    cues: list

    def draw(self,c,t,s):
        u = sat((t-s.start)/(s.end-s.start))
        getattr(self,self.name)(c,t,s,u,*self.cues)

    def hook(self,c,t,s,u,cut,dead,yet):
        heading(c,'NFC WILD CARD','Packers out?',u)
        poster(c,u,out(t,dead,.7))
        footer(c, say('{} game back',stat('gap')), out(t,cut,.52))
        if t>=yet:
            big(c,R,1280,'Not yet',106,ACCENT,370,'rs')

    def packers(self,c,t,s,u,record,seed):
        heading(c,'NFC NORTH','Green Bay',u)
        field(c,510,478,4*u)
        a = out(t,s.start-.18,.72)
        stripe(c, -100,510,377+38*a,478,ACCENT,140)
        big(c,212,850,'GB',265,BG,242,'ms')
        label(c,464,654,'RECORD',38,INK)
        if t>=record:
            big(c,455,890+30*(1-out(t,record)),rec('gb'),274,INK,460)
        else:
            ball(c,685,790,105,-.5+pi*u)
        g = out(t,seed,.56)
        big(c,L,1213,say('{}th in the NFC',stat('gb_nfc_rank')),126,blend(MUTED,INK,g))
        stripe(c,L,1250,110+730*g,14,ACCENT,6)

    def race(self,c,t,s,u,last,sea,champs,record,gap,la,rams):
        heading(c,'NFC WILD CARD','The last spot',u)
        focus = ease(t,gap,gap+.48)*2 - ease(t,la,la+.4)
        yvals = [616,923,1125]
        for i,(name,team,y) in enumerate(zip(('Seattle','LA Rams','Green Bay'),('sea','lar','gb'),yvals)):
            a = out(t,s.start-.13+i*.08,.65)
            y += 45*(1-a)
            f = sat(1-abs(i-focus))
            clr = ACCENT if i==2 else SECOND
            if i==0:
                f += (1-f)*.48*sin(pi*sat((t-record)/.8))
            c.rect(L,y-99,R,y+95+(55 if i==0 else 0),blend(PANEL,clr,.24*f))
            c.rect(L,y-99,L+12,y+95+(55 if i==0 else 0),blend(LINE,clr,f))
            big(c,134,y+47,stat(team+'_nfc_rank').show(),128,blend(MUTED,clr,f))
            label(c,239,y+18,name,61,INK,375)
            b = (record,rams,gap)[i]
            big(c,R-34,y+43,rec(team),119+13*sin(pi*sat((t-b)/.7)),blend(MUTED,INK,f),236,'rs')
            if i==0 and t>=champs:
                label(c,239,y+101,'Defending champs',38,blend(LINE,INK,out(t,champs,.52)))
        a = out(t,last,.9)
        c.rect(L,790,L+846*a,796,INK)
        if t>=sea:
            c.rect(583,768,R,822,BG)
            label(c,R,805,'PLAYOFF LINE',34,INK,340,'rs')
        if t>=gap:
            footer(c,say('Green Bay trails by {} game',stat('gap')),out(t,gap,.6),1321)

    def final(self,c,t,s,u,month,beat,score):
        heading(c,'NOVEMBER',say('Week {}',stat('lar_gb_week')),u)
        if t<beat:
            for x in (296,727):
                ball(c,x,930,100,-.6+u*2)
        footer(c,'Rams win',out(t,score,.44))

    def edge(self,c,t,s,u,la,top):
        heading(c,'WILD CARD','Tiebreaker',u)
        a = out(t,la,.5)
        c.rect(L,1068,L+846*a,1272,LINE)
        if t>=la:
            label(c,124,1189,'Head-to-head',48,INK,370)
            big(c,R-32,1202,say('{} win for LA',stat('lar_gb_h2h_wins')),90,blend(LINE,INK,a),340,'rs')
            c.rect(L,1260,L+846*out(t,top,.4),1272,SECOND)

    def step(self,c,t,s,u,helping,step,motion,land):
        heading(c,'PACKERS PLAYOFF PATH',None,u)
        g = out(t,step,.48)
        if g:
            big(c,L,445,say('Step {}',stat('step_help' if helping else 'step_win_out')),123,blend(BG,ACCENT,g))
        big(c,L,687+25*(1-g),'Get help' if helping else 'Win out',258,INK)
        field(c,765,370,4*u)
        for x,y in ((146,865),(146,1035),(329,950),(704,950)):
            if x==146:
                c.circle(x,y,28,ring=INK,width=10)
            else:
                for d in (-1,1):
                    c.line([(x-20,y-d*20),(x+20,y+d*20)],MUTED,10)
        p = sat((t-s.start)/(land-s.start))
        if helping:
            route(c,[(188,865),(382,865),(622,1035),(887,1035)],p,INK)
        else:
            route(c,[(188,865),(460,865),(540,790)],p,INK)
        route(c,[(188,1035),(420,1035),(646,865),(887,865)],ease(t,motion,land),ACCENT)
        if helping:
            footer(c,'Seattle and LA',out(t,land,.46))
        else:
            footer(c,say('{} games left',stat('gb_games_left')),out(t,land,.44))

    def path(self,c,t,s,u,path,step,win,four):
        self.step(c,t,s,u,False,step,win,four)

    def help(self,c,t,s,u,help_at,two,playoffs,again):
        self.step(c,t,s,u,True,two,playoffs,again)

    def home(self,c,t,s,u,three,four,field_at):
        heading(c,'GREEN BAY','Home games',u)
        g = out(t,three,.5)
        big(c,L+46,928,stat('gb_home_games_left').show(),520,blend(INK,ACCENT,g),284)
        big(c,402,928,'of',216,MUTED)
        big(c,637,928,stat('gb_games_left').show(),520,INK)
        stations(c,1010,sat((t-three)/(field_at-three)), 'home')
        footer(c,'Lambeau Field',out(t,field_at,.52))

    def rematch(self,c,t,s,u,twist,sea,la,twice,three):
        heading(c,'WILD CARD','Seattle vs LA',u)
        field(c,515,468,4*u)
        big(c,L,903,stat('sea_lar_games_left').show(),445,blend(INK,ACCENT,out(t,twice,.48)))
        big(c,344,770,'games',188,INK,590)
        label(c,352,875,say('in the last {} weeks',stat('stretch')),55,blend(MUTED,INK,out(t,three,.44)),560)
        for i,(key,a) in enumerate((('first',sea),('last',la))):
            if t>=a:
                p = out(t,a,.58)
                x = L+i*436
                c.rect(x,1052,x+410*p,1250,LINE)
                big(c,x+205,1193,say('Week {}',stat('sea_lar_'+key)),107,blend(PANEL,INK,p),380,'ms')
                c.rect(x,1240,x+410*out(t,twice+i*.18,.66),1250,ACCENT)

    def duel(self,c,t,s,u,has,lose):
        heading(c,'SEATTLE VS LA',say('Week {}',stat('sea_lar_first')),u)
        field(c,522,546,3*u)
        g = out(t,s.start-.1,.6)
        for i,(name,city) in enumerate((('Rams','LA'),('Seahawks','SEA'))):
            x = 282+i*469+(1-2*i)*48*(g-1)
            big(c,x,844,city,228,INK,325,'ms')
            label(c,x,945,name,54,MUTED,344,'ms')
        ball(c,MID,775,73,-.6+u*1.1)
        footer(c,'A tie is possible',out(t,has,.42))

    def finish(self,c,t,s,u,runs,finish,record):
        heading(c,'GREEN BAY','If they win out',u)
        p = ease(t,runs,record)
        games = stat('gb_games_left').value
        def point(d):
            return (166+690*d,1090-338*d)
        for i,name in enumerate(('Now','MIA','CHI','HOU','DET')):
            x,y = point(i/games)
            c.rect(x-2,725,x+2,1174,LINE)
            label(c,x,1240,name,41,INK if p>=i/games else MUTED,135,'ms')
        big(c,L,970,rec('gb'),137,INK,214)
        for j in range(games*4):
            a = j/(games*4)
            if p>a:
                c.line([point(a),point(min(p,a+.034))],ACCENT,13)
        for i in range(games+1):
            if p>=i/games:
                c.circle(*point(i/games),21,BG,INK,7)
        c.circle(*point(p),29,ACCENT)
        c.circle(*point(p),12,INK)
        if t>=finish:
            big(c,R,687,say('{}–{}',stat('gb_max_wins'),stat('gb_max_losses')),206,
                blend(LINE,INK,out(t,finish,.36)),446,'rs')

    def wins(self,c,t,s,u,sea,la,gb):
        heading(c,'NFC WILD CARD','Current wins',u)
        teams = [('sea','Seattle',sea),('lar','LA Rams',la),('gb','Green Bay',gb)]
        most = max(stat(code+'_wins').value for code,_,_ in teams)
        for i,(code,name,a) in enumerate(teams):
            y = 630+246*i
            count = stat(code+'_wins')
            clr = SECOND if i!=2 else ACCENT
            g = out(t,a,.62)
            label(c,L,y,name,58,blend(MUTED,INK,g))
            c.rect(L,y+52,R,y+111,PANEL)
            c.rect(L,y+52,L+846*g*count.value/most,y+111,clr)
            if g:
                big(c,R,y+4,count.show(g),127,INK,150,'rs')

    def left(self,c,t,s,u,four,zero):
        heading(c,'GREEN BAY','Games left',u)
        field(c,502,520,4*u)
        big(c,MID,954,stat('gb_games_left').show(),553,blend(INK,ACCENT,out(t,zero,.46)),426,'ms')
        stations(c,1125,out(t,four,1.3),'all')

    def road(self,c,t,s,u,christmas,chi,decide):
        heading(c,'CHRISTMAS DAY','At Chicago',u)
        # A destination marked on the one away game.
        field(c,505,551,3*u)
        for i in range(9):
            x = 100+i*103
            y = 560+((i*172+u*235)%433)
            if 135<x<900 and 638<y<888:
                continue
            snow(c,x,y,14+9*(i%3),QUIET)
        big(c,280,856,'GB',273,INK,250,'ms')
        big(c,712,856,'CHI',273,INK,308,'ms')
        big(c,475,790,'at',91,ACCENT,103,'ms')
        stations(c,1130,out(t,chi,.65),'road')

    def call(self,c,t,s,u,it,drop,prediction):
        heading(c,'GREEN BAY','Playoffs?',u)
        poster(c,u,out(t,drop,.73),True)
        footer(c,'Drop your prediction',out(t,prediction,.54))
