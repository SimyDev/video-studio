"""The sports channel's house film: a demo of every component, with invented numbers. New videos start from a copy of it.
Format, narration, shots and sound effects live here and nowhere else. Numbers live in data/stats.json."""
from kit import Shot, run
from voice import Voice
from stats import say, stat
from charts import BarRace, ComparisonBars, Headline, LineChart, PlayerCard, RankingTable, Scoreboard, StatCard
from draw import ACCENT, SECOND

TITLE = 'Every chart of the sports channel, with sample data'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']        # the kit, and its music. The film's own look is in look.py
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {}                  # numbers on screen that count nothing, with the reason: {'49ers': 'a team name'}

# One entry per shot, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',   'Who is the best scorer in this made-up league?'),
    ('race',   'Dre Holt led early. But watch the orange bar climb, season after season, until Ace Marlow takes over.'),
    ('table',  'That puts him first, with Miles Okada right behind.'),
    ('player', 'Here is his last season. 28.4 points a game, 7.8 assists, and 6.1 rebounds.'),
    ('versus', 'Okada wins on rebounds, shooting and turnovers. But Marlow has the points and the assists.'),
    ('line',   'And he keeps getting better. 745 points is his best season yet.'),
    ('score',  'So when it counted, North City won it, 118 to 113.'),
    ('lead',   'He leads by 930 points. Every number here is sample data.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said

names = ['Ace Marlow', 'Dre Holt', 'Cole Vance', 'Theo Banks', 'Miles Okada', 'Jonah Reyes', 'Sam Whitlock']
key = {n: n.split()[1].lower() for n in names}
total = lambda n: stat(f'{key[n]}_total')
ranked = sorted(names, key=lambda n: -total(n).value)
pair = lambda what: (stat(f'marlow_{what}'), stat(f'okada_{what}'))

SHOTS = [
    Shot('hook', 0, (StatCard(total('Ace Marlow'), label='Best scorer', at=-.75, context='career points. But whose are they?', context_at=W('hook', 'scorer')),)),
    Shot('race', S('race'), (
        Headline('Career points', 'By season'),
        BarRace({n: stat(f'{key[n]}_career') for n in names}, {'Ace Marlow': ACCENT, 'Dre Holt': SECOND}, top=6, at=S('race') + .5, until=W('race', 'takes')))),
    Shot('table', S('table'), (
        Headline('All-time leaders', 'Career points'),
        RankingTable([(n, total(n)) for n in ranked[:5]], highlight={'Ace Marlow': (ACCENT, W('table', 'first')), 'Miles Okada': (SECOND, W('table', 'Okada'))}, at=S('table') + .1))),
    Shot('player', S('player'), (
        PlayerCard('Ace Marlow', 'North City', 'Guard', [('Points per game', stat('marlow_points')), ('Assists', stat('marlow_assists')), ('Rebounds', stat('marlow_rebounds')), ('Shooting', stat('marlow_shooting'))],
                   times=[W('player', '28.4'), W('player', '7.8'), W('player', '6.1'), W('player', 'rebounds')]),)),
    Shot('versus', S('versus'), (
        Headline('Head to head'),
        ComparisonBars('Ace Marlow', 'Miles Okada', [('Rebounds', *pair('rebounds')), ('Shooting', *pair('shooting')), ('Turnovers', *pair('turnovers')), ('Points', *pair('points')), ('Assists', *pair('assists'))],
                       times=[W('versus', k) for k in ('rebounds', 'shooting', 'turnovers', 'points', 'assists')], low=('Turnovers',), box=(60, 350, 960, 1350)))),
    Shot('line', S('line'), (
        Headline('Getting better'),
        LineChart({'Ace Marlow': stat('marlow_season'), 'Miles Okada': stat('okada_season')}, point=('Ace Marlow', '2025'), point_at=W('line', '745'), unit='Points by season', box=(60, 380, 960, 1350)))),
    Shot('score', S('score'), (
        Headline('North City takes it'),
        Scoreboard('North City', 'Bay Harbor', (stat('north_final'), stat('bay_final')), periods=(stat('north_quarters'), stat('bay_quarters')), pace=.5, score_at=W('score', '118') - .1, box=(60, 370, 960, 1350)))),
    Shot('lead', S('lead'), (StatCard(stat('lead'), label='The lead', at=W('lead', 'leads'), context=say('{} to {}', total('Ace Marlow'), total('Miles Okada')), context_at=W('lead', 'every')),)),
]

SFX = [
    ('pop', .05, dict(gain=.05, pitch=300)), ('tap', W('hook', 'scorer'), dict(gain=.07, pitch=260)),
    *run('click', S('race') + .5, (W('race', 'takes') - S('race') - .5) / 7, 7, gain=.05, pitch=420, up=22), ('chime', W('race', 'takes'), dict(gain=.05)),
    *run('tap', S('table') + .1, .22, 5, gain=.07, pitch=230, up=16),
    *[('pop', W('player', k), dict(gain=.06, pitch=p)) for k, p in (('28.4', 400), ('7.8', 450), ('6.1', 500))],
    *[('click', W('versus', k), dict(gain=.07, pitch=360)) for k in ('rebounds', 'shooting', 'turnovers', 'points', 'assists')],
    ('whoosh', S('line'), dict(dur=1.4, gain=.05)), ('chime', W('line', '745'), dict(gain=.05)),
    ('tap', W('score', '118'), dict(gain=.14, pitch=110)), *run('click', S('score') + .3, .5, 4, gain=.05, pitch=380, up=20),
    ('whoosh', S('lead'), dict(dur=.6, gain=.06)), ('tap', W('lead', '930'), dict(gain=.10, pitch=160)),
]
FINALE = W('lead', 'sample')
