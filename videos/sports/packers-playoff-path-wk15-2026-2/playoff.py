"""Sports-data charts for the NFC wild-card chase. All coordinates are in Canvas units."""
from dataclasses import dataclass
from math import sin, cos, pi
from draw import BG, PANEL, LINE, QUIET, MUTED, INK, ACCENT, SECOND
from kit import blend, ease, out, mix, sat
from stats import say


def big(c, x, y, text, size, color=INK, anchor='ms', fit=850):
    c.text(x, y, text, 'number', size, color, anchor, fit=fit)


def label(c, x, y, text, size=36, color=MUTED, anchor='ms', fit=850):
    c.text(x, y, text, 'label', size, color, anchor, fit=fit)


def chip(c, x, y, text, color=ACCENT, g=1, size=32):
    w = c.measure(text, 'label', size) / 2 + 26
    c.rect(x-w*g, y-34, x+w*g, y+34, color, 9)
    if g > .88:
        label(c, x, y+size*.35, text, size, BG)


def pulse(c, x, y, color, t, cue):
    if t < cue:
        return
    u = (t-cue) % 1.15 / 1.15
    c.circle(x, y, 15+28*u, ring=blend(color, BG, u), width=5)
    c.circle(x, y, 12, color)


def football(c, x, y, radius, angle, color=ACCENT):
    """Pointed ball with white stripes and laces, rotated in the plane of the chart."""
    def pt(u, v):
        return (x+radius*(u*cos(angle)-v*sin(angle)), y+radius*(u*sin(angle)+v*cos(angle)))
    def edge(u):
        return .59*(1-u*u)**.8
    us = [i/40 for i in range(-40, 41)]
    c.area([pt(u, edge(u)) for u in us] + [pt(u, -edge(u)) for u in reversed(us)], color)
    for side in (-1, 1):
        a, b = side*.56, side*.67
        c.area([pt(a, edge(a)), pt(b, edge(b)), pt(b, -edge(b)), pt(a, -edge(a))], INK)
    c.line([pt(-.32, 0), pt(.32, 0)], BG, .045*radius)
    for i in range(-2, 3):
        c.line([pt(.128*i, -.105), pt(.128*i, .105)], BG, .048*radius)


@dataclass
class Header:
    section: str
    title: str

    def draw(self, c, t, shot):
        # The field marker tracks the current shot along the right-hand hash marks.
        x = 80
        label(c, x, 224, self.section.upper(), 33, ACCENT, 'ls', 505)
        q = sat((t-shot.start)/(shot.end-shot.start))
        for i in range(17):
            xx = 610+i*20
            c.rect(xx, 195, xx+4, 226 if i%4 == 0 else 212, QUIET)
        xx = 610+320*q
        c.area([(xx-12, 180), (xx+12, 180), (xx, 196)], ACCENT)
        big(c, x, 355, self.title.upper(), 121, INK, 'ls', 855)
        c.rect(80, 392, 940, 396, LINE)
        c.rect(80, 390, 80+154*out(t, shot.start-.12), 398, ACCENT)


@dataclass
class Opening:
    seed: object
    gap: object
    cut: float
    alive: float
    yet: float

    def draw(self, c, t, shot):
        q = out(t, self.cut, .6)
        label(c, 510, 520, 'PLAYOFF LINE', 30, MUTED)
        for i in range(22):
            x = 83+39*i
            c.rect(x, 558, x+25, 566, blend(LINE, INK, q))
        # Rank sits below the cut even on the thumbnail.
        big(c, 510, 974, say('{}TH', self.seed), 490+32*q, ACCENT)
        big(c, 510, 1100, 'IN THE NFC', 128)
        g = out(t, self.alive, .46)
        if g:
            label(c, 510, 1250+28*(1-g), say('{} game back', self.gap), 60, blend(BG, INK, g))
        h = out(t, self.yet, .42)
        for x in (190, 830):
            c.rect(x-60*h, 1226, x+60*h, 1236, ACCENT, 5)


