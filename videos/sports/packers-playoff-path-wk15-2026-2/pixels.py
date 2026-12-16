"""Original sprites and stadium scenery. All coordinates are on a local pixel grid."""
from math import pi, sin, cos
from kit import blend
from draw import ACCENT as GOLD, BG, SECOND as ICE, INK as WHITE, MUTED, PANEL, LINE, QUIET

DARK = '#01100F'
TURF = '#094032'


def sky(c, u, winter=False):
    c.rect(0, 0, 1080, 1920, BG)
    for i in range(14):
        y = ((i*148 + round(u*6)*6) % 2072) - 96
        for x, sign in [(0,1), (1080,-1)]:
            for j in range(4):
                a = x + sign*(52 if j==0 else 18)
                c.rect(min(x,a), y+37*j, max(x,a), y+37*j+7, LINE if j==0 else PANEL)
    # A moving strip of turf clear of captions and credits
    for i in range(8):
        y = 1610 + i*48
        c.rect(0,y,1080,y+48,blend(BG,PANEL,i/9))
    for i in range(-1,11):
        x = 510 + (i-5)*122
        c.area([(x,1700),(x+6,1700),(x+6+(x-510)*.65,1920),(x+(x-510)*.65,1920)],LINE)
    for i in range(5):
        f = ((i + u*.64)%5)/5
        c.rect(0,1700+230*f*f,1080,1702+230*f*f+9*f,LINE)
    if winter:
        for i in range(84):
            x = (i*137+int(u*6)*7)%1080
            y = (i*i*35+i*91+int(u*10)*(10+i%7))%1580
            w = 6+i%4*2
            c.rect(x,y,x+w,y+w,QUIET if i%3 else LINE)


def panel(c,x,y,w,h,fill=PANEL,edge=LINE,d=14):
    for a,col in [(0,edge),(5,fill)]:
        c.rect(x+d,y+a,x+w-d,y+h-a,col)
        c.rect(x+a,y+d,x+w-a,y+h-d,col)


def star(c,x,y,s,color=WHITE):
    for i,h in enumerate((1,3,7,3,1)):
        a = x + (i-2.5)*s
        c.rect(a,y-s*h/2,a+s,y+s*h/2,color)


def gleam(c,x,y,rad,u):
    for i in range(10):
        a = i*pi/5 + .14
        f = (u*.76+i*.37)%1
        size = round(10*sin(f*pi)**2)
        if size and abs(sin(a))<.84:
            if rad!=330 and (i==9 or i==1): continue
            c1 = WHITE if i%3 else GOLD
            star(c,x+cos(a)*rad*(.95+.13*f),y+sin(a)*rad*(.70+.12*f),size,c1)


def heart(c,x,y,s,lit=True):
    """A highlight and a deep lower bevel give the life icon its shape."""
    grid = ['..####...####..','.######.######.','##WW###########',
            '#WW############','#W#############','##############+',
            '.############+.','..##########+..','...########+...',
            '....######+....','.....####+.....','......##+......','.......+.......']
    for j,row in enumerate(grid):
        for i,p in enumerate(row):
            if p=='.': continue
            color = {'#':GOLD,'W':WHITE,'+':'#D68E18'}[p] if lit else LINE
            a,b=x+(i-7.5)*s,y+(j-6.5)*s
            c.rect(a,b,a+s,b+s,color)


