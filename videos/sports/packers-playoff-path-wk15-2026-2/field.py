"""Flat vector cutouts and routes in field coordinates."""
from math import sin, cos, pi, hypot
from draw import BG, PANEL, INK, ACCENT, LINE, QUIET, MUTED
from kit import mix, sat, blend


def path(c, origin, scale, color, points):
    """Closed contour with line pairs or cubic segments."""
    x, y = origin
    vertices = [points[0]]
    for p in points[1:]:
        if len(p) == 2:
            vertices.append(p)
            continue
        a, b = vertices[-1]
        for i in range(1, 13):
            q = i / 12
            r = 1 - q
            vertices.append(tuple(v*r**3 + 3*p[j]*q*r*r + 3*p[j+2]*r*q*q + p[j+4]*q**3
                                  for j, v in enumerate((a, b))))
    c.area([(x + u*scale, y + v*scale) for u, v in vertices], color)


def ball(c, x, y, size, angle, color=ACCENT):
    def pt(a, b):
        return (x + size*(a*cos(angle) - b*sin(angle)), y + size*(a*sin(angle) + b*cos(angle)))
    def edge(a):
        return .59 * (1 - a*a)**.78
    c.area([pt(i/32, s*edge(i/32)) for s in (-1, 1) for i in range(-32*s, 33*s, s)], color)
    for a in (-.67, .67):
        c.area([pt(i, j*edge(i)) for i,j in [(a-.055,1),(a-.055,-1),(a+.055,-1),(a+.055,1)]], INK)
    c.line([pt(-.37,-.14),pt(.37,-.14)], BG, size*.067)
    for i in range(-2,3):
        c.line([pt(i*.14,-.26),pt(i*.14,-.02)], BG, size*.052)


