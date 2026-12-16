"""How the Packers can still make the playoffs. Sports channel, style sports-data.
Format, narration, shots and sound effects live here and nowhere else. Numbers live in data/stats.json."""
from kit import Shot, run
from voice import Voice
from stats import say, stat
from charts import ComparisonBars, Headline, Scoreboard, StatCard
from draw import ACCENT, SECOND
from race import Ask, Big, Duel, Schedule, Seeds, Steps, Strip, Switch, TeamBars, TeamCard, Tiles, Weeks, WinPath

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {
    'Step 1': 'a step in the story', 'Step 2': 'a step in the story',
    'Week 12': 'when the Rams game was, from the scene list', 'Wk 15': 'a week of the schedule, from the scene list', 'Wk 16': 'a week of the schedule, from the scene list',
    'Wk 17': 'a week of the schedule, from the scene list', 'Wk 18': 'a week of the schedule, from the scene list',
}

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

GB, LAR, SEA = ACCENT, SECOND, '#4E9A2E'        # the Packers keep the channel's accent, Seattle gets its green
record = lambda team: say('{}-{}', stat(f'{team}_wins'), stat(f'{team}_losses'))
place = lambda team: say('{}TH', stat(f'{team}_nfc_rank'))

GAMES = [('Wk 15', 'Miami', 'Home', record('mia'), stat('mia_win_pct')), ('Wk 16', 'Chicago', 'Away · Christmas', record('chi'), stat('chi_win_pct')),
         ('Wk 17', 'Houston', 'Home', record('hou'), stat('hou_win_pct')), ('Wk 18', 'Detroit', 'Home', record('det'), stat('det_win_pct'))]
def game(shot, i, title, name, said, place_at=0):
    """One row of the schedule, opened on its team's name."""
    return Shot(shot, S(shot), (Headline(title), Schedule(GAMES, i, at=W(shot, name), said=W(shot, said), place_at=place_at)))

