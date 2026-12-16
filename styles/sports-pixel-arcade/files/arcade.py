"""Original pixel art for the run. LIME is the accent color and LILAC the second one, whatever those are in this film. Positions are in house Canvas coordinates."""
from functools import lru_cache
from itertools import groupby
from math import sin, cos, tau
from draw import BG, PANEL, LINE, QUIET, MUTED, INK, ACCENT as LIME, SECOND as LILAC
from kit import blend, sat
# Shades of the film's palette (COLORS in film.py), so a film in other colors needs no change here.
BLACK=blend(BG,'#000000',.45)
SHADE=blend(BG,PANEL,.75)
MILK=blend(INK,MUTED,.5)
# The visor faces right. d is deep uniform colour, s is the half-tone.
HELMET = """
......kkkkkkkk
....kkwwwwwwwwkk
...kwwooooooowwok
..kwoooooooowwoook
.kwooooooooowwooo sk
.kooooooooowwoooosk
kooooooooowwooooossk
koooooooooooooookkkkkk
koooooooskkkkkkkkwwwwwk
ksoooooskkkkkkwwkkkkkk
kssooooskwwkkwkkkkkkw kk
.kssodsokkkkkkkkddddkkwk
.kssdkssoookkkkkkkkkkkkk
..kssdsssoookdkkwwwwkkwk
...kdsssooskwwkkkkkkkkwk
....kkdddsksskwkkddddkwk
......kkkkkddk w w w w w wk
..........kkkkkkkkkkkkk
""".replace(' ','')
TORSO = """
.......kkkkkkkkkkk
....kkkoooowwdooookk
...kwooosssswwdsooook
..kwoodddddddwwddsook
..koodkkkdddddwwwdssk
..ksskwowkdddddddddkk
...kkowowkddwddwwddk
....koowskddwddwwdsk
....kssskdddwddwwdsk
....kkskddddddddsskk
....kdssddddddddsk
...kwwwwwwwwwwwwk
...ksssssskwkkssk
....kkkkkkkkkkkk
"""
CARRY = """
.........kkkkkk
.......kkwwdddwkk
...kkkkdwddwwdddwk
..kwwwkddddddwwdddk
.kwoookdwdddddddddk
.ksoookddwddkkddddk
.ksssskddddkwwkkkk
..kwwwwkkkkwwwwk
...ksswwwwwwssk
....kksssssskk
......kkkkkk
"""
STAR = """
.......w
......wow
......wow
.....wooow
.....wooow
wwwwwooooowwwww
.wooooooooooos
..woowooooss.
...wooooooss
....oooooos
...wooooooss
...woooososs
...woos..oss
..wos......ss
..s.........s
"""
BOX = """
...wwwwwwwwwwwwww...
..woooooooooooooos..
.woooooooooooooooos.
woooooookkkkooooooos
wooooookkkkkkkooooos
woooookkkoookkkoooos
woooookkkoookkkoooos
woooooooooookkkoooos
woooooooooookkkoooos
wooooooooookkkooooos
wooooooookkkkoooooos
wooooooookkkooooooos
woooooooooooooooooos
wooooooookkkooooooos
.wooooookkkkoooooos.
..woooooooooooooos..
...sssssoooosssss...
......wooos.........
.....woos...........
....ws..............
"""
@lru_cache(None)
def runs(pattern):
    spans=[]
    for j,row in enumerate(pattern.strip().splitlines()):
        i=0
        for k,g in groupby(row):
            l=len(list(g))
            if k!='.': spans.append((i,j,i+l,k))
            i+=l
    return spans

def ink(col):
    return dict(o=col,w=INK,k=BLACK,s=blend(col,BLACK,.31),d=blend(col,BLACK,.63))

def stamp(c,pattern,x,y,p,col=LIME,flip=1):
    colors=ink(col)
    for i,j,r,k in runs(pattern):
        a,b=(i,r) if flip>0 else (-r,-i)
        c.rect(x+a*p,y+j*p,x+b*p,y+(j+1)*p,colors[k])

def token(c,x,y,p,box=False,col=LIME):
    n=10 if box else 7.5
    stamp(c,BOX if box else STAR,x-n*p,y-n*p,p,col)

def burst(c,x,y,q,col=LIME,span=160):
    for j in range(13):
        a=j*tau/13
        r=(.4+.6*q)*span*(1.2 if j%2 else .85)
        w=16*(1-q)
        px=x+r*cos(a)
        py=y+r*sin(a)+45*q*q
        c.rect(px-w,py-w,px+w,py+w,col if j%2 else INK)