@dataclass
class TeamRank:
    seed: object
    at: float

    def draw(self, c, t, shot):
        q = out(t, self.at, .48)
        c.rect(128, 1105, 892, 1109, LINE)
        if q:
            c.rect(128, 1145, 128+764*q, 1255, ACCENT, 12)
            if q > .7:
                big(c, 510, 1231, say('{}TH IN THE NFC', self.seed), 88, BG)


@dataclass
class SeedTable:
    rows: list
    gap: object
    line: float
    light: float
    champs: float
    result: float
    lead: float

    def draw(self, c, t, shot):
        for i, (seed, name, rec) in enumerate(self.rows):
            color = (SECOND, INK, ACCENT)[i]
            y = (470, 790, 990)[i]
            q = out(t, shot.start-.26+i*.16, .6)
            focus = out(t, self.light) if not i else 0
            c.rect(80, y, 80+860*q, y+178, blend(PANEL, SECOND, .36*focus), 16)
            if q < .65:
                continue
            big(c, 161, y+130, seed.show(), 116, blend(color, INK, .45*focus))
            c.rect(232, y+28, 235, y+150, QUIET)
            label(c, 270, y+106-28*focus, name, 51, INK, 'ls')
            if not i and t >= self.champs:
                label(c, 270, y+136, 'Defending champs', 32, blend(PANEL, INK, out(t, self.champs)), 'ls')
            h = out(t, self.result) if not i else 0
            big(c, 899, y+127, rec, 104+h*18, INK, 'rs')
        q = out(t, self.line, .6)
        chip(c, 510, 719, 'PLAYOFF LINE', INK, q, 28)
        for x in (80, 680):
            c.rect(x, 716, x+260*q, 722, INK)
        g = out(t, self.lead)
        if g:
            label(c, 510, 1282+32*(1-g), say('Seattle leads by {} game', self.gap), 46, blend(BG, INK, g))


@dataclass
class Rematch:
    la: object
    gb: object
    board: object
    rams: float
    also: float
    month: float
    beat: float

    def draw(self, c, t, shot):
        q = ease(t, self.month-.18, self.month+.18)
        for i, (name, record, col) in enumerate([('LA Rams',self.la,SECOND), ('Green Bay',self.gb,ACCENT)]):
            x = 290+i*440
            y = mix(660, 490, q)
            label(c, x, y, name, mix(48, 32, q), MUTED)
            g = out(t, self.also-.15, .42)
            if g < .94:
                radius = 118*(1-g)
                football(c, x, y+200, radius, -.45+(t-shot.start)*1.5, col)
            if g:
                big(c, x, y+mix(282, 89, q)+20*(1-g), record, mix(262, 90, q), blend(BG, INK, g))
            h = out(t, self.rams-.28+i*.18, .7)
            if q < 1:
                c.rect(x-185*h, y+44, x+185*h, y+54, blend(col, BG, q))
        if t >= self.month+.18:
            self.board.draw(c, t, shot)
            if t < self.board.score_at:
                football(c, 510, 1030, 104, mix(-.65, .3, out(t, self.beat)), INK if t < self.beat else ACCENT)


@dataclass
class Advantage:
    wins: object
    at: float
    top: float

    def draw(self, c, t, shot):
        g = out(t, self.at-.1, .4)
        c.rect(80, 990, 940, 1300, PANEL, 20)
        label(c, 510, 1068, 'HEAD-TO-HEAD WINS', 34)
        if g:
            big(c, 205, 1245, self.wins.show(), 190, blend(PANEL, SECOND, g))
            big(c, 355, 1236, 'LA RAMS', 138, INK, 'ls')
        c.rect(80, 1284, 80+860*out(t, self.top-.08, .35), 1300, SECOND)


