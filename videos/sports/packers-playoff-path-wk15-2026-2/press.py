"""Two-ink illustrations built from flat cut shapes on the house canvas."""
from math import sin, cos, radians
from kit import COLORS

PINK, PAPER = COLORS['accent'], '#FFFFFF'
DARK, SHADE, WINE, BERRY = '#100C14', '#261A27', '#641934', '#AA2454'
GREY = '#CAC2CC'

def surface(c, t):
    c.rect(0,0,1080,1920,DARK)
    # A bleed of screen dots at opposite edges. The central type area stays solid.
    bleed(c,t,0)

def bleed(c,t,shift):
    for j in range(22):
        y = j*24
        for i in range(27):
            x = 24*i+12*(j%2)
            r = (1-y/525-x/605)*12 + sin(t*2-i*.3-j*.23)
            if r>1.4:
                c.circle(1080-x if shift else x, 1920-y if shift else y, r, WINE)
    for i in range(3):
        x = 925+i*40+16*sin(t*1.8)
        if not shift: c.area([(x,0),(x+27,0),(x-88,105),(x-115,105)],PINK)
        if shift: c.area([(1080-x,1920),(1053-x,1920),(1141-x,1815),(1168-x,1815)],PINK)

class Plate:
    def __init__(self,c,x,y,scale=1,turn=0,flip=1):
        self.c, self.x, self.y, self.k = c,x,y,scale
        a = radians(turn)
        self.u, self.v, self.flip = scale*cos(a),scale*sin(a),flip
    def xy(self,x,y):
        return self.x+self.u*x*self.flip-self.v*y, self.y+self.v*x*self.flip+self.u*y
    def shape(self,color,*pairs):
        self.c.area([self.xy(x,y) for x,y in pairs],color)
    def line(self,color,w,*pairs):
        self.c.line([self.xy(x,y) for x,y in pairs],color,w*self.k)
    def dot(self,color,x,y,r):
        self.c.circle(*self.xy(x,y),r*self.k,color)

def shine(c,x,y,r,ink=PAPER):
    g=Plate(c,x,y,r)
    g.shape(ink,(0,-1),(.17,-.16),(.83,0),(.17,.16),(0,1),(-.17,.16),(-.83,0),(-.17,-.16))

def trails(c,x,y,k,angle,flip=1,ink=PINK):
    p=Plate(c,x,y,k,angle,flip)
    for a,b,w,h in [(-260,-73,508,16),(-225,-46,636,8),(-280,12,340,29),(-215,67,525,7),(-198,96,292,14)]:
        p.shape(ink,(a,b),(a-36,b+h),(a-w,b+h))

def ball(c,x,y,k,angle,ink=PINK):
    p=Plate(c,x,y,k,angle)
    def arc(v):
        return [(a,v*(1-(a/220)**2)**.78) for a in range(-220,221,10)]
    edge=arc(-134)+arc(134)[::-1]
    p.line(DARK,19,*edge,edge[0])
    p.shape(ink,*edge)
    p.shape(WINE,*arc(65),*arc(134)[::-1])
    p.shape(DARK,*arc(115),*arc(134)[::-1])
    for j in range(5):
        for i in range(-10,11):
            a=i*16+(j%2)*8
            p.dot(DARK,a,(33+j*14)*(1-(a/220)**2)**.78,1.8+j*.67)
    for side in (-1,1):
        a=side
        p.shape(PAPER,(a*154,-68),(a*138,-79),(a*116,-39),(a*109,3),(a*115,37),(a*131,62),(a*152,56),(a*138,24),(a*136,-19))
    p.line(DARK,6,*arc(-25))
    p.line(DARK,19,(-90,-21),(0,-26),(90,-21))
    p.line(PAPER,7,(-90,-22),(0,-27),(90,-22))
    for a in range(-72,73,24):
        y0=-26+(a/36)**2
        for off in [-19,19]: p.dot(DARK,a+off*a*.002,y0+off,10)
        p.line(PAPER,10,(a*.96,y0-19),(a*1.04,y0+19))
    p.shape(PAPER,(-101,-85),(-52,-111),(5,-117),(59,-108),(-20,-105))

