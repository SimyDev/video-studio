"""How the Packers can still make the playoffs (v6). Sports channel, style sports-data.
Format, narration, shots and sound effects live here and nowhere else. Numbers live in data/stats.json.
The look is a TV broadcast package in red, white and blue on royal navy (broadcast.py), with a chart in every shot."""
from kit import COLORS, Shot, run
# The red, white and blue colours of this film. They have to be set before draw and charts are imported, because those read them once.
# Captions use ink and accent from here, so they are white with the spoken word in red.
COLORS.update(background='#0A1A44', panel='#15295E', line='#2A4287', quiet='#5A70AE', muted='#B9C6E8', ink='#FFFFFF', accent='#EF3340', second='#3D8BFF')
from voice import Voice                                                     # noqa: E402
from stats import say, stat                                                 # noqa: E402
from charts import ComparisonBars, PlayerCard, Scoreboard                   # noqa: E402
from broadcast import (BLUE, RED, SNOW, Backdrop, Big, Calendar, Duel, From, Gauge, Gauntlet, Hook, Pie, Poll,   # noqa: E402
                       Projection, RecordPair, Road, Snow, Standings, Steps, TieBreak, Title, WinBars, Waffle)

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {'Step 1': 'a step in the story', 'Step 2': 'a step in the story', 'Two-way': 'the kind of tie, from the voiceover',
             'Zero room': 'a figure of speech from the voiceover ("zero room for error")'}

