"""How the Packers can still make the playoffs, on a light theme. Sports channel, style sports-data.
Format, narration, shots and sound effects live here and nowhere else. Numbers live in data/stats.json."""
from kit import COLORS, Shot, run
# The light theme of this film. It has to be set before charts and draw are imported, because they read the colours once.
COLORS.update(background='#F6F8FB', panel='#E2E8F1', line='#C6D0DF', quiet='#8D9AB1', muted='#52607A', ink='#10192B', accent='#CF430C', second='#1D5FD0')
from voice import Voice                                                     # noqa: E402
from stats import say, stat                                                 # noqa: E402
from charts import Headline                                                 # noqa: E402
from draw import ACCENT, INK, SECOND                                        # noqa: E402
from field import WHITE, Baubles, Clash, Dominoes, Drive, Elevator, FirstStep, Houses, Kick, Queue, Route, Split, Stacks, Standings, Swing, Switch, Tally   # noqa: E402

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {
    'Step 1': 'a step in the story', 'Step 2': 'a step in the story',
    'Week 12': 'when the Rams game was, from the scene list', 'Week 15': 'a week of the schedule, from the scene list', 'Week 16': 'a week of the schedule, from the scene list',
    'Week 17': 'a week of the schedule, from the scene list', 'Week 18': 'a week of the schedule, from the scene list',
}

# One entry per shot, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',      "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('record',    'Green Bay is 6-7, 9th in the NFC.'),
    ('seattle',   'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. just one game ahead,'),
    ('rams',      'and got the Rams, also 6-7. And back in November, they beat Green Bay, 26-13.'),
    ('tie',       'So in a two-way tie, LA comes out on top,'),
    ('path',      "but here's the path. Step 1, win out. That's four games."),
    ('drive',     "Miami first, they're 1-12. Then the Bears on the road on Christmas. Chicago is 11-2, then Houston, 5-8. and it ends with Detroit at 10-3."),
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

GB, LAR, SEA = ACCENT, SECOND, '#16795A'        # the Packers have the channel's accent, opponents are blue, Seattle is green
NEVER = 999
record = lambda team: say('{}-{}', stat(f'{team}_wins'), stat(f'{team}_losses'))
place = lambda team: say('{}TH', stat(f'{team}_nfc_rank'))