def runner(c, x, y, k):
    # A runner at full extension, chin down and the ball tucked under the near arm.
    def shape(color, *pts):
        path(c, (x, y), k, color, pts)
    def line(color, w, *pts):
        c.line([(x + a*k, y + b*k) for a,b in pts],color,w*k)
    # Trailing leg and cleat
    shape(BG,(284,347),(330,394),(190,531),(162,540),(53,510),(63,475),(157,475))
    shape(MUTED,(287,353),(313,393),(174,517),(135,510),(162,484))
    shape(INK,(132,476),(160,481),(125,518),(54,504),(56,470))
    shape(QUIET,(44,447),(62,460),(69,490),(54,503),(39,552),(12,574,3,562,9,539),(26,485),(22,462))
    line(INK,6,(17,541),(35,486),(33,463))
    line(ACCENT,7,(85,476),(75,505))
    # Front thigh, calf, foot
    shape(BG,(230,365),(317,313),(369,353),(465,336),(501,332,524,355,513,392),
          (465,489),(374,594),(331,577),(374,492),(411,423),(312,453),(264,448,238,427,230,365))
    shape(INK,(228,368),(308,318),(359,363),(418,350),(445,425),(333,453),(256,467,229,428,228,368))
    shape(MUTED,(250,416),(281,432),(385,408),(419,381),(434,423),(317,452),(287,454,266,443,250,416))
    line(ACCENT,12,(256,383),(306,406),(415,368))
    line(BG,5,(253,398),(303,420),(419,384))
    shape(QUIET,(447,370),(479,350),(508,356),(481,407),(442,439))
    shape(INK,(388,476),(447,511),(378,604),(327,577))
    line(ACCENT,10,(375,505),(427,535))
    line(BG,5,(370,516),(418,545))
    shape(BG,(327,562),(372,584),(382,634),(421,659),(422,677,396,674,378,668),
          (289,612),(291,596),(311,568))
    line(INK,7,(297,601),(388,658),(413,664))
    line(MUTED,5,(339,602),(364,599))
    line(MUTED,5,(349,615),(372,611))
    # Far arm driving back
    shape(BG,(358,139),(236,132),(211,139),(99,228),(70,231),(39,255),(44,268),
          (80,258),(59,279),(85,278),(115,248),(211,207),(252,192),(319,221))
    shape(QUIET,(227,148),(125,222),(179,207),(240,169),(318,182),(325,144))
    shape(INK,(106,223),(70,231),(39,255),(44,268),(80,258),(59,279),(85,278),(115,248))
    line(INK,11,(124,218),(138,241))
    # Pads and jersey
    shape(BG,(217,363),(268,264),(278,200),(302,147),(342,109,391,102,430,134),
          (466,168),(450,235),(336,356),(284,375))
    shape(INK,(220,349),(260,273),(267,206),(275,122,339,102,399,126),(430,153),
          (409,215),(339,301),(312,356),(256,368))
    shape(MUTED,(226,343),(261,280),(276,208),(310,268),(281,294),(311,290),(273,320),(321,310),(306,343))
    shape(BG,(226,335),(304,355),(316,378),(274,367),(211,361))
    shape(INK,(274,188),(290,128,341,123,376,151),(394,199),(336,250),(267,215))
    line(ACCENT,12,(274,193),(344,226))
    line(BG,6,(273,206),(336,237))
    # Neck, helmet shell, aperture and cage
    shape(BG,(354,135),(394,80),(472,109),(449,169),(414,191))
    shape(BG,(384,95),(364,1,499,-24,528,67),(534,94),(510,105),(486,151),(440,156),(425,126),(389,121))
    shape(INK,(385,101),(371,0,501,-18,525,78),(470,80),(448,121),(410,113))
    shape(MUTED,(390,96),(388,62),(410,95),(451,98),(445,118))
    shape(ACCENT,(436,14),(467,10,503,42,509,78),(495,78),(489,54,467,26,436,14))
    c.circle(x+431*k,y+94*k,11*k,BG)
    c.circle(x+431*k,y+94*k,5*k,MUTED)
    line(INK,7,(458,111),(535,108),(521,161),(481,165),(458,111))
    line(INK,6,(473,139),(527,137))
    line(INK,6,(504,112),(498,161))
    # High and tight carry, wrist tape and gloved fingers
    ball(c,x+432*k,y+253*k,89*k,-.46)
    shape(BG,(274,215),(338,242),(331,268),(422,273),(456,255),(469,284),
          (367,325),(305,329),(282,323,275,314,276,291))
    shape(QUIET,(286,231),(326,250),(304,286),(316,306),(294,305))
    line(INK,16,(403,275),(415,304))
    shape(INK,(420,274),(450,245),(483,238),(472,251),(501,243),(497,261),
          (462,287),(433,296))
    line(BG,4,(466,266),(498,253))
    line(BG,4,(473,274),(499,260))


def route(c, pts, q, color=ACCENT, width=12):
    spans = [hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(pts,pts[1:])]
    left = q * sum(spans)
    if left < 1:
        return
    for a,b,length in zip(pts,pts[1:],spans):
        f = sat(left / length)
        x,y = (mix(u,v,f) for u,v in zip(a,b))
        c.line([a,(x,y)],color,width)
        left -= length
        if left <= 0:
            break
    dx,dy = ((v-u)/length for u,v in zip(a,b))
    for sign in (-1,1):
        c.line([(x,y),(x-30*dx+sign*25*dy,y-30*dy-sign*25*dx)],color,width)


def field(c, y, h, offset):
    c.rect(0,y,1080,y+h,PANEL)
    for i in range(-1, 43):
        x = (i - offset%5)*28
        if i%5 == 0:
            c.rect(x,y,x+3,y+h,LINE)
        else:
            for a in [y+28,y+h-46]:
                c.rect(x,a,x+4,a+18,QUIET)


def snow(c, x, y, r, color):
    for i in range(6):
        a = i*pi/3 + pi/6
        def p(d, side=0):
            return (x+r*(d*cos(a)-side*sin(a)),y+r*(d*sin(a)+side*cos(a)))
        c.line([p(0),p(1)], color, r*.1)
        c.line([p(.8,-.24),p(.56),p(.8,.24)],color,r*.1)