def player(c,x,floor,p,clock,col=LIME,d=1,jump=0,ball=True,still=False):
    """A planted foot travels backwards while the opposite knee folds forward."""
    phase=int(clock*16)%8
    if still: phase=2
    # coordinates relative to hip, in pixels
    feet=[(6,4,10,9),(5,5,5,11),(2,6,0,12),(0,5,-6,11),
          (-3,5,-10,9),(-3,4,-10,4),(0,4,-7,6),(4,3,0,7)]
    if jump>0: phase=0
    bob=[2,1,0,1][phase%4] if not still else int(sin(clock*6)>.3)
    y=floor-(14+bob)*p-jump
    def block(a,b,w,h,color):
        X=x+(a if d>0 else -(a+w))*p
        c.rect(X,y+b*p,X+w*p,y+(b+h)*p,color)
    def link(a,b,w,color):
        m=max(abs(b[0]-a[0]),abs(b[1]-a[1]),1)
        for i in range(m+1):
            block(round(a[0]+(b[0]-a[0])*i/m)-w//2,round(a[1]+(b[1]-a[1])*i/m)-w//2,w,w,color)
    for far in (True,False):
        knee,h,toe,v=feet[(phase+4*far)%8]
        if still: knee,h,toe,v=(-5,5,-7,11) if far else (6,5,7,11)
        if jump>0: knee,h,toe,v=(-5,4,-11,3) if far else (8,0,10,6)
        hip=(-3 if far else 1,0)
        a,b=(knee,h),(toe,v-2)
        sock=QUIET if far else MILK
        link(hip,a,8,BLACK)
        link(a,b,6,BLACK)
        block(toe-3,v-2,10,5,BLACK)
        link(a,b,4,sock)
        link(hip,a,6,blend(col,BLACK,.35) if far else col)
        block(knee-2,h-1,5,2,sock)
        block(toe-2,v-1,7,2,sock)
        block(toe+1,v,5,1,col)
    # Far glove pumps with the front leg.
    swing=round(4*cos(phase*tau/8))
    elbow=(8-swing,-4)
    fist=(13-swing,-8+swing)
    if jump: elbow,fist=(10,-9),(14,-16)
    for w,color in [(7,BLACK),(5,ink(col)['s'])]:
        link((4,-9),elbow,w,color)
        link(elbow,fist,w,color)
    block(fist[0]-2,fist[1]-2,5,4,MILK)
    stamp(c,TORSO,x-11*d*p,y-12*p,p,col,d)
    stamp(c,HELMET,x-7*d*p,y-28*p,p,col,d)
    if ball:
        stamp(c,CARRY,x-9*d*p,y-11*p,p,col,d)
    else:
        elbow=(-8+swing,-4)
        fist=(-10+swing,-8-swing)
        for w,color in [(7,BLACK),(5,col)]:
            link((-4,-9),elbow,w,color)
            link(elbow,fist,w,color)
        block(fist[0]-2,fist[1]-2,5,5,INK)

def glint(c,x,y,w,col):
    c.rect(x-w,y-3,x+w,y+3,col)
    c.rect(x-3,y-w,x+3,y+w,col)
    c.rect(x-6,y-6,x+6,y+6,col)

def night(c,clock):
    c.rect(0,0,1080,1920,BG)
    for i in range(62):
        x=(i*593-12*clock)%1080
        y=(i*89+i*i*23)%1350
        q=.5+.5*sin(clock*3+i*19)
        if 160<y<530 and 70<x<950: continue
        if i%6: c.rect(x,y,x+6,y+6,blend(SHADE,LINE,q))
        else: glint(c,x,y,6+6*q,blend(PANEL,QUIET,q))

def snow(c,floor,clock):
    for i in range(72):
        x=(i*587-52*clock)%1080
        y=floor-((i*147-clock*(75+i%3*49))%min(520,floor-370))
        w=5+4*(i%3)
        if i%13==0: glint(c,x,y,15,MILK)
        else: c.rect(x,y,x+w,y+w,MUTED if i%3==2 else QUIET)

def pine(c,x,y,p):
    c.rect(x-p,y-6*p,x+p,y,QUIET)
    for j in range(3):
        for k in range(7-j):
            w=(k+1)*p
            top=y-(9+j*4-k)*p
            c.rect(x-w,top,x+w,top+p,MILK if k<2 else LINE)
            if k>=2:
                c.rect(x-w,top,x,top+p,QUIET)
                a=x+(k%3-1)*k*p*.64
                c.rect(a,top,a+p,top+p,LIME)
    glint(c,x,y-18*p,p*1.6,LIME)

def stands(c,floor,clock,height=1,festive=False):
    """Two planes of scrolling spectators, with a traveling wave."""
    for row in range(round(height*5)):
        for i in range(-1,26):
            x=44*i-(clock*40+row*17)%44
            y=floor-row*32-36
            c.rect(x,y-15,x+44,y+18,SHADE)
            a=sin(x/120-clock*4+row*.52)
            f=[LINE,QUIET,LINE,PANEL,MUTED if row%3==0 else QUIET][(i*i+row*7)%5]
            if a>.6: f=blend(f,LIME if not festive else MILK,.45)
            y-=round(6*a)
            c.rect(x+10,y,x+36,y+19,f)
            c.rect(x+15,y-15,x+30,y-2,f)
            if a>.4:
                for k in (4,35): c.rect(x+k,y-11,x+k+6,y+7,f)
    if festive:
        for x in range(-1,5):
            pine(c,(x*287-clock*55)%1435-150,floor,12 if x%2 else 16)
        snow(c,floor,clock)

def turf(c,y,clock,left=0,right=1080):
    c.rect(left,y,right,y+95,SHADE)
    c.rect(left,y,right,y+12,LIME)
    c.rect(left,y+12,right,y+21,blend(LIME,BLACK,.45))
    c.rect(left,y+21,right,y+58,LINE)
    for i in range(24):
        x=left+49*i-int(clock*285)%49
        c.rect(max(x,left),y+21,min(x+9,right),y+42,MILK)
        c.rect(max(x+13,left),y+58,min(x+38,right),y+72,PANEL)
    for x in (left,right-16):
        if 0<x<1064: c.rect(x,y+12,x+16,y+94,QUIET)

def track(c,y,clock,winter=False):
    stands(c,y,clock,1,winter)
    turf(c,y,clock)