SHOTS = [
    Shot('hook', 0, (
        Queue(place('gb'), 'Packers in the NFC', stat('sea_nfc_rank'), ('LAR', LAR), ('GB', GB),
              ((-1, 'OUT OF THE PLAYOFFS'), (W('hook', 'right'), say('ONLY {} GAME BACK', stat('sea_lead_over_gb'))), (W('hook', 'dead'), 'NOT DEAD. NOT YET.')), awake=W('hook', 'dead')),)),
    Shot('record', S('record'), (
        Tally('GREEN BAY', record('gb'), stat('gb_wins'), stat('gb_losses'), say('{} IN THE NFC', place('gb')), record_at=W('record', '6-7'), place_at=W('record', '9th')),)),
    Shot('seattle', S('seattle'), (
        Headline('The last spot'),
        Standings([(place('sea'), 'SEA', 'SEATTLE', record('sea'), SEA, W('seattle', 'Seattle'), W('seattle', '8-5') - .05), (place('lar'), 'LAR', 'LA RAMS', record('lar'), LAR, NEVER, 0),
                   (place('gb'), 'GB', 'GREEN BAY', record('gb'), GB, W('seattle', 'one'), 0)],
                  line_at=W('seattle', 'spot'), tag=('Defending champs', W('seattle', 'defending')), gap=say('{}', stat('sea_lead_over_gb')), gap_at=W('seattle', 'one')))),
    Shot('rams', S('rams'), (
        Split(('RAMS', LAR, stat('lar_score_vs_gb')), ('PACKERS', GB, stat('gb_score_vs_lar')), record('lar'), 'Same record as Green Bay',
              record_at=W('rams', 'also'), open_at=W('rams', 'back'), score_at=W('rams', '26-13'), status='Week 12'),)),
    Shot('tie', S('tie'), (
        Headline('Tied? LA wins it'),
        Stacks([('Rams', stat('lar_wins'), LAR, record('lar'), say('{} HEAD-TO-HEAD WIN', stat('lar_gb_h2h_wins')), (INK, WHITE), W('tie', 'LA') + .1), ('Packers', stat('gb_wins'), GB, record('gb'), '', (INK, WHITE), NEVER)],
               at=S('tie') - .1, wide=380))),
    Shot('path', S('path'), (
        Switch(((0, Headline("Here's the path")), (W('path', 'Step'), Headline('Step 1: win out')))),
        FirstStep(stat('gb_games_left'), ((W('path', 'win'), 'WIN OUT'), (W('path', 'four'), say('{} GAMES', stat('gb_games_left')))), lit_at=W('path', 'four') - .25))),
    Shot('drive', S('drive'), (
        Switch(((0, Headline('Home to Miami')), (W('drive', 'Bears') - .2, Headline('On the road')), (W('drive', 'Houston') - .2, Headline('Home to Houston')), (W('drive', 'Detroit') - .2, Headline('Home to Detroit')))),
        # '11-2' is the 2nd hit: the lookup drops the dash, so it reads 1-12 and 11-2 as the same word
        Drive([('Week 15', 'MIA', 'MIAMI', 'Home', record('mia'), stat('mia_win_pct'), W('drive', 'Miami'), W('drive', '1-12'), '', NEVER),
               ('Week 16', 'CHI', 'CHICAGO', 'Away', record('chi'), stat('chi_win_pct'), W('drive', 'Bears'), W('drive', '11-2', 2), 'Christmas', W('drive', 'Christmas')),
               ('Week 17', 'HOU', 'HOUSTON', 'Home', record('hou'), stat('hou_win_pct'), W('drive', 'Houston'), W('drive', '5-8'), '', NEVER),
               ('Week 18', 'DET', 'DETROIT', 'Home', record('det'), stat('det_win_pct'), W('drive', 'Detroit'), W('drive', '10-3'), '', NEVER)]))),
    Shot('home', S('home'), (
        Headline('The good news'),
        Houses(say('{} OF {}', stat('gb_home_games_left'), stat('gb_games_left')), 'at Lambeau Field',
               [('MIA', True, W('home', 'three')), ('CHI', False, W('home', 'four')), ('HOU', True, W('home', 'three') + .15), ('DET', True, W('home', 'three') + .3)], at=W('home', 'three'), label_at=W('home', 'Lambeau')))),
    Shot('help', S('help'), (
        Switch(((0, Headline('Get help')), (W('help', 'step'), Headline('Step 2: get help')))),
        Elevator([('SEA', SEA, False, 'Has to lose', 610, 1010), ('LAR', LAR, False, 'Has to lose', 960, 1120), ('GB', GB, True, 'Has to win', 1120, 600)], line_at=W('help', 'playoffs'), at=W('help', 'need')))),
    Shot('twist', S('twist'), (
        Headline("Here's the twist"),
        Clash(('SEA', SEA, W('twist', 'Seattle')), ('LAR', LAR, W('twist', 'Rams')), W('twist', 'each'), say('{} GAMES', stat('sea_lar_games_left')), W('twist', 'twice'), 'against each other',
              [('Week 16', True, W('twist', 'last')), ('Week 17', False, W('twist', 'three')), ('Week 18', True, W('twist', 'weeks'))]))),
    Shot('lose', S('lose'), (
        Headline('Somebody has to lose'),
        Swing(('SEAHAWKS', SEA), ('RAMS', LAR), ((W('lose', 'Somebody'), .26), (W('lose', 'has'), .74), (W('lose', 'lose'), .5)), 'Week 16'))),
    Shot('finish', S('finish'), (
        Headline('Run the table'),
        Route(stat('gb_wins'), stat('gb_max_wins'), stat('gb_games_left'), ['MIA', 'CHI', 'HOU', 'DET'], record('gb'), say('{}-{}', stat('gb_max_wins'), stat('gb_max_losses')),
              at=S('finish') + .1, until=W('finish', '11-6'), end_at=W('finish', '11-6')))),
    Shot('losses', S('losses'), (
        Headline('Wins so far'),
        Stacks([('Seattle', stat('sea_wins'), SEA, stat('sea_wins').show(), 'LOSS', (INK, WHITE), W('losses', 'loss')), ('Rams', stat('lar_wins'), LAR, stat('lar_wins').show(), 'LOSS', (INK, WHITE), W('losses', 'loss', 2)),
                ('Packers', stat('gb_wins'), GB, stat('gb_wins').show(), 'LIKE A WIN', ('#F9D2C0', INK), W('losses', 'Packers'))], at=S('losses') - .25, block=78))),
    Shot('left', S('left'), (
        Headline('No room for error'),
        Dominoes(say('{} GAMES', stat('gb_games_left')), ['MIA', 'CHI', 'HOU', 'DET'], up_at=W('left', 'Four'), fall_at=W('left', 'zero', 2), note='Lose, and it can all go'))),
    Shot('christmas', S('christmas'), (
        Headline('Christmas in Chicago'),
        Baubles([('Packers', record('gb'), GB, S('christmas') + .1), ('Bears', record('chi'), LAR, W('christmas', 'Chicago'))], 'Week 16', 'IT COULD DECIDE IT ALL', W('christmas', 'decide')))),
    Shot('ask', S('ask'), (Kick('CAN THEY DO IT?', 'DROP YOUR PREDICTION', at=W('ask', 'Drop')),)),
]