@dataclass
class Schedule:
    rows: list
    road: float
    christmas: float

    def draw(self, c, t, shot):
        current = ('miami', 'bears', 'houston', 'detroit').index(shot.name)
        label(c, 110, 485, 'OPPONENT', 30, MUTED, 'ls')
        label(c, 907, 485, 'RECORD', 30, MUTED, 'rs')
        for i, (name, wins, losses, cue, result) in enumerate(self.rows):
            active = i == current
            y = 516+i*202
            c.rect(80, y, 940, y+184, PANEL if i <= current else blend(BG, PANEL, .4), 15)
            if i > current or t < cue-.12:
                for j in range(18):
                    x = 140+j*43
                    c.rect(x, y+75, x+4, y+108, LINE)
                continue
            g = out(t, cue-.12, .5)
            if active:
                c.rect(80, y, 80+860*g, y+184, blend(PANEL, ACCENT, .15), 15)
                c.rect(80, y+14, 90, y+170, ACCENT, 5)
            x = 120+55*(1-g)
            label(c, x, y+80, name, 55, INK, 'ls')
            venue = 'HOME'
            if i == 1:
                venue = 'AWAY' if t >= self.road else ''
                if t >= self.christmas:
                    venue = 'AWAY   /   CHRISTMAS'
            label(c, x, y+140, venue, 31, ACCENT if active else MUTED, 'ls')
            if i == 1 and active:
                h = out(t, self.christmas, 1.12)
                c.rect(120, y+156, 120+315*h, y+161, ACCENT)
            q = out(t, result-.12, .46)
            if q:
                big(c, 903, y+101, say('{}-{}', wins, losses), 98, blend(PANEL, INK, q), 'rs')
                # Wins share the same left-to-right scale on every row.
                c.rect(590, y+130, 900, y+145, QUIET, 6)
                c.rect(590, y+130, 590+310*q*wins.value/(wins.value+losses.value), y+145,
                       ACCENT if active else INK, 6)


@dataclass
class GameCard:
    mode: str
    games: object
    stops: tuple
    first: float
    second: float
    third: float
    home: object = None

    def draw(self, c, t, shot):
        a, b, d = self.first, self.second, self.third
        g, h, k = out(t, a-.08, .5), out(t, b, .55), out(t, d, .5)
        if self.mode == 'path':
            football(c, 510, 565, 145-60*g, -.5+ease(t, shot.start, a)*pi)
            if g:
                label(c, 510, 752, 'STEP 1', 48, blend(BG, MUTED, g))
            big(c, 510, 965, 'WIN OUT', 236+26*h, blend(INK, ACCENT, h))
        elif self.mode == 'home':
            label(c, 510, 563, 'HOME GAMES', 44)
            if g:
                big(c, 510, 936, say('{} OF {}', self.home, self.games), 340+30*h, blend(BG, ACCENT, g))
            else:
                football(c, 510, 812, 180, -.6+ease(t, shot.start, a))
        else:
            label(c, 510, 548, 'GAMES LEFT', 44)
            big(c, 510, 885, self.games.show(), 395+25*g, ACCENT)
            if self.mode == 'left' and h:
                label(c, 510, 989, 'No room for error', 50, blend(BG, INK, h))
            if self.mode == 'christmas':
                label(c, 510, 989, 'The only road game', 50, blend(BG, INK, h))
        for i, name in enumerate(self.stops):
            x = 185+i*216
            y = 1132
            if self.mode == 'path':
                p = ease(t, b-.1, d)*(len(self.stops)+.2)
                fill = sat(p-i)
                text = 'W' if fill > .6 else name
            elif self.mode == 'home':
                fill = out(t, b+.15*i, .58) if i != 1 else 0
                text = name
            elif self.mode == 'christmas':
                fill = h if i == 1 else 0
                text = name
                if i == 1:
                    y -= k*32
            else:
                fill = out(t, b-.1+.13*i, .4)
                text = 'W' if fill > .6 else name
            u = 1 if self.mode == 'christmas' else out(t, shot.start-.25+i*.12, .52)
            c.rect(x-96*u, y-68, x+96*u, y+68, blend(PANEL, ACCENT, fill), 14)
            if u > .6:
                big(c, x, y+25, text, 72, BG if fill > .6 else INK)
        if self.mode == 'path' and k:
            label(c, 510, 1305, say('{} games left', self.games), 48, blend(BG, INK, k))
        elif self.mode == 'home' and k:
            label(c, 510, 1305, 'At Lambeau Field', 46, blend(BG, INK, k))
        elif self.mode == 'christmas' and k:
            pulse(c, 401, 1250, ACCENT, t, d)
        elif self.mode == 'left' and k:
            c.rect(90, 1242, 90+840*k, 1250, ACCENT)


