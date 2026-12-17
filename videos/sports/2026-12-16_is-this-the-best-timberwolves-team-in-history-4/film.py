"""Is this the best Timberwolves team in history? v5. Format, narration, shots and sound effects live here.
Numbers live in data/stats.json. This film's own components are in arena.py."""
from kit import COLORS, Shot, run
COLORS.update({'background': '#0C2340', 'panel': '#15304F', 'line': '#22446A', 'quiet': '#3F5D80', 'muted': '#A9B6C6',
               'ink': '#F5F7FA', 'accent': '#78BE20', 'second': '#9EA2A2'})      # Wolves navy, aurora green, moonlight grey. Before charts and draw read the palette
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
from arena import (Bench, Clipboard, CourtRun, Doorframe, Flip, FoamFinger, Lanes, Locker, Pennant, Rack, Range,   # noqa: E402
                   Signs, Spotlights, Tickets, Whiteboard)

now, old, last = stat('wolves_2027_point_diff'), stat('wolves_2004_point_diff'), stat('wolves_2024_point_diff')
ppg = [('Dosunmu', 'dosunmu_2027_ppg_exact'), ('Ball', 'ball_2027_ppg_exact'), ('McDaniels', 'mcdaniels_2027_ppg'),
       ('Kuminga', 'kuminga_2027_ppg'), ('Shannon', 'shannon_2027_ppg'), ('Hyland', 'hyland_2027_ppg')]

SHOTS = [
    Shot('hook', 0, (Bench('BEST WOLVES TEAM EVER?', (('Data says: insane', W('hook', 'insane')),
                                                     ('Most of the season without their best player', W('hook', 'without'))), W('hook', 'without')),)),
    Shot('record', S('record'), (Rack(stat('wolves_2027_wins'), stat('wolves_2027_losses'), stat('wolves_2027_win_pct'), W('record', '74%')),)),
    Shot('pace', S('pace'), (Flip(stat('wolves_2027_wins'), stat('wolves_2027_games'), stat('wolves_2027_win_pace'), stat('nba_season_games'),
                                  W('pace', 'keep'), W('pace', '61')),)),
    Shot('history', S('history'), (Doorframe(stat('wolves_2027_win_pace'), stat('wolves_2004_wins'), stat('wolves_2024_wins'),
                                             W('history', 'record'), W('history', '58'), W('history', '56')),)),
    Shot('finals', S('finals'), (Tickets((S('finals') - .1, W('finals', 'there')), W('finals', 'back')),)),
    Shot('defense', S('defense'), (FoamFinger(stat('wolves_2027_drtg_rank'), stat('wolves_2027_drtg'), W('defense', 'luck.'), W('defense', 'number')),)),
    Shot('margin', S('margin'), (Lanes((('2026-27', now, ACCENT, W('margin', '8.8'), 480), ('2003-04', old, SECOND, W('margin', '5.4'), 820))),)),
    Shot('then', S('then'), (Pennant(stat('wolves_2024_drtg_rank'), last, W('then', 'best'), W('then', '6.5')),)),
    Shot('never', S('never'), (Range(now, (('2003-04', old), ('2023-24', last)), S('never') + .3),)),
    Shot('edwards', S('edwards'), (Locker('EDWARDS', 'AE', stat('edwards_2027_games'), stat('edwards_last_game'), W('edwards', 'four'), W('edwards', 'October')),)),
    Shot('since', S('since'), (Whiteboard(stat('wolves_since_edwards_wins'), stat('wolves_since_edwards_losses'), stat('edwards_last_game'), W('since', '17'), W('since', '6')),)),
    Shot('deep', S('deep'), (Spotlights((('Ayo', 'Dosunmu', stat('dosunmu_2027_ppg'), W('deep', 'Ayo'), ACCENT, 300),
                                         ('LaMelo', 'Ball', stat('ball_2027_ppg'), W('deep', 'Lamello'), INK, 780))),)),
    Shot('scorers', S('scorers'), (Clipboard(tuple((n, stat(k)) for n, k in ppg), stat('double_figure_scorers'), 'McDaniels', W('scorers', 'McDaniels'),
                                             stat('mcdaniels_career_high'), W('scorers', '34'), '+ Rudy Gobert: elite paint deterrent', W('scorers', 'Gobert')),)),
    Shot('sample', S('sample'), (CourtRun(stat('wolves_2027_games'), stat('nba_season_games'), W('sample', 'Edwards')),)),
    Shot('ask', S('ask'), (Signs((('BEST EVER?', W('ask', 'best'), (100, 400, 500, 680)), ('TOO EARLY?', W('ask', 'early'), (580, 520, 960, 800))),
                                 'Tell me in the comments', W('ask', 'Tell')),)),
]

