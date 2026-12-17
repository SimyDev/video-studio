"""Is this the best Timberwolves team in history? Version 2: started over with a new look, from the owner's script file, row by row.
Format, narration, shots and sound effects live here and nowhere else. Numbers live in data/stats.json."""
from kit import COLORS, Shot, run

# v2 look: the owner asked for new colours. Team colours are allowed in sports-data: Wolves aurora green and lake blue on a
# dark pine background. Set before charts.py and draw.py read the palette, so captions, source line and canvas follow.
COLORS.update({'background': '#08120D', 'panel': '#13241B', 'line': '#22382B', 'quiet': '#4E6657',
               'muted': '#A9BBAF', 'ink': '#FFFFFF', 'accent': '#78BE20', 'second': '#4FA3E0'})

from voice import Voice                                                     # noqa: E402
from stats import say, stat                                                 # noqa: E402
from draw import ACCENT, MUTED, SECOND                                      # noqa: E402
from wolves import CX, Columns, Court, Duel, Games, Head, Note, Pace, Rank, Record, Timeline, Title, Who   # noqa: E402

TITLE = 'Is this the best Timberwolves team in history?'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {                   # numbers on screen that count nothing, with the reason
    '2026-27': 'a season, not a count', '2003-04': 'a season, not a count', '2023-24': 'a season, not a count',
    '2004': 'a year, not a count', '2024': 'a year, not a count',
    '82-game': 'the length of an NBA regular season', 'Game 82': 'the last game of an NBA regular season', 'of 82': 'the length of an NBA regular season',
    'double figures': '10 or more points a game, a basketball term',
}

# One entry per shot, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',    "Is this the best team ever? Data shows that they're insane, and here's the thing. They've been playing without their best player for the majority of the season so far."),
    ('record',  "Minnesota is 27. That's a 74% win rate."),
    ('pace',    "And if they keep this up for the rest of the season, they'll get about 61 wins."),
    ('wins',    "And that, my friends, would be a franchise record. I mean, before this Minnesota Timberwolves team, there was the Kevin Garnett MVP season in 2004. They had won 58 games and made the conference final. In 2024, the Timberwolves team won 56 games"),
    ('finals',  "and made it there, too. They went back to back like the cover of Lethal Weapon. Back to back like they're Jordan, 96-97."),
    ('defense', "And it's not by luck. Their defense is number one in the entire NBA."),
    ('margin',  "They're beating teams by 8.8 points a game. The 2004 team only won by a difference of 5.4."),
    ('d2024',   "The 2024 team also had the league's best defense, winning by an entire 6.5 points per game."),
    ('best',    "No Wolves team has ever finished a season with a margin that big."),
    ('edwards', "Now, here's the crazy part. Anthony Edwards has played only four games this season. He hasn't been on the court since October 26 after his knee surgery."),
    ('without', "And since then, the Wolves are 17 and 6."),
    ('depth',   "This Minnesota team is hella deep. They've got people like Ayo, Lamello,"),
    ('scorers', "Jada McDaniels with a career high of 34, and like it or not, Rudy Gobert is still an elite paint deterrent."),
    ('sample',  "Of course, it's only December, and 27 games are a small sample."),
    ('end',     "But if they keep this up and Anthony Edwards comes back, this team is going to be scary. So, is this the best Minnesota Timberwolves team ever? Or is it too early to tell? Tell me in the comments."),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said

NOW, Y04, Y24 = '2026-27', '2003-04', '2023-24'
SEASON = 82                     # games in an NBA regular season
GAMES = round(stat('wolves_2027_games').value)
PAST = SECOND                   # this season is green, the old Wolves teams are blue
margins = lambda times: [(NOW, stat('wolves_2027_point_diff'), ACCENT, times[0]), (Y04, stat('wolves_2004_point_diff'), PAST, times[1]),
                         (Y24, stat('wolves_2024_point_diff'), PAST, times[2])]
scorers = [('Dosunmu', 'dosunmu_2027_ppg_exact'), ('Ball', 'ball_2027_ppg_exact'), ('McDaniels', 'mcdaniels_2027_ppg'),
           ('Kuminga', 'kuminga_2027_ppg'), ('Shannon', 'shannon_2027_ppg'), ('Hyland', 'hyland_2027_ppg')]
grid = (60, 950, 960, 1250)     # the 27 games, in the Edwards shots
C = Court()