def helmet(c,x,y,s,u,team=GOLD,flip=False):
    """Side view, with separate shell, chin pad, ear vents, visor and cage."""
    low = blend(team,DARK,.31)
    hi = blend(team,WHITE,.52)
    def pix(a,b,w,h,color):
        l = x + ((18-a-w) if flip else (a-18))*s
        top = y+(b-15)*s
        c.rect(l,top,l+w*s,top+h*s,color)

    shell = [(11,21),(8,24),(6,26),(5,27),(4,28),(3,29),(3,29),(2,30),(2,30),(2,31),
             (1,31),(1,31),(1,32),(1,32),(1,26),(1,21),(1,20),(1,20),(2,20),(2,21),
             (3,21),(3,22),(5,22),(7,23),(9,23),(12,24),(15,24)]
    for j,(a,b) in enumerate(shell):
        pix(a,j,b-a,1,team if j<22 else low)
        if j<18: pix(a,j,1,1,hi if j<10 else low)
        if j>13: pix(b-2,j,2,1,low)
    # Stripe curving over the crown
    for j,i in enumerate([15,17,18,19,20,21,22,23,23,24,24,25,25]):
        pix(i,j,4,1,TURF)
        pix(i+4,j,1,1,WHITE)
    for j,(a,n) in enumerate([(9,6),(7,5),(6,3),(5,2),(4,2),(4,1)]):
        pix(a,j+2,n,1,hi)
    pix(9,2,4,1,WHITE)
    pix(7,3,3,1,WHITE)
    pix(6,4,2,1,WHITE)
    pix(5,6,1,1,WHITE)
    for i in range(3):
        pix(7+i*3,11,2,1,low)
        pix(7+i*3,12,2,1,DARK)
    # Visor, dark padded cut-out and reflected lights
    pix(19,14,12,6,DARK)
    pix(21,15,9,3,LINE)
    pix(19,13,13,1,low)
    pix(19,12,12,1,team)
    pix(20,13,11,1,WHITE)
    for i in range(3):
        pix(23+i,17-i,2,1,MUTED)
        pix(27+i,17-i,1,1,WHITE)
    pix(18,14,2,5,team)
    pix(19,19,7,4,DARK)
    pix(19,19,2,6,team)
    # Rolled edge and ear hole
    pix(10,22,7,1,team)
    pix(13,23,7,1,team)
    pix(16,24,5,1,team)
    pix(11,16,5,3,hi)
    pix(12,15,3,5,hi)
    pix(12,16,3,3,DARK)
    pix(13,16,1,1,QUIET)
    pix(4,19,3,2,WHITE)
    pix(7,20,2,2,WHITE)
    # Face guard and chin strap
    for a,b,w,h in [(17,20,17,2),(32,21,2,6),(25,21,2,7),(22,26,12,2),
                    (19,23,2,3),(21,25,2,2),(30,17,2,4),(29,17,2,1)]:
        pix(a,b,w,h,MUTED)
        pix(a,b,w,1,WHITE)
    pix(16,19,4,4,low)
    pix(17,20,2,2,WHITE)
    pix(22,27,6,2,QUIET)
    pix(24,28,6,1,MUTED)
    # A moving glint on the curved shell
    q = (u*.67)%1
    if q<.42:
        star(c,x+(-1 if not flip else 1)*s*(12-14*q),y-s*(6+13*q),s*.68*sin(pi*q/.42),WHITE)


