"""Flat scenery for the three sports graphics packages."""
from math import cos, sin, pi, tau
from kit import blend

PALETTES = {
    'lights': ('#041914','#103A30','#FFCF3F','#A9C9BD'),
    'tickets': ('#1C0F12','#39191B','#FF7139','#E5BFB1'),
    'orbit': ('#080921','#151B3C','#64F3FF','#B3C3E4'),
}


def star(c,x,y,r,color,n=5):
    c.area([(x+cos(i*pi/n-pi/2)*r*(.45 if i%2 else 1),
             y+sin(i*pi/n-pi/2)*r*(.45 if i%2 else 1)) for i in range(n*2)],color)


def stadium(c,t,bg,panel,a,muted):
    # Two banks of floodlights, seen from the field.
    for side in (-1,1):
        def X(u): return u if side < 0 else 1080-u
        c.area([(X(0),0),(X(245),0),(X(590),920),(X(0),630)],'#0A281F')
        for j in range(3):
            c.area([(X(0),0),(X(155-j*42),0),(X(390-j*62),650),(X(0),420)],'#0D3025' if j!=1 else panel)
        for j in range(4):
            for i in range(9):
                x=9+i*29; y=44+j*24-i*6
                c.circle(X(x),y,13,'#506E58')
                c.circle(X(x),y,9,blend('#9CAC82','#FFFFEF',.6+.4*sin(i+j+t*3)))
        for j in range(3):
            y=1035+j*106
            c.area([(X(0),y),(X(550),y+154),(X(550),1310),(X(0),1310)],'#06211D')
            for n in range(4):
                c.line([(X(0),y+15*n),(X(551),y+154+15*n)],panel,8)
            for i in range(54):
                x=10*i
                c.rect(X(x)-3,y+.28*x+68,X(x)+3,y+.28*x+77,muted if (i+j)%5==0 else '#3B6554')
            c.line([(X(0),y+87),(X(550),y+241)],a if j==1 else '#6C9A83',5)
    c.rect(0,1240,1080,1920,bg)
    # Foreshortened hash marks continue below the caption.
    for i in range(-7,8):
        c.line([(540+100*i,1580),(540+165*i,1920)],panel,4)
    for j in range(3):
        y=1590+j*j*58
        c.rect(0,y,1080,y+6,panel)
        for i in range(20):
            c.rect(54*i,y+14,54*i+4,y+35+j*5,panel)
    for i in range(135):
        x=(i*259.1+t*(12+i%8)+20*sin(t+i))%1080
        y=(i*i*17.31+t*(56+11*(i%9)))%1920
        if 1340<y<1570 or (110<x<910 and 150<y<1190): continue
        c.circle(x,y,1.8+i%4,'#82A594' if i%3 else '#EDF4ED')


def ticket(c,t,bg,panel,a,muted):
    # Printed rails, torn edges and a perforated stub.
    for i in range(-8,26):
        x=i*62+(t*35)%62
        c.area([(x,0),(x+29,0),(x-90,171),(x-119,171)],'#723420')
        c.area([(x,1920),(x+29,1920),(x+230,1610),(x+201,1610)],'#45201D')
    c.rect(42,136,978,1340,a)
    c.rect(49,143,971,1333,panel)
    for i in range(27):
        for y in (136,1340): c.circle(55+i*35,y,9,bg)
    for i in range(27):
        x=80+i*33
        c.rect(x,1107,x+18,1111,muted)
    for x in (42,978):
        c.circle(x,1109,33,a)
        c.circle(x,1109,26,bg)
    for i in range(3):
        c.rect(78,186+10*i,208,190+10*i,a)
        c.rect(812,186+10*i,942,190+10*i,a)
    # Vary the print density as the strip feeds.
    for i in range(95):
        x=78+i*9.15
        c.rect(x,1280,x+(3,6,2,4,7,3,2)[i%7],1311,a if abs((i-t*30)%110)<9 else '#99604B')


def polar(x,y,r,u):
    return x+r*cos(u),y+r*sin(u)


def orbit(c,t,bg,panel,a,muted):
    for i in range(8):
        r=466+i*59
        c.circle(510,780,r,ring=panel,width=3)
        u=t*(.38 if i%2 else -.37)+i*2.8
        c.line([polar(510,780,r,u+.018*j) for j in range(14)],'#354B76',4)
        c.circle(*polar(510,780,r,u),6,a)
    for i in range(120):
        u=i*tau/120
        r=448+7*sin(i*.2+t*3)
        c.line([polar(510,780,r,u),polar(510,780,r+14+(i%5==0)*17,u)],
               '#678BB4' if i%5==0 else '#2F426D',4)
    for i in range(65):
        x=(i*203.53)%1080; y=(i*i*101.3)%1920
        if 160<x<860 and 130<y<1580: continue
        star(c,x,y,4+3*sin(i+t*2),muted,4)
    c.rect(0,1345,1080,1575,bg)