SHOTS = [
    # 1 Hook: the question, centred, on frame one
    Shot('hook', 0, (C, Title(['Best', 'Wolves team', 'ever?'], small='Minnesota Timberwolves', at=-.75, y=520,
                              lines=[('Data says: insane.', W('hook', 'insane')), ('Most of the season without their best player.', W('hook', 'without'))]),)),
    # 2 Record over a ring that fills to the win rate
    Shot('record', S('record'), (C, Record(say('{}-{}', stat('wolves_2027_wins'), stat('wolves_2027_losses')), 'Record, 2026-27', stat('wolves_2027_win_pct'), 'win rate',
                                           at=S('record') + .1, ring_at=W('record', '74%')),)),
    # 3 The pace: one segment per game, the rest of the season fills in while the count runs up to 61
    Shot('pace', S('pace'), (C, Pace(stat('wolves_2027_wins'), stat('wolves_2027_games'), stat('wolves_2027_win_pace'), SEASON, 'Wins on an 82-game pace',
                                     at=W('pace', 'keep')),)),
    # 4 Franchise record: three seasons as columns, this season's solid so far and light for the pace
    Shot('wins', S('wins'), (C, Head('Franchise record?', 'Wins in a season'),
                             Columns([((NOW, 'on pace'), stat('wolves_2027_win_pace'), ACCENT, S('wins') + .3), ((Y04, ''), stat('wolves_2004_wins'), PAST, W('wins', '58') - .3),
                                      ((Y24, ''), stat('wolves_2024_wins'), PAST, W('wins', '56') - .3)], part=(0, stat('wolves_2027_wins'))))),
    # 5 Conference finals on a timeline
    Shot('finals', S('finals'), (C, Head('Conference finals', 'Made it in 2004 and 2024'),
                                 Timeline([('2004', 0, 'CONF. FINALS', PAST, S('finals') + .1), ('2024', .55, 'CONF. FINALS', PAST, S('finals') + .5),
                                           ('NOW', 1, '?', ACCENT, W('finals', 'back'))], at=S('finals')))),
    # 6 Defense (plan: a top-5 table. Only the Wolves' rating is in the data, so the rank in a ring)
    Shot('defense', S('defense'), (C, Rank(stat('wolves_2027_drtg_rank'), 'Defense, NBA rank', say('Defensive rating {}', stat('wolves_2027_drtg')),
                                           at=W('defense', 'number'), context_at=W('defense', 'NBA')),)),
    # 7 Point differential: this season and 2003-04, 2023-24 waits
    Shot('margin', S('margin'), (C, Head('Winning by', 'Points per game, on average'), Columns(margins([W('margin', '8.8') - .2, W('margin', '5.4') - .3, None])))),
    # 8 The 2023-24 defense, in the old teams' blue
    Shot('d2024', S('d2024'), (C, Rank(stat('wolves_2024_drtg_rank'), f'Defense, NBA rank, {Y24}', say('Won by {} points a game', stat('wolves_2024_point_diff')),
                                       color=PAST, at=W('d2024', 'best') - .2, context_at=W('d2024', '6.5')),)),
    # 9 All three margins, this season lit
    Shot('best', S('best'), (C, Head('Bigger than both', 'Points per game, on average'), Columns(margins([S('best') - 3] * 3), lit=(0, S('best') + .3)))),
    # 10 Edwards: four games of 27, then nothing since Oct 26
    Shot('edwards', S('edwards'), (C, Who('Anthony Edwards', 'Minnesota · Guard', [('Games played', stat('edwards_2027_games'), W('edwards', 'four')),
                                                                                    ('Last game', stat('edwards_last_game'), W('edwards', 'October'))]),
                                   Games(GAMES, [(1, 4, ACCENT, W('edwards', 'four') - .1)], box=grid),
                                   Note('With Edwards', 60, 1300, W('edwards', 'four'), ACCENT, 34, 'ls'))),
    # 11 Without him: the other 23 games light up, and the record
    Shot('without', S('without'), (C, Note('Without Edwards', CX, 320, S('without'), MUTED, 46),
                                   Note(say('{}-{}', stat('wolves_since_edwards_wins'), stat('wolves_since_edwards_losses')), CX, 680, W('without', '17') - .2, '#FFFFFF', 330, 'ms', 'number'),
                                   Note(say('Since {}', stat('edwards_last_game')), CX, 800, W('without', '17'), MUTED, 40),
                                   Games(GAMES, [(1, 4, ACCENT, S('without') - 2), (5, GAMES, SECOND, W('without', '17') - .3)], box=grid, speed=.035),
                                   Note('With him', 60, 1300, S('without'), ACCENT, 34, 'ls'), Note('Without him', 960, 1300, W('without', '17'), SECOND, 34, 'rs'))),
    # 12 Dosunmu and Ball
    Shot('depth', S('depth'), (C, Head('Hella deep', 'Points per game'),
                               Duel('Ayo Dosunmu', 'LaMelo Ball', stat('dosunmu_2027_ppg'), stat('ball_2027_ppg'), (W('depth', 'Ayo') - .3, W('depth', 'Ayo') + .2)))),
    # 13 Double-figure scorers as six columns, McDaniels lit on his name
    Shot('scorers', S('scorers'), (C, Head(say('{} in double figures', stat('double_figure_scorers')), 'Points per game'),
                                   Columns([(n, stat(k), PAST, S('scorers') + .1 + .12 * i) for i, (n, k) in enumerate(scorers)], swap=(2, ACCENT, W('scorers', 'McDaniels'))))),
    # 14 Small sample: 27 of the season's 82 games
    Shot('sample', S('sample'), (C, Note('Games, season so far', CX, 320, S('sample'), MUTED, 46),
                                 Note(stat('wolves_2027_games').show(), CX, 680, W('sample', '27') - .3, '#FFFFFF', 360, 'ms', 'number'),
                                 Games(SEASON, [(1, GAMES, ACCENT, W('sample', '27') - .3)], cols=14, gap=10, speed=.025, box=(60, 760, 960, 1150)),
                                 Note('Played', 60, 1200, W('sample', '27'), ACCENT, 34, 'ls'), Note('Out of 82', 960, 1200, W('sample', '27'), MUTED, 34, 'rs'),
                                 Note('A small sample', CX, 1300, W('sample', 'small'), '#FFFFFF', 50))),
    # 15 Conclusion
    Shot('end', S('end'), (C, Title(['Too early?'], small='Best Wolves team ever?', at=W('end', 'early') - .2, y=620,
                                    lines=[('Keep it up, get Edwards back: scary.', W('end', 'keep')), ('Tell me in the comments.', W('end', 'Tell'))]),)),
]

