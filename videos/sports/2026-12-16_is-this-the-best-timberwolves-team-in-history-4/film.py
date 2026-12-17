"""Is this the best Timberwolves team in history? Version 1, built from the owner's script file, row by row.
Format, narration, shots and sound effects live here and nowhere else. Numbers live in data/stats.json."""
from kit import Shot, run
from voice import Voice
from stats import say, stat
from charts import ComparisonBars, Headline, PlayerCard, RankingTable, StatCard
from cards import RecordCard, SeasonBars, Sweep, TitleCard
from draw import ACCENT, SECOND

TITLE = 'Is this the best Timberwolves team in history?'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {                   # numbers on screen that count nothing, with the reason
    '2026-27': 'a season, not a count', '2003-04': 'a season, not a count', '2023-24': 'a season, not a count',
    '2004': 'a year, not a count', '2024': 'a year, not a count', '82-game': 'the length of an NBA regular season',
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
margins = [(NOW, stat('wolves_2027_point_diff'), ACCENT), (Y04, stat('wolves_2004_point_diff'), SECOND), (Y24, stat('wolves_2024_point_diff'), SECOND)]
scorers = [('Dosunmu', 'dosunmu_2027_ppg_exact'), ('Ball', 'ball_2027_ppg_exact'), ('McDaniels', 'mcdaniels_2027_ppg'),
           ('Kuminga', 'kuminga_2027_ppg'), ('Shannon', 'shannon_2027_ppg'), ('Hyland', 'hyland_2027_ppg')]
LATER = 10 ** 6                 # a row that waits for another shot

SHOTS = [
    # 1 Hook
    Shot('hook', 0, (TitleCard('Best Wolves team ever?', small='Minnesota Timberwolves', big_lines=3,
                               lines=[('Data says: insane.', W('hook', 'insane')), ('Most of the season without their best player.', W('hook', 'without'))]),)),
    # 2 Record and win rate
    Shot('record', S('record'), (RecordCard(say('{}-{}', stat('wolves_2027_wins'), stat('wolves_2027_losses')), label='Record, 2026-27', at=S('record') + .1,
                                            context=say('{}% win rate', stat('wolves_2027_win_pct')), context_at=W('record', '74%')),)),
    # 3 Win pace
    Shot('pace', S('pace'), (StatCard(stat('wolves_2027_win_pace'), label='Wins on an 82-game pace', at=W('pace', '61') - .5,
                                      context='If they keep this up', context_at=W('pace', 'keep')),)),
    # 4 Franchise record: pace against the two best seasons
    Shot('wins', S('wins'), (
        Headline('Franchise record?', 'Wins in a season'),
        SeasonBars([(f'{NOW} · on pace', stat('wolves_2027_win_pace'), ACCENT), (Y04, stat('wolves_2004_wins'), SECOND), (Y24, stat('wolves_2024_wins'), SECOND)],
                   times=[S('wins') + .2, W('wins', '58') - .3, W('wins', '56') - .3], highlight=f'{NOW} · on pace', lit=S('wins') + .6, dim=False), Sweep(1310))),
    # 5 Conference finals
    Shot('finals', S('finals'), (TitleCard('Conf. Finals', small='Both made the', big_lines=1,
                                           lines=[('2004 & 2024', S('finals') + .1), ('Back to back.', W('finals', 'back'))]),)),
    # 6 Defense (plan: a top-5 table. Only the Wolves' rating is in the data, so one card)
    Shot('defense', S('defense'), (StatCard(stat('wolves_2027_drtg_rank'), label='Defense, NBA rank', at=W('defense', 'number'),
                                            context=say('Defensive rating {}', stat('wolves_2027_drtg')), context_at=W('defense', 'NBA')),)),
    # 7 Point differential, 2026-27 and 2003-04
    Shot('margin', S('margin'), (
        Headline('Winning by', 'Points per game, on average'),
        SeasonBars(margins, times=[W('margin', '8.8') - .2, W('margin', '5.4') - .3, LATER], highlight=NOW, lit=W('margin', '8.8') + .5, dim=False), Sweep(1310))),
    # 8 The 2023-24 defense
    Shot('d2024', S('d2024'), (StatCard(stat('wolves_2024_drtg_rank'), label=f'Defense, NBA rank, {Y24}', at=W('d2024', 'best') - .2,
                                        context=say('Won by {} points a game', stat('wolves_2024_point_diff')), context_at=W('d2024', '6.5')),)),
    # 9 The bars again, 2026-27 lit
    Shot('best', S('best'), (
        Headline('Biggest margin', 'Points per game, on average'),
        SeasonBars(margins, at=S('best') - 3, highlight=NOW, lit=S('best') + .2), Sweep(1310))),
    # 10 Edwards
    Shot('edwards', S('edwards'), (PlayerCard('Anthony Edwards', 'Minnesota', 'Guard', [('Games played', stat('edwards_2027_games')), ('Last game', stat('edwards_last_game'))],
                                              times=[W('edwards', 'four'), W('edwards', 'October')], box=(60, 300, 960, 1080)), Sweep(1124))),
    # 11 Without him
    Shot('without', S('without'), (RecordCard(say('{}-{}', stat('wolves_since_edwards_wins'), stat('wolves_since_edwards_losses')), label='Without Edwards',
                                              at=W('without', '17') - .2, context='Since his last game', context_at=W('without', '6.')),)),
    # 12 Dosunmu and Ball
    Shot('depth', S('depth'), (
        Headline('Hella deep', 'Points per game'),
        ComparisonBars('Ayo Dosunmu', 'LaMelo Ball', [('Points per game', stat('dosunmu_2027_ppg'), stat('ball_2027_ppg'))], times=[W('depth', 'Ayo') - .1], box=(60, 560, 960, 900)), Sweep(960))),
    # 13 Double-figure scorers
    Shot('scorers', S('scorers'), (
        Headline(say('{} in double figures', stat('double_figure_scorers')), 'Points per game'),
        RankingTable([(n, stat(k)) for n, k in scorers], highlight={'McDaniels': (ACCENT, W('scorers', 'McDaniels'))}, at=S('scorers') + .1, gap=.7))),
    # 14 Small sample
    Shot('sample', S('sample'), (StatCard(stat('wolves_2027_games'), label='Games, season so far', at=W('sample', '27') - .3,
                                          context='A small sample', context_at=W('sample', 'small')),)),
    # 15 Conclusion
    Shot('end', S('end'), (TitleCard('Too early?', small='Best Wolves team ever?', big_lines=1, big_at=W('end', 'early') - .2,
                                     lines=[('Keep it up, get Edwards back: scary.', W('end', 'keep')), ('Tell me in the comments.', W('end', 'Tell'))]),)),
]

SFX = [
    ('pop', .05, dict(gain=.05, pitch=300)), ('tap', W('hook', 'insane'), dict(gain=.07, pitch=260)), ('tap', W('hook', 'without'), dict(gain=.06, pitch=220)),
    ('whoosh', S('record'), dict(dur=.6, gain=.06)), ('pop', W('record', '74%'), dict(gain=.06, pitch=420)),
    ('tap', W('pace', '61') - .5, dict(gain=.10, pitch=160)),
    *[('click', w, dict(gain=.07, pitch=p)) for w, p in ((S('wins') + .2, 380), (W('wins', '58') - .3, 400), (W('wins', '56') - .3, 420))], ('chime', W('wins', 'record'), dict(gain=.05)),
    ('whoosh', S('finals'), dict(dur=.6, gain=.05)), ('pop', W('finals', 'back'), dict(gain=.06, pitch=450)),
    ('tap', W('defense', 'number'), dict(gain=.10, pitch=160)),
    *[('click', w, dict(gain=.07, pitch=p)) for w, p in ((W('margin', '8.8') - .2, 380), (W('margin', '5.4') - .3, 400))],
    ('pop', W('d2024', '6.5'), dict(gain=.06, pitch=420)), ('chime', S('best') + .2, dict(gain=.05)),
    *[('pop', W('edwards', k), dict(gain=.06, pitch=p)) for k, p in (('four', 400), ('October', 450))],
    ('tap', W('without', '17') - .2, dict(gain=.12, pitch=120)),
    ('click', W('depth', 'Ayo') - .1, dict(gain=.07, pitch=360)), *run('tap', S('scorers') + .1, .3, 6, gain=.06, pitch=230, up=16),
    ('tap', W('sample', '27') - .3, dict(gain=.08, pitch=180)),
    ('whoosh', S('end'), dict(dur=.6, gain=.05)), ('tap', W('end', 'early') - .2, dict(gain=.10, pitch=160)),
]
FINALE = W('end', 'comments')
