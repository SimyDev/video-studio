"""Is this the best Timberwolves team in history? v4. Format, narration, shots and sound effects live here.
Numbers live in data/stats.json. This film's own components are in broadcast.py."""
from kit import COLORS, Shot, run
COLORS.update({'background': '#140B22', 'panel': '#231638', 'line': '#3A2A55', 'quiet': '#5B4A7A', 'muted': '#B9AAD8',
               'ink': '#FFFFFF', 'accent': '#FF4F6E', 'second': '#36D6C3'})      # before charts and draw read the palette
from voice import Voice

TITLE = 'Is this the best Timberwolves team in history?'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {'2026-27': 'a season, not a count', '2003-04': 'a season, not a count', '2023-24': 'a season, not a count'}

V = Voice([
    ('hook',    "Is this the best team ever? Data shows that they're insane, and here's the thing. They've been playing without their best player for the majority of the season so far."),
    ('record',  "Minnesota is 27. That's a 74% win rate."),
    ('pace',    "And if they keep this up for the rest of the season, they'll get about 61 wins."),
    ('history', "And that, my friends, would be a franchise record. I mean, before this Minnesota Timberwolves team, there was the Kevin Garnett MVP season in 2004. They had won 58 games and made the conference final. In 2024, the Timberwolves team won 56 games"),
    ('finals',  "and made it there, too. They went back to back like the cover of Lethal Weapon. Back to back like they're Jordan, 96-97."),
    ('defense', "And it's not by luck. Their defense is number one in the entire NBA."),
    ('margin',  "They're beating teams by 8.8 points a game. The 2004 team only won by a difference of 5.4."),
    ('then',    "The 2024 team also had the league's best defense, winning by an entire 6.5 points per game."),
    ('never',   "No Wolves team has ever finished a season with a margin that big."),
    ('edwards', "Now, here's the crazy part. Anthony Edwards has played only four games this season. He hasn't been on the court since October 26 after his knee surgery."),
    ('since',   "And since then, the Wolves are 17 and 6."),
    ('deep',    "This Minnesota team is hella deep. They've got people like Ayo, Lamello,"),
    ('scorers', "Jada McDaniels with a career high of 34, and like it or not, Rudy Gobert is still an elite paint deterrent."),
    ('sample',  "Of course, it's only December, and 27 games are a small sample. But if they keep this up and Anthony Edwards comes back, this team is going to be scary."),
    ('ask',     "So, is this the best Minnesota Timberwolves team ever? Or is it too early to tell? Tell me in the comments."),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said

from stats import stat                                                                  # noqa: E402
from draw import ACCENT, INK, SECOND                                                     # noqa: E402
from broadcast import Ask, Badge, Balance, Brackets, Bubbles, Cards, Crossbars, Gauge, Hourglass, Jersey, Lineup, Podium, Projection, Tower, Wall   # noqa: E402

now, old, last = stat('wolves_2027_point_diff'), stat('wolves_2004_point_diff'), stat('wolves_2024_point_diff')
ppg = [('Dosunmu', 'dosunmu_2027_ppg_exact'), ('Ball', 'ball_2027_ppg_exact'), ('McDaniels', 'mcdaniels_2027_ppg'),
       ('Kuminga', 'kuminga_2027_ppg'), ('Shannon', 'shannon_2027_ppg'), ('Hyland', 'hyland_2027_ppg')]

SHOTS = [
    Shot('hook', 0, (Lineup('BEST WOLVES TEAM EVER?', (('Data says: insane', W('hook', 'insane')),
                                                       ('Most of the season without their best player', W('hook', 'without'))), W('hook', 'without')),)),
    Shot('record', S('record'), (Gauge(stat('wolves_2027_wins'), stat('wolves_2027_losses'), stat('wolves_2027_win_pct'), W('record', '74%')),)),
    Shot('pace', S('pace'), (Projection(stat('wolves_2027_wins'), stat('wolves_2027_games'), stat('wolves_2027_win_pace'), stat('nba_season_games'),
                                        W('pace', 'keep'), W('pace', '61')),)),
    Shot('history', S('history'), (Podium(stat('wolves_2027_win_pace'), stat('wolves_2004_wins'), stat('wolves_2024_wins'),
                                          W('history', 'record'), W('history', '58'), W('history', '56')),)),
    Shot('finals', S('finals'), (Brackets((S('finals') - .1, W('finals', 'there')), W('finals', 'back')),)),
    Shot('defense', S('defense'), (Wall(stat('wolves_2027_drtg_rank'), stat('wolves_2027_drtg'), W('defense', 'number')),)),
    Shot('margin', S('margin'), (Bubbles((('2026-27', now, ACCENT, W('margin', '8.8'), (400, 560)), ('2003-04', old, SECOND, W('margin', '5.4'), (700, 930)))),)),
    Shot('then', S('then'), (Badge(stat('wolves_2024_drtg_rank'), last, W('then', 'best'), W('then', '6.5')),)),
    Shot('never', S('never'), (Crossbars(now, (('2003-04', old), ('2023-24', last)), S('never') + .3),)),
    Shot('edwards', S('edwards'), (Jersey('AE', stat('edwards_2027_games'), stat('edwards_last_game'), W('edwards', 'four'), W('edwards', 'October')),)),
    Shot('since', S('since'), (Balance(stat('wolves_since_edwards_wins'), stat('wolves_since_edwards_losses'), stat('edwards_last_game'), W('since', '17'), W('since', '6')),)),
    Shot('deep', S('deep'), (Cards((('AD', 'Ayo', 'Dosunmu', stat('dosunmu_2027_ppg'), W('deep', 'Ayo'), ACCENT, 300),
                                    ('LB', 'LaMelo', 'Ball', stat('ball_2027_ppg'), W('deep', 'Lamello'), SECOND, 780))),)),
    Shot('scorers', S('scorers'), (Tower(tuple((n, stat(k)) for n, k in ppg), stat('double_figure_scorers'), 'McDaniels', W('scorers', 'McDaniels'),
                                         stat('mcdaniels_career_high'), W('scorers', '34'), '+ Rudy Gobert protecting the paint', W('scorers', 'Gobert')),)),
    Shot('sample', S('sample'), (Hourglass(stat('wolves_2027_games'), stat('nba_season_games'), W('sample', 'Edwards')),)),
    Shot('ask', S('ask'), (Ask((('BEST EVER?', W('ask', 'best'), ACCENT, 190), ('TOO EARLY?', W('ask', 'early'), INK, 190)),
                               'Tell me in the comments', W('ask', 'Tell')),)),
]

SFX = [
    ('whoosh', .02, dict(dur=.6, gain=.05)), ('tap', W('hook', 'insane'), dict(gain=.07, pitch=240)), ('slide', W('hook', 'without'), dict(dur=.6, gain=.05)),
    ('slide', S('record'), dict(dur=.4, gain=.06)), *run('click', W('record', '74%'), .07, 9, gain=.035, pitch=340, up=14),
    *run('click', W('pace', 'keep'), (W('pace', '61') - W('pace', 'keep')) / 10, 10, gain=.04, pitch=380, up=18), ('chime', W('pace', '61'), dict(gain=.05)),
    ('whoosh', S('history'), dict(dur=.8, gain=.05)), ('tap', W('history', '58'), dict(gain=.08, pitch=200)), ('tap', W('history', '56'), dict(gain=.08, pitch=180)),
    ('slide', S('finals'), dict(dur=.6, gain=.05)), ('slide', W('finals', 'there'), dict(dur=.6, gain=.05)), ('tap', W('finals', 'back'), dict(gain=.12, pitch=120)),
    *run('tap', S('defense') + .1, .14, 7, gain=.05, pitch=160, up=10), ('pop', W('defense', 'number'), dict(gain=.07, pitch=300)),
    ('pop', W('margin', '8.8'), dict(gain=.06, pitch=360)), ('pop', W('margin', '5.4'), dict(gain=.06, pitch=440)),
    ('tap', W('then', 'best'), dict(gain=.12, pitch=110)), ('slide', W('then', '6.5'), dict(dur=.4, gain=.05)),
    ('whoosh', S('never') + .3, dict(dur=1.3, gain=.05)), ('chime', S('never') + 1.6, dict(gain=.05)),
    ('slide', S('edwards'), dict(dur=.5, gain=.05)), ('pop', W('edwards', 'four'), dict(gain=.06, pitch=380)), ('slide', W('edwards', 'October'), dict(dur=.6, gain=.05)),
    ('click', W('since', '17'), dict(gain=.08, pitch=300)), ('click', W('since', '6'), dict(gain=.08, pitch=260)),
    ('slide', W('deep', 'Ayo') - .2, dict(dur=.4, gain=.05)), ('slide', W('deep', 'Lamello') - .2, dict(dur=.4, gain=.05)),
    *run('tap', S('scorers'), .12, 6, gain=.05, pitch=200, up=24), ('chime', W('scorers', '34'), dict(gain=.04)),
    ('whoosh', S('sample'), dict(dur=1.2, gain=.04)), ('tap', W('sample', 'scary'), dict(gain=.12, pitch=110)),
    ('pop', W('ask', 'best'), dict(gain=.05, pitch=380)), ('pop', W('ask', 'early'), dict(gain=.05, pitch=440)),
    *run('click', W('ask', 'Tell'), .07, 8, gain=.025, pitch=500, up=6),
]
FINALE = W('ask', 'comments')