@dataclass
class Help:
    step: float
    route: float
    first: float
    need: float

    def draw(self, c, t, shot):
        q = out(t, self.step, .68)
        c.rect(80, 493, 940, 704, PANEL, 16)
        label(c, 132, 562, 'STEP 1', 32, MUTED, 'ls')
        big(c, 132, 662, 'WIN OUT', 106, INK, 'ls')
        c.rect(80, 740, 940, 1030, blend(PANEL, ACCENT, q), 16)
        label(c, 132, 820, 'STEP 2', 32, blend(MUTED, BG, q), 'ls')
        big(c, 132, 977, 'GET HELP', 174, blend(INK, BG, q), 'ls')
        football(c, 795, mix(597, 888, q), 105, -.44+pi*q, INK if q > .7 else ACCENT)
        p = out(t, self.route, .7)
        c.rect(510-300*p, 1110, 510+300*p, 1116, LINE)
        for x, name, cue in [(295, 'SEATTLE', self.first), (725, 'LA RAMS', self.need)]:
            g = out(t, cue, .45)
            if g:
                big(c, x, 1260+40*(1-g), name, 100, blend(BG, INK, g))


@dataclass
class Meetings:
    count: object
    stretch: object
    first: object
    last: object
    sea: float
    la: float
    twice: float
    weeks: float

    def draw(self, c, t, shot):
        # Two dates remain anchored while the game count comes in on "twice".
        for i, (cue, week, home, away) in enumerate(((self.sea, self.first, 'SEA', 'LAR'),
                                                   (self.la, self.last, 'LAR', 'SEA'))):
            x = 290+i*440
            q = out(t, cue, .54)
            c.rect(x-210, 480, x+210, 864, PANEL, 18)
            c.rect(x-210, 480, x+210, 570, blend(LINE, INK, q), 10)
            label(c, x, 540, say('WEEK {}', week), 37, blend(INK, BG, q))
            if q:
                big(c, x, 701, say('{} at {}', away, home), 91, blend(PANEL, INK, q), fit=378)
                c.rect(x-165*q, 752, x+165*q, 764, SECOND)
                label(c, x, 825, 'Seattle' if not i else 'Los Angeles', 32)
            else:
                football(c, x, 717, 115, (1 if i else -1)*(.48+1.4*(t-shot.start)), SECOND if not i else INK)
        g = out(t, self.twice-.12, .5)
        if g:
            big(c, 510, 1156+42*(1-g), say('{} GAMES', self.count.show(g)), 240, ACCENT)
        h = out(t, self.weeks-.13, .46)
        if h:
            label(c, 510, 1280, say('in the final {} weeks', self.stretch), 48, blend(BG, INK, h))