SFX = [
    ('pop', .05, dict(gain=.05, pitch=300)), ('tap', W('hook', 'insane'), dict(gain=.07, pitch=260)), ('tap', W('hook', 'without'), dict(gain=.06, pitch=220)),
    ('whoosh', S('record'), dict(dur=.6, gain=.06)), ('chime', W('record', '74%'), dict(gain=.05)),
    ('whoosh', W('pace', 'keep'), dict(dur=1.4, gain=.05)), ('tap', W('pace', '61'), dict(gain=.10, pitch=160)),
    *[('click', w, dict(gain=.07, pitch=p)) for w, p in ((S('wins') + .3, 380), (W('wins', '58') - .3, 400), (W('wins', '56') - .3, 420))],
    ('pop', S('finals') + .1, dict(gain=.06, pitch=400)), ('pop', S('finals') + .5, dict(gain=.06, pitch=450)), ('tap', W('finals', 'back'), dict(gain=.07, pitch=200)),
    ('whoosh', W('defense', 'number') - .2, dict(dur=1.0, gain=.05)), ('tap', W('defense', 'number'), dict(gain=.10, pitch=160)),
    *[('click', w, dict(gain=.07, pitch=p)) for w, p in ((W('margin', '8.8') - .2, 380), (W('margin', '5.4') - .3, 400))],
    ('whoosh', W('d2024', 'best') - .4, dict(dur=1.0, gain=.05)), ('pop', W('d2024', '6.5'), dict(gain=.06, pitch=420)), ('chime', S('best') + .3, dict(gain=.05)),
    *run('click', W('edwards', 'four') - .1, .05, 4, gain=.05, pitch=380, up=20), ('pop', W('edwards', 'October'), dict(gain=.06, pitch=450)),
    *run('click', W('without', '17') - .3, .07, 12, gain=.04, pitch=360, up=10), ('tap', W('without', '17') - .2, dict(gain=.12, pitch=120)),
    ('pop', W('depth', 'Ayo') - .3, dict(gain=.06, pitch=380)), ('pop', W('depth', 'Ayo') + .2, dict(gain=.06, pitch=430)),
    *run('tap', S('scorers') + .1, .12, 6, gain=.05, pitch=230, up=16), ('chime', W('scorers', 'McDaniels'), dict(gain=.05)),
    ('tap', W('sample', '27') - .3, dict(gain=.08, pitch=180)), *run('click', W('sample', '27') - .3, .08, 9, gain=.04, pitch=360, up=12),
    ('whoosh', S('end'), dict(dur=.6, gain=.05)), ('tap', W('end', 'early') - .2, dict(gain=.10, pitch=160)),
]
FINALE = W('end', 'comments')