def arena(c,y,u,lit=1):
    """Two-tier end zone stands and a scoreboard box, seen across the turf."""
    for x in (110,810):
        c.rect(x+45,y-220,x+58,y+10,QUIET)
        panel(c,x-23,y-250,150,95,LINE,QUIET,10)
        for j in range(3):
            for i in range(5):
                a,b=x-12+i*26,y-238+j*24
                c.rect(a,b,a+22,b+19,blend(QUIET,WHITE,lit))
    for x,h,w in ((0,80,1080),(215,152,590),(310,196,400)):
        c.rect(x,y-h,x+w,y+8,PANEL)
        c.rect(x,y-h,x+w,y-h+10,MUTED)
        for i in range(w//34):
            a=x+8+34*i
            c.rect(a,y-h+20,a+24,y-h+39,blend(LINE,GOLD,lit*(.8+.2*sin(i+u*3))))
    for row in range(4):
        for i in range(45):
            a=i*24
            b=y-98+row*25
            color=(QUIET,LINE,WHITE,LINE,GOLD)[(i*7+row*row+i*row+int(u*4))%5]
            c.rect(a,b,a+15,b+12,blend(PANEL,color,.42))
    c.rect(0,y,1080,y+74,TURF)
    c.rect(0,y,1080,y+10,WHITE)
    for i in range(12):
        a=10+i*94
        c.rect(a,y+33,a+9,y+57,QUIET)


def bus(c,u):
    """Team coach on the Chicago road. Skyline, lamp posts and lane marks pass at different speeds."""
    for i in range(14):
        x=(i*98-10*int(u*5))%1372-130
        h=[150,220,180,110,284,163,237][i%7]
        c.rect(x,938-h,x+90,938,PANEL)
        for j in range(h//28):
            for k in range(3):
                a,b=x+10+26*k,950-h+28*j
                c.rect(a,b,a+16,b+14, QUIET if (i+k+j)%4 else LINE)
    x = 765-10*int(u*5)
    for a,h in [(0,309),(42,400),(112,346)]:
        c.rect(x+a,938-h,x+a+64,938,LINE)
        for i in range(4):
            c.rect(x+a+9+i*14,952-h,x+a+14+i*14,938,QUIET)
    for j in (0,1):
        a=x+48+j*48
        c.rect(a,462,a+6,540,MUTED)
        c.rect(a-3,455,a+9,467,GOLD)
    for i in range(3):
        a=(i*510-int(24*u)*14)%1530-236
        c.rect(a,628,a+14,934,QUIET)
        c.rect(a,622,a+100,636,QUIET)
        c.rect(a+58,636,a+103,649,WHITE)
    c.rect(0,925,1080,941,MUTED)
    c.rect(0,941,1080,1033,PANEL)
    for i in range(7):
        a=(i*208-int(u*24)*23)%1456-160
        c.rect(a,983,a+127,995,WHITE)
    x=148+112*(1-(1-min(1,u))**3)+int(8*u)*4
    y=677+round(sin(8*u))*4
    def r(a,b,w,h,col):
        c.rect(x+a,y+b,x+a+w,y+b+h,col)
    r(0,12,558,223,DARK)
    r(15,0,515,16,WHITE)
    r(560,69,21,155,DARK)
    r(40,-18,170,20,MUTED)
    r(252,-18,142,20,MUTED)
    r(8,16,528,108,GOLD)
    r(8,40,536,84,DARK)
    for i in range(7):
        r(19+61*i,47,50,71,QUIET)
        r(19+61*i,47,50,16,MUTED)
        r(22+61*i,92,25,23,LINE)
    r(460,49,80,71,QUIET)
    r(539,66,15,76,QUIET)
    for j in range(4):
        r(507-j*12,54+j*15,22,15,WHITE)
    r(8,127,560,95,GOLD)
    r(8,154,560,16,TURF)
    r(8,192,560,30,'#DE9F1A')
    r(540,172,38,27,WHITE)
    r(523,207,66,18,MUTED)
    for a in (92,455):
        r(a-50,192,100,64,DARK)
        r(a-38,178,76,90,DARK)
        r(a-23,198,46,45,MUTED)
        r(a-14,207,28,28,QUIET)
        r(a-4+int(cos(17*u)*12),216+int(sin(17*u)*12),9,9,WHITE)
    heart(c,x+270,y+164,5)
    for i in range(46):
        a=(i*71-int(u*16)*13)%1080
        b=454+((i**2*31+int(u*15)*(i%5+7))%546)
        c.rect(a,b,a+9,b+9,WHITE)


def football(c,x,y,u):
    # The ball rotates around its long axis, carrying the laces under the far edge.
    for j,width in enumerate((6,9,12,14,16,17,18,19,20,20,20,20,19,18,17,16,14,12,9,6)):
        b=y+12*(j-10)
        c.rect(x-width*12,b,x+width*12,b+12, GOLD if j<15 else '#CD8D16')
        if width>=14:
            for a in (x-12*(width-3),x+12*(width-6)):
                c.rect(a,b,a+36,b+12,WHITE if j<15 else MUTED)
    f=u*4
    if cos(f)>0:
        b=y+round(7*sin(f))*12
        c.rect(x-96,b-6,x+96,b+6,BG)
        h=6+round(cos(f)*2)*12
        for i in range(6):
            a=x+30*i-75
            c.rect(a-7,b-h,a+7,b+h,WHITE)
    for i in range(5):
        a=round(8*((u*1.6+i*.23)%1))*12
        b=y+(i-2)*36
        c.rect(x-330-a,b,x-260-a,b+10,QUIET)