# One entry per shot, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',      "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('record',    'Green Bay is 6-7, 9th in the NFC.'),
    ('seattle',   'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. just one game ahead,'),
    ('rams',      'and got the Rams, also 6-7. And back in November, they beat Green Bay, 26-13.'),
    ('tie',       'So in a two-way tie, LA comes out on top,'),
    ('path',      "but here's the path. Step 1, win out. That's four games."),
    ('miami',     "Miami first, they're 1-12."),
    ('bears',     'Then the Bears on the road on Christmas. Chicago is 11-2,'),
    ('houston',   'then Houston, 5-8.'),
    ('detroit',   'and it ends with Detroit at 10-3.'),
    ('home',      'the good news. three of those four are at Lambeau Field, baby.'),
    ('help',      'Get help. Now we got step two to getting to the playoffs. First of all, they need help.'),
    ('twist',     "And here's the twist. The Seattle Seahawks and the Rams play each other twice in the last three weeks."),
    ('lose',      'Somebody has to lose.'),
    ('finish',    'If Green Bay runs the table, they finish 11-6.'),
    ('losses',    'And every Seattle loss and Rams loss is basically a Packers win.'),
    ('left',      'Four games, zero, we got four games, zero room for error,'),
    ('christmas', 'and Christmas in Chicago might decide all of it.'),
    ('ask',       'Can they do it? Drop your prediction.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said

record = lambda team: say('{}-{}', stat(f'{team}_wins'), stat(f'{team}_losses'))
games = stat('gb_games_left')
BACK = Backdrop()

# The four games left, as the label of gb_games_left names them: (venue, nickname, wins, losses, win %, tag)
GAMES = [('vs Miami', 'Dolphins', stat('mia_wins'), stat('mia_losses'), stat('mia_win_pct'), ''),
         ('at Chicago', 'Bears', stat('chi_wins'), stat('chi_losses'), stat('chi_win_pct'), 'CHRISTMAS'),
         ('vs Houston', 'Texans', stat('hou_wins'), stat('hou_losses'), stat('hou_win_pct'), ''),
         ('vs Detroit', 'Lions', stat('det_wins'), stat('det_losses'), stat('det_win_pct'), '')]
STOPS = ['MIA', '@CHI', 'HOU', 'DET']

def game(name, i, kicker, head, record_word):
    return Shot(name, S(name), (BACK, Title(kicker, head), Gauntlet(GAMES, i, S(name) + .05, W(name, record_word))))

SHOTS = [
    # 1 (StatCard 9th): 9th, big, beside a ladder of NFC seeds with the playoff line under the 7th
    Shot('hook', 0, (BACK, Title('NFC playoff picture', 'Out, for now', at=-1),
                     Hook(say('{}TH', stat('gb_nfc_rank')), say('Only {} game behind the last playoff spot', stat('sea_lead_over_gb')),
                          {'SEA': stat('sea_nfc_rank'), 'LAR': stat('lar_nfc_rank'), 'GB': stat('gb_nfc_rank')},
                          (W('hook', 'out'), W('hook', 'dead'), W('hook', 'yet'))))),
    # 2 (team card): the house PlayerCard for the team, and its 13 games as a waffle chart
    Shot('record', S('record'), (BACK,
        PlayerCard('Green Bay', 'Packers', 'NFC', [('Wins', stat('gb_wins')), ('Losses', stat('gb_losses')), ('NFC place', stat('gb_nfc_rank')), ('Win %', stat('gb_win_pct'))],
                   times=[W('record', '6-7'), W('record', '6-7') + .2, W('record', '9th'), W('record', 'NFC') - .3], box=(60, 190, 960, 1070)),
        Waffle(stat('gb_wins'), stat('gb_losses'), W('record', '6-7')))),
    # 3 (RankingTable NFC 7 to 9): standings with seeds, records and win-rate bars, the playoff line under Seattle, and the lead as two bars
    Shot('seattle', S('seattle'), (BACK, Title('The last playoff spot', 'Seattle holds it'),
        Standings([(stat('sea_nfc_rank'), 'Seattle', record('sea'), stat('sea_win_pct'), BLUE),
                   (stat('lar_nfc_rank'), 'LA Rams', record('lar'), stat('lar_win_pct'), SNOW),
                   (stat('gb_nfc_rank'), 'Green Bay', record('gb'), stat('gb_win_pct'), RED)],
                  lit=W('seattle', 'Seattle'), tag='DEFENDING CHAMPS', tag_at=W('seattle', 'defending'),
                  gap=(stat('sea_wins'), stat('gb_wins'), stat('sea_lead_over_gb'), W('seattle', 'one')), at=S('seattle') - .25))),
    # 4 (Scoreboard 26-13): the same record as split bars, then the house Scoreboard cuts in on "November"
    Shot('rams', S('rams'), (BACK, Title('Also in the hunt', 'The LA Rams'),
        RecordPair([('LA Rams', stat('lar_wins'), stat('lar_losses'), BLUE), ('Green Bay', stat('gb_wins'), stat('gb_losses'), RED)], S('rams') + .1),
        From(Scoreboard('LA Rams', 'Green Bay', (stat('lar_score_vs_gb'), stat('gb_score_vs_lar')), status='November · Final', colors=(BLUE, RED),
                        score_at=W('rams', '26-13') - .1, box=(60, 680, 960, 1340)), W('rams', 'November') - .1))),
    # 5 (ComparisonBars LAR vs GB): level on every row, then the tiebreaker
    Shot('tie', S('tie'), (BACK, Title('Two-way tie', 'LA comes out on top'),
        ComparisonBars('Green Bay', 'LA Rams', [('Wins', stat('gb_wins'), stat('lar_wins')), ('Losses', stat('gb_losses'), stat('lar_losses')), ('Win %', stat('gb_win_pct'), stat('lar_win_pct'))],
                       colors=(RED, BLUE), times=[S('tie') + .05, S('tie') + .35, W('tie', 'two-way')], low=('Losses',), box=(60, 420, 960, 1010)),
        TieBreak('LA Rams', say('{} head-to-head win · {}-{} in November', stat('lar_gb_h2h_wins'), stat('lar_score_vs_gb'), stat('gb_score_vs_lar')),
                 W('tie', 'LA') - .1, W('tie', 'top')))),
    # 6 (StatCard Step 1, 4 games): the number, and the four games as stops on the road to the playoffs
    Shot('path', S('path'), (BACK, Title('Step 1', 'Win out', at=W('path', 'Step') - .1),
        Big(say('{}', games), 'GAMES LEFT', 'All of them have to be wins', W('path', "That's") - .2),
        Road(STOPS, S('path') - .25, W('path', 'win'), W('path', 'four'), y=1130))),
    # 7 to 10 (RankingTable rows): the schedule fills in one row per shot, with each opponent's win rate as a donut
    game('miami', 0, 'Win out', 'Miami at Lambeau', '1-12'),
    game('bears', 1, 'Win out', 'Christmas at Chicago', '11-2'),
    game('houston', 2, 'Win out', 'Houston at Lambeau', '5-8'),
    game('detroit', 3, 'Win out', 'Detroit at Lambeau', '10-3'),
    # 11 (StatCard 3 of 4): the four games as a donut, home slices in red
    Shot('home', S('home'), (BACK, Title('The good news', 'Home at Lambeau'),
        Pie([('MIA', True), ('@CHI', False), ('HOU', True), ('DET', True)], say('{} OF {}', stat('gb_home_games_left'), games), W('home', 'three') - .1))),
    # 12a (Step 2): two step cards, and the two teams that have to lose
    Shot('help', S('help'), (BACK, Title('The path', 'Get help'),
        Steps(games, [('SEA', BLUE), ('LAR', SNOW)], W('help', 'step') - .1, W('help', 'First'), W('help', 'help', 2)))),
    # 12b (StatCard 2 games, weeks 16 and 18): the number of meetings, and a calendar of the last three weeks
    Shot('twist', S('twist'), (BACK, Title('The twist', 'Seahawks vs Rams'),
        Calendar(stat('sea_lar_games_left'), stat('closing_weeks'), stat('closing_weeks_first'), stat('closing_weeks_last'),
                 (('SEA', BLUE), ('LAR', SNOW)), W('twist', 'Seattle') - .1, W('twist', 'play') - .1, W('twist', 'twice') - .1))),
    # 13 (Scoreboard SEA vs LAR, no score): a game with no result yet, and a tug of war
    Shot('lose', S('lose'), (BACK, Title('Head to head', 'Somebody has to lose', at=S('lose') - .2),
        Duel(stat('closing_weeks_first').show(), ('SEA', 'Seattle', BLUE), ('LAR', 'LA Rams', SNOW)))),
    # 14 (LineChart to 11): Green Bay's wins climbing one game at a time, against Seattle's wins today
    Shot('finish', S('finish'), (BACK, Title('If they run the table', say('{}-{} at best', stat('gb_max_wins'), stat('gb_max_losses'))),
        Projection(record('gb'), say('{}-{}', stat('gb_max_wins'), stat('gb_max_losses')), stat('gb_wins'), stat('gb_max_wins'), stat('sea_wins'),
                   ['NOW', *STOPS], W('finish', 'runs') - .2, W('finish', 'finish'), W('finish', '11-6') - .1))),
    # 15 (bars of SEA, LAR, GB wins): wins today as columns, the rivals' losses stamped on, Green Bay's column lights up
    Shot('losses', S('losses'), (BACK, Title('The race for the last spot', "Their loss, GB's win"),
        WinBars([('Seattle', 'SEA', stat('sea_wins'), BLUE, W('losses', 'Seattle')), ('LA Rams', 'LAR', stat('lar_wins'), SNOW, W('losses', 'Rams')),
                 ('Green Bay', 'GB', stat('gb_wins'), RED, W('losses', 'win'))], S('losses') - .3))),
    # 16a (StatCard 4 games left): the games left over a gauge of room for error that drops to none
    Shot('left', S('left'), (BACK, Title('What it takes', 'Every game a must-win'),
        Gauge(games, W('left', 'zero'), W('left', 'zero', 2)))),
    # 16b (Christmas at Chicago): the house ComparisonBars, Green Bay against the Bears, in the snow
    Shot('christmas', S('christmas'), (BACK, Snow(), Title('Christmas', 'At Chicago'),
        ComparisonBars('Green Bay', 'Chicago', [('Wins', stat('gb_wins'), stat('chi_wins')), ('Losses', stat('gb_losses'), stat('chi_losses')), ('Win %', stat('gb_win_pct'), stat('chi_win_pct'))],
                       colors=(RED, BLUE), times=[S('christmas') + .05, S('christmas') + .35, W('christmas', 'Chicago')], low=('Losses',), box=(60, 420, 960, 1080)))),
    # 16c (the question): now and at best, and YES or NO for the comments
    Shot('ask', S('ask'), (BACK, Title('Your call', 'Can they do it?'),
        Poll(record('gb'), say('{}-{}', stat('gb_max_wins'), stat('gb_max_losses'))))),
]

SFX = [
    ('pop', .05, dict(gain=.05, pitch=300)), ('tap', W('hook', 'out'), dict(gain=.08, pitch=200)), ('tap', W('hook', 'dead'), dict(gain=.10, pitch=160)), ('pop', W('hook', 'yet'), dict(gain=.06, pitch=420)),
    ('whoosh', S('record'), dict(dur=.5, gain=.05)), *run('click', W('record', '6-7'), .05, 13, gain=.035, pitch=380, up=10),
    ('whoosh', S('seattle'), dict(dur=.5, gain=.05)), ('tap', W('seattle', 'defending'), dict(gain=.07, pitch=260)), ('chime', W('seattle', 'one'), dict(gain=.04)),
    ('whoosh', S('rams'), dict(dur=.5, gain=.05)), ('tap', W('rams', '26-13'), dict(gain=.14, pitch=110)),
    *run('click', S('tie') + .05, .3, 3, gain=.06, pitch=360, up=30), ('tap', W('tie', 'top'), dict(gain=.12, pitch=140)),
    ('whoosh', W('path', 'win'), dict(dur=1.2, gain=.05)), ('chime', W('path', 'four'), dict(gain=.05)),
    *[('pop', S(n) + .05, dict(gain=.06, pitch=p)) for n, p in (('miami', 380), ('bears', 420), ('houston', 460), ('detroit', 500))],
    *run('tap', W('home', 'three') - .1, .18, 4, gain=.07, pitch=230, up=20),
    ('whoosh', S('help'), dict(dur=.5, gain=.05)), ('tap', W('help', 'step'), dict(gain=.08, pitch=220)),
    ('pop', W('twist', 'Seattle'), dict(gain=.06, pitch=350)), *run('click', W('twist', 'twice') - .1, .1, 2, gain=.07, pitch=420),
    ('tap', S('lose'), dict(gain=.12, pitch=120)),
    ('whoosh', W('finish', 'runs'), dict(dur=1.1, gain=.05)), ('chime', W('finish', '11-6'), dict(gain=.05)),
    *[('tap', W('losses', w), dict(gain=.10, pitch=p)) for w, p in (('Seattle', 180), ('Rams', 200))], ('chime', W('losses', 'win'), dict(gain=.05)),
    ('slide', W('left', 'zero'), dict(dur=.5, gain=.06)), ('tap', W('left', 'zero', 2), dict(gain=.13, pitch=110)),
    ('whoosh', S('christmas'), dict(dur=.6, gain=.05)), *run('click', S('christmas') + .05, .3, 3, gain=.06, pitch=380, up=30),
    ('pop', S('ask') + .3, dict(gain=.06, pitch=440)), ('pop', S('ask') + .5, dict(gain=.06, pitch=520)),
]
FINALE = W('ask', 'prediction')