SHOTS = [
    Shot('hook', 0, (
        Headline('Out of the playoffs'),
        Big(place('gb'), 'Packers in the NFC', at=-.5, y=930, lines=((W('hook', 'out'), say('Only {} game back', stat('sea_lead_over_gb'))), (W('hook', 'dead'), 'Not dead. Not yet.'))))),
    Shot('record', S('record'), (
        TeamCard('GB', 'GREEN BAY', 'Packers', record('gb'), place('gb'), 'Place in the NFC', record_at=W('record', '6-7'), place_at=W('record', '9th')),)),
    Shot('seattle', S('seattle'), (
        Headline('The last spot'),
        Seeds([(place('sea'), 'Seattle', record('sea'), SEA, S('seattle'), W('seattle', 'Seattle')), (place('lar'), 'LA Rams', record('lar'), LAR, S('seattle') + .15, 999),
               (place('gb'), 'Green Bay', record('gb'), GB, S('seattle') + .3, W('seattle', 'one'))],
              cut=1, cut_at=W('seattle', 'spot'), tag=(0, 'Defending champs', W('seattle', 'defending')), record_at={0: W('seattle', '8-5') - .05}),
        Strip(1130, 1330, W('seattle', 'one'), "Seattle's lead", 'over Green Bay', say('{} GAME', stat('sea_lead_over_gb')), SEA))),
    Shot('rams', S('rams'), (
        Switch(((0, Headline('Then the Rams')), (W('rams', 'back'), Headline('They beat Green Bay')))),
        Scoreboard('Rams', 'Packers', (stat('lar_score_vs_gb'), stat('gb_score_vs_lar')), status='Week 12', colors=(LAR, GB), score_at=W('rams', '26-13') - .1, box=(60, 430, 960, 1100)),
        Strip(1130, 1330, W('rams', 'also'), 'Rams this season', 'Same as Green Bay', record('lar'), LAR))),
    Shot('tie', S('tie'), (
        Headline('Tied? LA wins it'),
        ComparisonBars('Rams', 'Packers', [('Wins', stat('lar_wins'), stat('gb_wins')), ('Losses', stat('lar_losses'), stat('gb_losses'))], colors=(LAR, GB), low=('Losses',), at=S('tie') - .4, box=(60, 430, 960, 1080)),
        Strip(1060, 1290, W('tie', 'LA'), 'Head-to-head', 'Rams won in November', say('{} WIN', stat('lar_gb_h2h_wins')), LAR))),
    Shot('path', S('path'), (
        Switch(((0, Headline("Here's the path")), (W('path', 'Step'), Headline('Step 1')))),
        Switch(((0, Big('WIN OUT', at=W('path', 'win'), size=340, y=860)), (W('path', 'four') - .1, Big(say('{} GAMES', stat('gb_games_left')), at=W('path', 'four'), size=340, y=860)))),
        Tiles([('W', '', W('path', 'win') + i * .14, GB) for i in range(stat('gb_games_left').value)], y=1110, r=92, at=S('path') - .1, pulse=W('path', 'games')))),
    game('miami', 0, 'Start with Miami', 'Miami', '1-12'),
    game('bears', 1, 'Then the Bears', 'Bears', '11-2', place_at=W('bears', 'Christmas')),
    game('houston', 2, 'Then Houston', 'Houston', '5-8'),
    game('detroit', 3, 'Detroit to finish', 'Detroit', '10-3'),
    Shot('home', S('home'), (
        Headline('The good news'),
        Big(say('{} OF {}', stat('gb_home_games_left'), stat('gb_games_left')), 'At Lambeau Field', at=W('home', 'three'), size=370, y=860),
        Tiles([('MIA', 'Home', W('home', 'three'), GB), ('CHI', 'Away', W('home', 'four'), None), ('HOU', 'Home', W('home', 'three') + .15, GB), ('DET', 'Home', W('home', 'three') + .3, GB)],
              y=1110, at=S('home') - .3, r=92, pulse=W('home', 'Lambeau')))),
    Shot('help', S('help'), (
        Headline('Get help'),
        Steps([('Step 1', 'WIN OUT', say('{} games', stat('gb_games_left')), 999, GB, S('help')), ('Step 2', 'GET HELP', 'Seattle and LA must lose', W('help', 'step'), GB, W('help', 'need')),
               ('The goal', 'PLAYOFFS', '', W('help', 'playoffs'), GB, 999)]))),
    Shot('twist', S('twist'), (
        Headline("Here's the twist"),
        Duel('Seahawks', 'Rams', (SEA, LAR), shown=(W('twist', 'Seattle'), W('twist', 'Rams')), y0=400, y1=560),
        Big(say('{} GAMES', stat('sea_lar_games_left')), 'Against each other', at=W('twist', 'twice'), size=340, y=950, color=SEA),
        Weeks([('Wk 16', 'SEA vs LAR', W('twist', 'last')), ('Wk 17', '', W('twist', 'three')), ('Wk 18', 'SEA vs LAR', W('twist', 'weeks'))], 1070, 1250))),
    Shot('lose', S('lose'), (
        Headline('Somebody has to lose'),
        Duel('Seahawks', 'Rams', (SEA, LAR), marks=((0, '?', '?'), (W('lose', 'Somebody'), 'L', 'W'), (W('lose', 'has'), 'W', 'L'), (W('lose', 'lose'), '?', '?')), status='Wk 16'))),
    Shot('finish', S('finish'), (
        Headline('Run the table'),
        WinPath(stat('gb_wins'), stat('gb_max_wins'), stat('gb_games_left'), ['MIA', 'CHI', 'HOU', 'DET'], record('gb'), say('{}-{}', stat('gb_max_wins'), stat('gb_max_losses')),
                at=W('finish', 'Green'), until=W('finish', 'finish'), end_at=W('finish', '11-6')))),
    Shot('losses', S('losses'), (
        Headline('Wins so far'),
        TeamBars([('Seattle', stat('sea_wins'), SEA, 'A LOSS HELPS', W('losses', 'loss')), ('LA Rams', stat('lar_wins'), LAR, 'A LOSS HELPS', W('losses', 'loss', 2)), ('Green Bay', stat('gb_wins'), GB, 'LIKE A WIN', W('losses', 'Packers'))], at=S('losses') - .3))),
    Shot('left', S('left'), (
        Headline('No room for error'),
        StatCard(stat('gb_games_left'), label='Games left', at=W('left', 'Four') - .7, box=(60, 500, 960, 1120)),
        Tiles([(name, '', W('left', 'four', 2) + i * .12, GB) for i, name in enumerate(('MIA', 'CHI', 'HOU', 'DET'))], y=1150, at=S('left') - .2, pulse=W('left', 'zero', 2)))),
    Shot('christmas', S('christmas'), (
        Headline('Christmas in Chicago'),
        Duel('Packers', 'Bears', (GB, SECOND), marks=((W('christmas', 'Christmas'), record('gb'), ''), (W('christmas', 'Chicago'), record('gb'), record('chi'))), status='Wk 16 · Christmas', size=230, y0=440))),
    Shot('ask', S('ask'), (Ask('CAN THEY DO IT?', ("THEY'RE IN", "THEY'RE OUT"), at=W('ask', 'Drop')),)),
]