SFX = [
    ('whoosh', .02, dict(dur=.6, gain=.05)), ('tap', W('hook', 'insane'), dict(gain=.07, pitch=240)), ('slide', W('hook', 'without'), dict(dur=.6, gain=.05)),
    *run('tap', S('record'), .04, 27, gain=.025, pitch=180, up=4), ('chime', W('record', '74%'), dict(gain=.05)),
    *run('click', W('pace', 'keep'), (W('pace', '61') - W('pace', 'keep')) / 10, 10, gain=.04, pitch=380, up=18), ('chime', W('pace', '61'), dict(gain=.05)),
    ('slide', W('history', 'record') - .2, dict(dur=.4, gain=.05)), ('slide', W('history', '58') - .2, dict(dur=.4, gain=.05)), ('slide', W('history', '56') - .2, dict(dur=.4, gain=.05)),
    ('whoosh', S('finals'), dict(dur=.6, gain=.05)), ('whoosh', W('finals', 'there'), dict(dur=.6, gain=.05)), ('tap', W('finals', 'back'), dict(gain=.12, pitch=120)),
    *run('tap', S('defense') + .1, .22, 4, gain=.06, pitch=200, up=-20), ('slide', W('defense', 'luck.'), dict(dur=.3, gain=.05)), ('pop', W('defense', 'number'), dict(gain=.07, pitch=300)),
    ('slide', W('margin', '8.8') - .7, dict(dur=.9, gain=.05)), ('tap', W('margin', '8.8') + .2, dict(gain=.07, pitch=160)),
    ('slide', W('margin', '5.4') - .7, dict(dur=.9, gain=.05)), ('tap', W('margin', '5.4') + .2, dict(gain=.07, pitch=160)),
    ('whoosh', W('then', 'best') - .2, dict(dur=.6, gain=.05)), *run('click', W('then', '6.5'), .06, 6, gain=.03, pitch=420, up=10),
    ('whoosh', S('never') + .3, dict(dur=1.3, gain=.05)), ('chime', S('never') + 1.6, dict(gain=.05)),
    ('pop', W('edwards', 'four'), dict(gain=.06, pitch=380)), ('tap', W('edwards', 'October') + .65, dict(gain=.14, pitch=110)), ('pop', W('edwards', 'October'), dict(gain=.05, pitch=330)),
    *run('click', S('since'), (W('since', '6') - S('since')) / 12, 12, gain=.03, pitch=300, up=6),
    ('slide', W('deep', 'Ayo') - .25, dict(dur=.3, gain=.05)), ('slide', W('deep', 'Lamello') - .25, dict(dur=.3, gain=.05)),
    *run('tap', S('scorers') - .45, .12, 6, gain=.05, pitch=200, up=24), ('chime', W('scorers', '34'), dict(gain=.04)),
    ('whoosh', S('sample'), dict(dur=1.2, gain=.04)), ('tap', W('sample', 'scary'), dict(gain=.12, pitch=110)),
    ('whoosh', W('ask', 'best') - .2, dict(dur=.5, gain=.05)), ('whoosh', W('ask', 'early') - .2, dict(dur=.5, gain=.05)),
]
FINALE = W('ask', 'comments')
