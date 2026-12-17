"""Is this the best Timberwolves team in history? v7. Format, narration, shots and sound effects live here.
Numbers live in data/stats.json. This film's own components are in tiles.py."""
from kit import COLORS, Shot, run
COLORS.update({'background': '#0B0F14', 'panel': '#151B23', 'line': '#232C37', 'quiet': '#3B4756', 'muted': '#97A2AF',
               'ink': '#F3F5F7', 'accent': '#78BE20', 'second': '#9EA2A2'})      # graphite, Wolves aurora green, moonlight grey. Before charts and draw read the palette
from voice import Voice

TITLE = 'Is this the best Timberwolves team in history?'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {'2026-27': 'a season, not a count', '2003-04': 'a season, not a count', '2023-24': 'a season, not a count'}

V = Voice([
    ('hook',    "Is this the best Minnesota Timberwolves team ever? Data shows that they're insane. Here's the thing. They've been playing without their best player for the majority of the season so far."),
    ('record',  "Minnesota is 20-8. That's a 71% win rate."),
    ('pace',    "And if they keep this up for the rest of the season, they'll get about 59 wins."),
    ('history', "And that, my friends, would be a franchise record. I mean, before this Timberwolves team, there was the Kevin Garnett MVP season of 2004. They had won 58 games and made the conference finals. The 2024 Timberwolves team won 56"),
    ('finals',  "and made it there too. Then they went back to back like the cover of Lethal Weapon. Back to back like they're Jordan 96-97."),
    ('defense', "And it's not by luck. Their defense is top 2 in the entire NBA."),
    ('margin',  "And they're beating teams by 8.3 points per game in 2004. The 2004 team only won by a difference of 5.4."),
    ('then',    "The 2024 team had the league's best defense, winning about an entire 6.5 points per game."),
    ('never',   "No Wolves team has ever finished a season with a margin that big."),
    ('edwards', "Now, here's the crazy part. Anthony Edwards has played only four games this season. He hasn't been on the court since October 26 after his knee injury."),
    ('since',   "And since then, the Wolves are 17-7."),
    ('deep',    "This Minnesota team is hella deep. They've got people like Ayo, LaMelo,"),
    ('scorers', "Jaden McDaniels with a career high of 34. And like it or not, Rudy Gobert is still an elite paint deterrent."),
    ('sample',  "Of course, it's only December and 28 games are a small sample size. But if they keep this up and Anthony Edwards comes back, this team is going to be scary."),
    ('ask',     "So, is this the best Minnesota Timberwolves team ever or is it too early to tell? Tell me in the comments!"),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said

from stats import say, stat                                                             # noqa: E402
from draw import ACCENT, SECOND                                                         # noqa: E402
from tiles import (Columns, Dumbbell, Frame, Hook, Leaders, League, Pair, Pie, Player, Projection, Ranked,   # noqa: E402
                   Season, Split, Timeline, Vote)

d27, d04, d24 = stat('wolves_2027_point_diff'), stat('wolves_2004_point_diff'), stat('wolves_2024_point_diff')
r27 = ('2026-27', stat('wolves_2027_pts'), stat('wolves_2027_opp_pts'), d27, ACCENT)
r04 = ('2003-04', stat('wolves_2004_pts'), stat('wolves_2004_opp_pts'), d04, SECOND)
r24 = ('2023-24', stat('wolves_2024_pts'), stat('wolves_2024_opp_pts'), d24, SECOND)
ppg = [('Dosunmu', 'dosunmu_2027_ppg_exact'), ('Ball', 'ball_2027_ppg_exact'), ('McDaniels', 'mcdaniels_2027_ppg'),
       ('Kuminga', 'kuminga_2027_ppg'), ('Shannon', 'shannon_2027_ppg'), ('Hyland', 'hyland_2027_ppg')]
last = stat('edwards_last_game')

SHOTS = [
    Shot('hook', 0, (Frame('Minnesota · 2026-27', ((None, 'Best Wolves team ever?', ''),)),
                     Hook(W('hook', 'insane'), W('hook', 'without')))),
    Shot('record', S('record'), (Frame('The record', ((None, 'A slice for every game', ''),)),
                                 Pie(stat('wolves_2027_wins'), stat('wolves_2027_losses'), stat('wolves_2027_win_pct'), W('record', '71%')))),
    Shot('pace', S('pace'), (Frame('If they keep this up', ((None, 'On pace for', ''),)),
                             Projection(stat('wolves_2027_wins'), stat('wolves_2027_games'), stat('wolves_2027_win_pace'), stat('nba_season_games'),
                                        W('pace', 'keep'), W('pace', '59')))),
    Shot('history', S('history'), (Frame('Wins in a season', ((None, 'A franchise record?', ''),)),
                                   Columns(stat('wolves_2027_win_pace'), stat('wolves_2027_wins'),
                                           (('2003-04', stat('wolves_2004_wins'), W('history', '58')), ('2023-24', stat('wolves_2024_wins'), W('history', '2024'))),
                                           W('history', '58') + .5))),
    Shot('finals', S('finals'), (Frame('Playoffs', ((None, 'Conference finals', 'Then and now'),)),
                                 Timeline(S('finals') - .3, W('finals', 'there'), W('finals', 'back')))),
    Shot('defense', S('defense'), (Frame('Defense', ((None, 'Not luck', ''), (W('defense', 'top'), say('Top {} defense in the NBA', stat('wolves_2027_drtg_rank_plain')), ''))),
                                   League(stat('wolves_2027_drtg_rank'), stat('wolves_2027_drtg'), W('defense', 'top')))),
    Shot('margin', S('margin'), (Frame('Point margin', ((None, 'Winning by', 'Points a game, scored and allowed'),)),
                                 Dumbbell(((*r27, W('margin', '8.3') - .5), (*r04, W('margin', '5.4') - .5), (*r24, 1e9))))),
    Shot('then', S('then'), (Frame('The 2023-24 team', ((None, "League's best defense, too", 'Points a game, scored and allowed'),)),
                             Dumbbell(((*r27, S('then') - 9), (*r04, S('then') - 9), (*r24, W('then', '6.5') - .5)),
                                      badge=(2, say('{} DEFENSE', stat('wolves_2024_drtg_rank')), W('then', 'best'))))),
    Shot('never', S('never'), (Frame('Point margin', ((None, 'Bigger than both', 'Points a game'),)),
                               Ranked((('2026-27', d27, ACCENT), ('2023-24', d24, SECOND), ('2003-04', d04, SECOND)), S('never') + 1.0))),
    Shot('edwards', S('edwards'), (Frame('Without their star', ((None, "Here's the crazy part", ''),)),
                                   Player('Anthony Edwards', 'AE', stat('edwards_2027_games'), last, stat('wolves_2027_games'),
                                          W('edwards', 'four'), W('edwards', 'October')))),
    Shot('since', S('since'), (Frame('Without Edwards', ((None, say('Since {}', last), ''),)),
                               Split(stat('wolves_since_edwards_wins'), stat('wolves_since_edwards_losses')))),
    Shot('deep', S('deep'), (Frame('The supporting cast', ((None, 'Hella deep', ''),)),
                             Pair((('Ayo', 'Dosunmu', stat('dosunmu_2027_ppg'), W('deep', 'Ayo'), ACCENT),
                                   ('LaMelo', 'Ball', stat('ball_2027_ppg'), W('deep', 'LaMelo') - .35, ACCENT))))),
    Shot('scorers', S('scorers'), (Frame('Scoring', ((None, say('{} double-figure scorers', stat('double_figure_scorers')), ''),)),
                                   Leaders(tuple((n, stat(k)) for n, k in ppg), 'McDaniels', W('scorers', 'McDaniels'),
                                           stat('mcdaniels_career_high'), W('scorers', '34'), '+ Rudy Gobert: elite paint deterrent', W('scorers', 'Gobert')))),
    Shot('sample', S('sample'), (Frame("It's only December", ((None, 'A small sample', ''), (W('sample', 'Edwards'), 'Edwards back = scary', ''))),
                                 Season(stat('wolves_2027_games'), stat('nba_season_games'), W('sample', 'Edwards')))),
    Shot('ask', S('ask'), (Frame('Your call', ((None, 'Best team ever?', ''), (W('ask', 'early'), 'Or too early?', ''))),
                           Vote(W('ask', 'best'), W('ask', 'early'), W('ask', 'Tell')))),
]

SFX = [
    ('whoosh', .02, dict(dur=.6, gain=.05)), ('tap', W('hook', 'insane'), dict(gain=.08, pitch=240)), ('pop', W('hook', 'without'), dict(gain=.06, pitch=300)),
    *run('tap', S('record') + .05, .05, 27, gain=.02, pitch=180, up=4), ('chime', W('record', '71%'), dict(gain=.05)),
    ('slide', S('pace'), dict(dur=.8, gain=.04)), ('whoosh', W('pace', 'keep'), dict(dur=1.6, gain=.04)), ('chime', W('pace', '59'), dict(gain=.05)),
    ('slide', S('history') + .1, dict(dur=.8, gain=.05)), ('slide', W('history', '58'), dict(dur=.6, gain=.05)),
    ('click', W('history', '58') + .5, dict(gain=.05, pitch=420)), ('slide', W('history', '2024'), dict(dur=.6, gain=.05)),
    ('pop', W('finals', 'there'), dict(gain=.06, pitch=340)), ('whoosh', W('finals', 'back'), dict(dur=.8, gain=.05)),
    *run('click', S('defense'), .03, 20, gain=.015, pitch=300, up=8), ('whoosh', W('defense', 'top'), dict(dur=.5, gain=.05)), ('pop', W('defense', 'top') + .6, dict(gain=.07, pitch=320)),
    ('slide', W('margin', '8.3') - .5, dict(dur=.8, gain=.05)), ('slide', W('margin', '5.4') - .5, dict(dur=.8, gain=.05)),
    ('pop', W('then', 'best'), dict(gain=.06, pitch=300)), ('slide', W('then', '6.5') - .5, dict(dur=.8, gain=.05)),
    *run('tap', S('never') + .1, .25, 3, gain=.06, pitch=200, up=40), ('chime', S('never') + 1.6, dict(gain=.05)),
    ('pop', W('edwards', 'four'), dict(gain=.06, pitch=380)), ('slide', W('edwards', 'October') + .3, dict(dur=.9, gain=.04)),
    *run('click', S('since'), .08, 12, gain=.03, pitch=300, up=8),
    ('slide', W('deep', 'Ayo'), dict(dur=.5, gain=.05)), ('slide', W('deep', 'LaMelo'), dict(dur=.5, gain=.05)),
    *run('tap', S('scorers') - .1, .08, 6, gain=.05, pitch=200, up=24), ('chime', W('scorers', '34'), dict(gain=.04)), ('pop', W('scorers', 'Gobert'), dict(gain=.05, pitch=260)),
    ('whoosh', S('sample'), dict(dur=1.4, gain=.04)), ('pop', W('sample', 'Edwards'), dict(gain=.06, pitch=340)), ('tap', W('sample', 'scary'), dict(gain=.12, pitch=110)),
    ('whoosh', W('ask', 'best'), dict(dur=.5, gain=.05)), ('whoosh', W('ask', 'early'), dict(dur=.5, gain=.05)), *run('click', W('ask', 'Tell'), .045, 20, gain=.02, pitch=500, up=0),
]
FINALE = W('ask', 'comments')