@dataclass
class Matchup:
    lose: float

    def draw(self, c, t, shot):
        for i, (name, code, color) in enumerate([('LA Rams','LAR',INK), ('Seattle','SEA',SECOND)]):
            x = 287+446*i
            g = out(t, shot.start-.15+i*.1, .58)
            c.rect(x-205, 545, x+205, 1050, PANEL, 16)
            c.rect(x-205, 545, x-205+410*g, 561, color)
            label(c, x, 667, name, 44, INK)
            big(c, x, 913+40*(1-g), code, 202, color)
        chip(c, 510, 837, 'AT', ACCENT, out(t, shot.start+.15), 30)
        if t >= shot.start+.22:
            label(c, 510, 1212, 'Unless they tie', 52, blend(MUTED, INK, out(t, self.lose-.12)))


@dataclass
class Climb:
    now: object
    best: object
    stops: tuple
    run: float
    finish: float

    def draw(self, c, t, shot):
        n = len(self.stops)
        def point(i):
            return mix(152, 869, i/n), mix(1120, 625, i/n)
        progress = ease(t, self.run-.15, self.finish)*n
        x, y = point(progress)
        c.area([(152, 1180), point(0), (x,y), (x,1180)], blend(BG, ACCENT, .15))
        for i, name in enumerate(('NOW', *self.stops)):
            xx, yy = point(i)
            c.rect(90, yy-2, 930, yy+2, LINE)
            c.rect(xx-1, yy, xx+1, 1180, LINE)
            label(c, xx, 1258, name, 33, INK if progress >= i else MUTED)
        for j in range(6*n):
            if j/6 < progress:
                c.line([point(j/6), point(min(progress, (j+.55)/6))], ACCENT, 10)
        for i in range(n+1):
            if i <= progress:
                c.circle(*point(i), 19, ACCENT, INK, 5)
        c.rect(90, 865, 297, 1004, BG, 12)
        big(c, 105, 971, self.now, 114, INK, 'ls')
        c.circle(x, y, 26, INK)
        c.circle(x, y, 16, ACCENT)
        h = out(t, self.finish-.12)
        if h:
            big(c, 910, 573, self.best, 188, blend(BG, ACCENT, h), 'rs')
        label(c, 100, 527, 'TOTAL WINS', 30, MUTED, 'ls')


@dataclass
class WinBars:
    wins: list
    sea: float
    lar: float
    gb: float

    def draw(self, c, t, shot):
        most = max(s.value for s in self.wins)
        for i, (team, s, color, cue) in enumerate(zip(('Seattle','LA Rams','Green Bay'), self.wins,
                                                    (SECOND, INK, ACCENT), (self.sea, self.lar, self.gb))):
            y = 554+232*i
            g = out(t, shot.start-.12+.17*i, .68)
            label(c, 90, y, team, 52, INK, 'ls')
            if g:
                big(c, 916, y+2, s.show(g), 112, color, 'rs')
            c.rect(90, y+42, 930, y+102, PANEL, 8)
            c.rect(90, y+42, 90+840*g*s.value/most, y+102, color, 8)
            chip(c, 658, y-23, 'A loss helps' if i < 2 else 'In the hunt', INK if i < 2 else ACCENT,
                 out(t, cue-.08), 29)
        g = out(t, self.gb)
        if g:
            label(c, 510, 1280, 'A chance to gain ground', 44, blend(BG, INK, g))


@dataclass
class Prediction:
    games: object
    ask: float
    drop: float
    response: float

    def draw(self, c, t, shot):
        q = ease(t, self.ask, self.drop)
        football(c, 510, 673-46*sin(pi*q), 209, -.5+q*pi)
        label(c, 510, 930, say('Packers   /   {} games left', self.games), 46, INK)
        for i, name in enumerate(('IN', 'OUT')):
            x = 290+440*i
            g = out(t, self.drop-.1+i*.12, .46)
            c.rect(x-205, 1014, x+205, 1218, blend(PANEL, (ACCENT,INK)[i], g), 18)
            big(c, x, 1165, name, 142, blend(INK, BG, g))
        h = out(t, self.response)
        if h:
            label(c, 510, 1320, 'Drop your prediction', 42, blend(BG, INK, h))