def helmet(c,x,y,k,body,trim,bg,flip=False):
    """Plain side-on football helmet with a cutaway for the facemask."""
    def p(u,v): return (x+(-u if flip else u)*k,y+v*k)
    def line(pts,color,w): c.line([p(*pt) for pt in pts],color,w*k)
    def area(pts,color): c.area([p(*pt) for pt in pts],color)
    pts=[(165*cos(i*pi/48),-153*sin(i*pi/48)) for i in range(49)]
    area(pts+[(-154,87),(-111,110),(-54,110),(-9,154),(51,145),(53,110),(19,37),(31,4),(165,0)],body)
    line([(-148,54),(-90,65),(-25,65),(18,125)],trim,13)
    line([(-149,76),(-86,86),(-40,86),(6,138)],trim,5)
    for u,v,r,color in [(-29,6,26,trim),(-29,6,16,bg),(4,65,8,bg),(-89,-66,8,trim),(-60,-81,8,trim)]:
        c.circle(*p(u,v),r*k,color)
    line([(54,26),(176,26),(203,87),(191,133),(112,146),(50,127)],trim,12)
    line([(46,71),(197,71)],trim,11)
    line([(121,29),(134,80),(127,140)],trim,10)
    line([(46,70),(94,131)],trim,10)
    line([(57,-22),(150,-22)],trim,10)
    line([(94,-99),(108,-81)],trim,11)
    line([(66,-119),(76,-113)],trim,11)


BACKDROPS={'lights':stadium,'tickets':ticket,'orbit':orbit}


def ball(c,x,y,k,theta,body,seams):
    """Prolate profile, end stripes and laces."""
    def p(u,v):
        return x+k*(u*cos(theta)-v*sin(theta)),y+k*(v*cos(theta)+u*sin(theta))
    contour=[(i,35*(1-(i/60)**2)) for i in range(-60,61,3)]
    c.area([p(u,v) for u,v in contour]+[p(u,-v) for u,v in reversed(contour)],body)
    for side in (-1,1):
        c.line([p(side*37,v) for v in (-19,19)],seams,7*k)
    c.line([p(-20,0),p(20,0)],seams,4*k)
    for u in range(-15,16,10): c.line([p(u,-7),p(u,7)],seams,4*k)


def snowflake(c,x,y,r,a):
    for i in range(6):
        u=tau*i/6
        c.line([(x,y),polar(x,y,r,u)],a,r*.1)
        for j in (-1,1):
            start=polar(x,y,.53*r,u)
            c.line([start,polar(*start,r*.32,u+j*.83)],a,r*.1)


def chicago(c,t,q,bg,panel,a,muted):
    # From the lake. Two setback towers, trussed facade, twinkling office lights.
    base=1064
    for i,h in enumerate([149,235,94,168,375,520,400,125,209,314,188,422,139,200]):
        x=102+i*58
        y=base-h*(.6+.4*q)
        if i in (5,11):
            for u in (11,40): c.rect(x+u,y-78,x+u+5,y,a)
        c.rect(x,y,x+52,base,panel)
        c.rect(x,y,x+52,y+7,a)
        c.rect(x,y,x+5,base,muted)
        if i==11:
            for j in range(4):
                for k in (-1,1):
                    c.line([(x+26+k*22,y+100*j*(.6+.4*q)),(x+26-k*22,y+100*(j+1)*(.6+.4*q))],a,5)
        else:
            for j in range(int((base-y-18)/24)):
                for k in range(2):
                    u=x+14+k*18; v=y+21+j*24
                    if (i+j+k)%5: c.rect(u,v,u+10,v+10,muted if sin(i*j+k+t*3)<.65 else a)
    c.rect(90,base,930,base+6,a)
    for i in range(22):
        u=110+i*37
        c.rect(u,base+14,u+20+12*sin(i+t*5),base+19,muted)
    for x,y,r in ((172,534,43),(660,575,60),(884,473,30),(256,687,25)):
        snowflake(c,x,y+r*.24*sin(t*2+x),r,a)