def glove(c,x,y,k,angle,flip=1,ink=PAPER,spread=0):
    """Palm facing camera. Each finger pivots at the knuckle as the hands open."""
    p=Plate(c,x,y,k,angle,flip)
    shadow = BERRY if ink==PINK else GREY
    p.shape(DARK,(-97,-42),(97,-42),(132,710),(-156,710))
    p.shape(ink,(-84,0),(80,0),(115,650),(-152,650))
    p.shape(DARK,(-53,130),(52,106),(74,351),(60,211),(34,188),(46,500),(-119,637),(-95,253))
    p.shape(shadow,(-82,117),(-45,125),(-130,414))
    for i,(bx,by,length,wide,rot) in enumerate([(-115,-218,184,28,-28),(-60,-260,224,31,-14),(6,-270,252,32,1),(71,-258,229,32,18),(97,-95,203,41,57)]):
        rot+=spread*(i-2)
        f=Plate(c,*p.xy(bx,by),k,angle+rot*flip,flip)
        w=wide
        tip=-length
        points=[(-w,36),(-w-2,tip*.47),(-w+3,tip+27),(-w+7,tip+12),(-9,tip),(9,tip),(w-5,tip+10),(w,tip+33),(w+2,-48),(w,27)]
        f.line(DARK,11,*points)
        f.shape(ink,*points)
        f.shape(shadow,(w-7,tip+19),(w+1,-53),(w,10),(w-16,-12))
        f.shape(DARK,(-w,tip*.6),(-w+4,tip*.74),(w-3,tip*.66),(w,tip*.57))
        f.shape(DARK,(-w,tip*.34),(w,tip*.27),(-w+5,tip*.28))
        for b in range(3):
            for a in (-1,0,1):
                f.dot(DARK,a*12,tip+21+b*11,3.4)
        f.line(DARK,5,(-w+8,tip*.52),(-w+10,tip*.41))
    p.shape(ink,(-147,-221),(-98,-271),(-29,-281),(95,-260),(112,-175),(135,-119),(126,-74),(81,3),(-78,18),(-134,-105))
    p.shape(DARK,(-146,-220),(-101,-248),(-25,-259),(93,-239),(85,-216),(-26,-232))
    p.shape(DARK,(-127,-200),(-74,-192),(36,-148),(85,-153),(28,-140),(-54,-149))
    p.shape(DARK,(129,-144),(60,-119),(8,-68),(-4,-9),(36,-82))
    p.shape(shadow,(-119,-171),(-80,-128),(-45,-35),(-75,-19),(-129,-121))
    p.shape(DARK,(-113,-149),(-73,-84),(-91,-88),(-58,-14),(-128,-108))
    for j in range(5):
        for i in range(6-j):
            p.dot(DARK,-66+i*15+j*5,-125+j*16,4-j*.4)
    p.shape(DARK,(-110,-25),(103,-44),(106,88),(-96,111))
    p.shape(ink,(-102,-17),(96,-35),(99,76),(-91,96))
    p.shape(DARK,(-99,1),(96,-17),(98,55),(-94,75))
    for i in range(7):
        a=-90+i*24
        p.shape(PINK if ink==PAPER else PAPER,(a,61-i*2.4),(a+18,22-i*2.4),(a+31,21-i*2.4),(a+14,60-i*2.4))

def jersey(c,y,k):
    p=Plate(c,510,y,k)
    for side in (-1,1):
        a=Plate(c,510,y,k,0,side)
        a.shape(PINK,(-1,96),(119,0),(335,63),(386,108),(517,350),(346,454),(320,402),(320,884),(-1,884))
        a.shape(WINE,(120,0),(339,68),(278,68),(151,41),(63,121))
        a.shape(DARK,(340,103),(311,227),(307,310),(278,420),(306,388),(319,620),(320,402),(367,378),(324,361))
        for i in [0,1]:
            d=i*43
            a.shape(PAPER,(325,285+d),(434+d*.51,203+d),(445+d*.51,223+d),(326,311+d))
        a.shape(WINE,(315,465),(302,781),(219,836),(275,775))
        for j in range(9):
            for i in range(7-j//2): a.dot(DARK,308-i*14,81+j*13,4-j*.36)
        a.shape(WINE,(128,869),(291,834),(289,869))
    p.shape(DARK,(-147,-10),(147,-10),(117,67),(0,144),(-117,67))
    p.line(PAPER,13,(-130,12),(-102,56),(0,122),(102,56),(130,12))
    p.shape(DARK,(-255,174),(261,174),(249,290),(-268,290))
    p.line(DARK,5,(-311,827),(310,827))

def palm(c,x,y,k,t):
    p=Plate(c,x,y,k)
    p.shape(DARK,(-43,211),(-11,53),(5,0),(13,0),(9,75),(-10,215))
    for angle in [-120,-75,-34,19,63,102,137]:
        f=Plate(c,x,y,k,angle+sin(t*3+angle)*5)
        f.shape(DARK,(0,3),(-30,-50),(-34,-92),(-26,-80),(-27,-107),(5,-153),(0,-111),(9,-118),(6,-81),(16,-88),(5,-21))
    p.dot(DARK,0,0,18)

def tree(c,x,y,k,ink):
    for i in range(3):
        w=(60+i*25)*k
        a=y+(i-2)*71*k
        c.area([(x-w,a),(x,a-149*k),(x+w,a)],ink)

def vignette(c,team,t,q):
    """Landscapes share a circular sun and a common horizon."""
    x,y=725+90*(1-q),420
    c.circle(x,y,185,PINK)
    if team=='miami':
        for j in range(7): c.rect(x-200,y+14+j*22,x+200,y+18+j*23,DARK)
        palm(c,x+70,y-51,.98,t)
        palm(c,x-110,y+2,.74,t+.3)
    elif team=='chicago':
        for i in range(-3,4):
            tree(c,x+52*i,590,.56+.22*cos(i*4),WINE)
        for i in range(-2,3): tree(c,x+76*i,603,.91+.18*sin(i*2+1),DARK)
        for i in range(17): shine(c,x+148*sin(i*7),y+117*cos(i*3.4),6+6*(.5+.5*sin(i+t*4)))
    elif team=='houston':
        # Rocket crossing the sun
        g=Plate(c,x+44*q,y+50-72*q,1,34)
        g.shape(DARK,(-50,80),(-50,-67),(-34,-130),(0,-193),(34,-130),(50,-67),(50,80))
        g.shape(DARK,(-100,128),(-95,49),(-37,-15),(37,-15),(95,49),(100,128),(0,62))
        g.dot(PAPER,0,-54,28)
        g.dot(DARK,0,-54,19)
        g.shape(PAPER,(-30,89),(0,286+22*sin(t*11)),(30,89))
    else:
        # A wheel in motion
        g=Plate(c,x,y,1,-100*q-t*70)
        g.dot(DARK,0,0,146)
        g.dot(PINK,0,0,118)
        for i in range(9):
            a=Plate(c,x,y,1,-100*q-t*70+i*40)
            a.shape(DARK,(-12,-34),(-25,-104),(32,-104),(10,-34))
        g.dot(DARK,0,0,25)
    c.rect(506,580,1080,630,DARK)