SFX = [
    ('pop', .05, dict(gain=.05, pitch=300)), ('tap', W('hook', 'dead'), dict(gain=.10, pitch=180)),
    ('tap', W('record', '6-7'), dict(gain=.09, pitch=220)), ('tap', W('record', '9th'), dict(gain=.09, pitch=180)),
    *run('click', S('seattle'), .15, 3, gain=.05, pitch=380, up=30), ('whoosh', W('seattle', 'spot'), dict(dur=.4, gain=.05)), ('tap', W('seattle', 'one'), dict(gain=.10, pitch=200)),
    ('click', W('rams', 'also'), dict(gain=.06, pitch=360)), ('tap', W('rams', '26-13'), dict(gain=.14, pitch=110)),
    ('tap', W('tie', 'LA'), dict(gain=.12, pitch=130)),
    ('whoosh', W('path', "here's"), dict(dur=.8, gain=.05)), *run('pop', W('path', 'win'), .14, 4, gain=.05, pitch=360, up=40), ('tap', W('path', 'four'), dict(gain=.09, pitch=220)),
    *[('tap', W(s, k), dict(gain=.09, pitch=p)) for s, k, p in (('miami', '1-12', 260), ('bears', '11-2', 150), ('houston', '5-8', 240), ('detroit', '10-3', 160))],
    *run('pop', W('home', 'three'), .15, 3, gain=.05, pitch=400, up=50), ('chime', W('home', 'Lambeau'), dict(gain=.05)),
    ('click', W('help', 'step'), dict(gain=.07, pitch=330)), ('click', W('help', 'playoffs'), dict(gain=.07, pitch=420)),
    ('whoosh', S('twist'), dict(dur=.6, gain=.06)), ('tap', W('twist', 'twice'), dict(gain=.12, pitch=150)), *run('click', W('twist', 'last'), .2, 3, gain=.05, pitch=360, up=30),
    *[('click', W('lose', k), dict(gain=.07, pitch=p)) for k, p in (('Somebody', 300), ('has', 340), ('lose', 220))],
    *run('pop', W('finish', 'Green') + .37, .37, 4, gain=.05, pitch=340, up=50), ('chime', W('finish', '11-6'), dict(gain=.05)),
    ('tap', W('losses', 'loss'), dict(gain=.09, pitch=170)), ('tap', W('losses', 'loss', 2), dict(gain=.09, pitch=170)), ('pop', W('losses', 'Packers'), dict(gain=.06, pitch=460)),
    ('tap', W('left', 'Four'), dict(gain=.10, pitch=160)), *run('click', W('left', 'four', 2), .12, 4, gain=.05, pitch=360, up=24),
    ('tap', W('christmas', 'Christmas'), dict(gain=.12, pitch=130)), ('pop', W('ask', 'Drop'), dict(gain=.06, pitch=420)),
]
FINALE = W('ask', 'prediction')