SFX = [
    ('pop', .05, dict(gain=.05, pitch=300)), ('tap', W('hook', 'dead'), dict(gain=.10, pitch=180)),
    *run('click', S('record'), .07, 9, gain=.04, pitch=340, up=18), ('tap', W('record', '6-7'), dict(gain=.10, pitch=200)), ('tap', W('record', '9th'), dict(gain=.09, pitch=160)),
    ('whoosh', W('seattle', 'spot'), dict(dur=.4, gain=.05)), ('pop', W('seattle', 'Seattle'), dict(gain=.06, pitch=380)), ('tap', W('seattle', 'one'), dict(gain=.10, pitch=190)),
    ('click', W('rams', 'also'), dict(gain=.07, pitch=340)), ('whoosh', W('rams', 'back'), dict(dur=.6, gain=.06)), ('tap', W('rams', '26-13'), dict(gain=.14, pitch=110)),
    *run('click', S('tie'), .06, 7, gain=.04, pitch=320, up=20), ('tap', W('tie', 'LA') + .1, dict(gain=.14, pitch=120)),
    ('whoosh', W('path', "here's"), dict(dur=.9, gain=.05)), ('tap', W('path', 'win'), dict(gain=.10, pitch=190)), *run('pop', W('path', 'four') - .2, .12, 4, gain=.05, pitch=340, up=45),
    *[('whoosh', W('drive', k) - .3, dict(dur=.5, gain=.05)) for k in ('Bears', 'Houston', 'Detroit')],
    *[('tap', W('drive', k, n), dict(gain=.10, pitch=p)) for k, n, p in (('1-12', 1, 260), ('11-2', 2, 130), ('5-8', 1, 230), ('10-3', 1, 150))], ('chime', W('drive', 'Christmas'), dict(gain=.04)),
    *run('pop', W('home', 'three'), .15, 3, gain=.05, pitch=400, up=50), ('chime', W('home', 'Lambeau'), dict(gain=.05)),
    ('click', W('help', 'step'), dict(gain=.07, pitch=330)), ('whoosh', W('help', 'need') - .1, dict(dur=.6, gain=.06)),
    ('tap', W('twist', 'each'), dict(gain=.14, pitch=100)), ('tap', W('twist', 'twice'), dict(gain=.10, pitch=170)), *run('click', W('twist', 'last'), .2, 3, gain=.05, pitch=360, up=30),
    *[('whoosh', W('lose', k) - .08, dict(dur=.3, gain=.05)) for k in ('Somebody', 'has', 'lose')],
    *run('pop', S('finish') + .5, .42, 4, gain=.05, pitch=340, up=50), ('chime', W('finish', '11-6'), dict(gain=.05)),
    ('tap', W('losses', 'loss'), dict(gain=.10, pitch=150)), ('tap', W('losses', 'loss', 2), dict(gain=.10, pitch=150)), ('pop', W('losses', 'Packers'), dict(gain=.06, pitch=460)),
    ('tap', W('left', 'Four'), dict(gain=.09, pitch=180)), *[('tap', W('left', 'zero', 2) + .3 + i * .17, dict(gain=.10, pitch=170 - 18 * i)) for i in range(4)],
    ('chime', W('christmas', 'Christmas'), dict(gain=.05)), ('pop', W('christmas', 'Chicago'), dict(gain=.06, pitch=300)),
    ('whoosh', S('ask'), dict(dur=.9, gain=.06)), ('tap', W('ask', 'Drop'), dict(gain=.09, pitch=200)),
]
FINALE = W('ask', 'prediction')
