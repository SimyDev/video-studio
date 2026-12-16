"""How the Packers can still make the playoffs (v3). Sports channel, style sports-data, on the channel's dark background.
Format, narration, shots and sound effects live here and nowhere else. Numbers live in data/stats.json.
The picture that runs through it is the playoff line (line.py): who is above it, who is under it, and how Green Bay gets over."""
from kit import Shot, run
from voice import Voice
from stats import say, stat
from charts import ComparisonBars, Headline
from draw import ACCENT, SECOND
from line import NEVER, SEA, Ask, Bars, Breaker, Christmas, FaceOff, Gauntlet, Hook, Ladder, Rematch, Record, Roadmap, Swap, Tiles, Twice, WinLine

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {
    'Step 1': 'a step in the story', 'Step 2': 'a step in the story',
    'Week 17': 'the week between the two Seahawks-Rams games, from the scene list',
    'zero room for error': 'a figure of speech from the voiceover',
}

# One entry per shot, in the words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',      "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('record',    'Green Bay is 6-7, 9th in the NFC.'),
    ('seattle',   'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. just one game ahead,'),
    ('rams',      'and got the Rams, also 6-7. And back in November, they beat Green Bay, 26-13.'),
    ('tie',       'So in a two-way tie, LA comes out on top,'),
    ('path',      "but here's the path. Step 1, win out. That's four games."),
    ('games',     "Miami first, they're 1-12. Then the Bears on the road on Christmas. Chicago is 11-2, then Houston, 5-8. and it ends with Detroit at 10-3."),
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

GB, LAR = ACCENT, SECOND        # the Packers have the channel's accent, the Rams and the other opponents the second colour, Seattle its team green
record = lambda team: say('{}-{}', stat(f'{team}_wins'), stat(f'{team}_losses'))
place = lambda team: say('{}TH', stat(f'{team}_nfc_rank'))
games = stat('gb_games_left')
four = ['MIA', 'CHI', 'HOU', 'DET']

SHOTS = [
    # 1: the Packers' place, far under the playoff line
    Shot('hook', 0, (
        Hook(place('gb'), 'Packers in the NFC', say('Only {} game back', stat('sea_lead_over_gb')), 'NOT DEAD. NOT YET.', W('hook', 'right'), W('hook', 'dead')),)),
    # 2: the team card, a ring of one dot per game
    Shot('record', S('record'), (
        Record('GB', 'GREEN BAY', record('gb'), stat('gb_wins'), stat('gb_losses'), say('{} IN THE NFC', place('gb')), W('record', '6-7') - .1, W('record', '9th') - .1),)),
    # 3: places 7 to 9 with the line under the last spot
    Shot('seattle', S('seattle'), (
        Headline('The last spot'),
        Ladder([(place('sea'), 'SEA', 'Seattle', record('sea'), SEA, W('seattle', 'Seattle')), (place('lar'), 'LAR', 'LA Rams', record('lar'), LAR, NEVER),
                (place('gb'), 'GB', 'Green Bay', record('gb'), GB, S('seattle'))],
               W('seattle', 'spot'), ('DEFENDING CHAMPS', W('seattle', 'defending')), say('{} GAME BACK', stat('sea_lead_over_gb')), W('seattle', 'one')))),
    # 4: same record, then the November score
    Shot('rams', S('rams'), (
        Headline('The Rams'),
        Rematch(('Rams', LAR, record('lar'), stat('lar_score_vs_gb')), ('Packers', GB, record('gb'), stat('gb_score_vs_lar')),
                W('rams', 'also'), W('rams', 'back'), W('rams', 'beat'), 'NOVEMBER · FINAL'))),
    # 5: tied on wins and losses, the head-to-head breaks it
    Shot('tie', S('tie'), (
        Headline('Tiebreaker'),
        ComparisonBars('Rams', 'Packers', [('Wins', stat('lar_wins'), stat('gb_wins')), ('Losses', stat('lar_losses'), stat('gb_losses'))],
                       colors=(LAR, GB), low=('Losses',), at=S('tie'), box=(60, 420, 960, 900)),
        Breaker(('RAMS', LAR), ('PACKERS', GB), say('{} head-to-head win', stat('lar_gb_h2h_wins')), W('tie', 'LA')))),
    # 6: step 1 of 2, and the four games as four tiles
    Shot('path', S('path'), (
        Headline("Here's the path"),
        Roadmap([('STEP 1', 'WIN OUT', W('path', 'Step') - .1, NEVER), ('STEP 2', 'GET HELP', NEVER, NEVER)]),
        Tiles([(k, 'WIN', GB, W('path', 'four') + i * .12) for i, k in enumerate(four)], y=880, big=say('{} GAMES', games), big_at=W('path', 'four')))),
    # 7 to 10: the schedule, one row each, the one being talked about opens up
    Shot('games', S('games'), (
        Headline('The schedule'),
        # '11-2' is the 2nd hit: the word lookup drops the dash, so 1-12 and 11-2 are the same word to it
        Gauntlet([('MIA', 'Miami', 'HOME', record('mia'), say('{} win rate', stat('mia_win_pct')), W('games', 'Miami'), W('games', '1-12') - .1, '', NEVER),
                  ('CHI', 'Chicago', 'AWAY', record('chi'), say('{} win rate', stat('chi_win_pct')), W('games', 'Bears'), W('games', '11-2', 2) - .1, 'CHRISTMAS', W('games', 'Christmas')),
                  ('HOU', 'Houston', 'HOME', record('hou'), say('{} win rate', stat('hou_win_pct')), W('games', 'Houston'), W('games', '5-8') - .1, '', NEVER),
                  ('DET', 'Detroit', 'HOME', record('det'), say('{} win rate', stat('det_win_pct')), W('games', 'Detroit'), W('games', '10-3') - .1, '', NEVER)]))),
    # 11: the same four tiles, the home games lit
    Shot('home', S('home'), (
        Headline('The good news'),
        Tiles([('MIA', 'HOME', GB, W('home', 'three')), ('CHI', 'AWAY', '#465474', NEVER), ('HOU', 'HOME', GB, W('home', 'three') + .15), ('DET', 'HOME', GB, W('home', 'three') + .3)],
              y=560, big=say('{} OF {} AT HOME', stat('gb_home_games_left'), games), big_at=W('home', 'three'), note='At Lambeau Field', note_at=W('home', 'Lambeau')))),
    # 12: step 2, who has to go which way over the line
    Shot('help', S('help'), (
        Headline('Get help'),
        Roadmap([('STEP 1', 'WIN OUT', S('help') - 1, S('help') - 1), ('STEP 2', 'GET HELP', W('help', 'two') - .1, NEVER)], y=420),
        Swap(W('help', 'need')))),
    Shot('twist', S('twist'), (
        Headline("Here's the twist"),
        Twice(stat('sea_lar_games_left'), 'games left between Seattle and the Rams', W('twist', 'twice') - .1,
              say('The last {} weeks', stat('closing_weeks')), W('twist', 'last'),
              [(stat('closing_weeks_first').show(), True, W('twist', 'last') + .1), ('Week 17', False, W('twist', 'three')), (stat('closing_weeks_last').show(), True, W('twist', 'weeks'))]))),
    # 13: no score yet, a loss swinging between them
    Shot('lose', S('lose'), (
        Headline('Somebody has to lose'),
        FaceOff(('SEAHAWKS', SEA), ('RAMS', LAR), stat('closing_weeks_first').show()))),
    # 14: wins if they win out, a dashed line climbing one game at a time
    Shot('finish', S('finish'), (
        Headline('Run the table'),
        WinLine(stat('gb_wins'), stat('gb_max_wins'), four, record('gb'), say('{}-{}', stat('gb_max_wins'), stat('gb_max_losses')), S('finish') + .1, W('finish', '11-6') - .1))),
    # 15: wins so far, and what a loss above means for Green Bay
    Shot('losses', S('losses'), (
        Headline('Wins so far'),
        Bars([('Seattle', stat('sea_wins'), SEA, 'LOSS', W('losses', 'loss'), False), ('Rams', stat('lar_wins'), LAR, 'LOSS', W('losses', 'loss', 2), False),
              ('Packers', stat('gb_wins'), GB, 'LIKE A WIN', W('losses', 'Packers') - .1, True)]))),
    # 16: four tiles again, no room left; then Christmas; then the question
    Shot('left', S('left'), (
        Headline('No room for error'),
        Tiles([(k, 'MUST WIN', GB, W('left', 'Four') + i * .1) for i, k in enumerate(four)], y=560, big=say('{} GAMES LEFT', games), big_at=W('left', 'Four'),
              note='Zero room for error', note_at=W('left', 'zero', 2), tight=W('left', 'zero', 2)))),
    Shot('christmas', S('christmas'), (
        Headline('Christmas in Chicago'),
        Christmas(('Packers', record('gb'), GB, S('christmas')), ('Bears', record('chi'), LAR, W('christmas', 'Chicago') - .1), 'AWAY · CHRISTMAS', 'IT COULD DECIDE IT ALL', W('christmas', 'decide')))),
    Shot('ask', S('ask'), (Ask('CAN THEY DO IT?', 'DROP YOUR PREDICTION', W('ask', 'Drop')),)),
]

SFX = [
    ('pop', .05, dict(gain=.05, pitch=300)), ('click', W('hook', 'right'), dict(gain=.06, pitch=340)), ('tap', W('hook', 'dead'), dict(gain=.11, pitch=180)),
    *run('click', S('record') + .05, .07, 13, gain=.035, pitch=330, up=14), ('tap', W('record', '6-7'), dict(gain=.10, pitch=200)), ('pop', W('record', '9th'), dict(gain=.06, pitch=360)),
    ('whoosh', W('seattle', 'spot'), dict(dur=.5, gain=.05)), ('pop', W('seattle', 'Seattle'), dict(gain=.06, pitch=380)), ('click', W('seattle', 'defending'), dict(gain=.06, pitch=420)), ('tap', W('seattle', 'one'), dict(gain=.10, pitch=190)),
    ('pop', W('rams', 'also'), dict(gain=.06, pitch=340)), ('whoosh', W('rams', 'back'), dict(dur=.6, gain=.06)), *run('click', W('rams', 'beat'), .1, 8, gain=.04, pitch=360, up=12), ('tap', W('rams', '26-13'), dict(gain=.14, pitch=110)),
    ('click', S('tie') + .1, dict(gain=.05, pitch=320)), ('click', S('tie') + .55, dict(gain=.05, pitch=320)), ('whoosh', W('tie', 'LA'), dict(dur=.5, gain=.06)), ('tap', W('tie', 'LA') + .3, dict(gain=.12, pitch=130)),
    ('whoosh', W('path', "here's"), dict(dur=.8, gain=.05)), ('tap', W('path', 'Step'), dict(gain=.10, pitch=190)), *run('pop', W('path', 'four'), .12, 4, gain=.05, pitch=340, up=45),
    *[('whoosh', W('games', k) - .25, dict(dur=.45, gain=.05)) for k in ('Miami', 'Bears', 'Houston', 'Detroit')],
    *[('tap', W('games', k, n), dict(gain=.10, pitch=p)) for k, n, p in (('1-12', 1, 260), ('11-2', 2, 130), ('5-8', 1, 230), ('10-3', 1, 150))], ('chime', W('games', 'Christmas'), dict(gain=.04)),
    *run('pop', W('home', 'three'), .15, 3, gain=.05, pitch=400, up=50), ('chime', W('home', 'Lambeau'), dict(gain=.05)),
    ('click', W('help', 'two'), dict(gain=.07, pitch=330)), *run('tap', W('help', 'need'), .12, 3, gain=.06, pitch=220, up=-30),
    ('whoosh', W('twist', "here's"), dict(dur=.6, gain=.05)), ('tap', W('twist', 'twice'), dict(gain=.12, pitch=150)), *run('click', W('twist', 'last'), .25, 3, gain=.05, pitch=360, up=30),
    ('whoosh', S('lose'), dict(dur=.5, gain=.05)), ('tap', W('lose', 'lose'), dict(gain=.10, pitch=120)),
    *run('pop', S('finish') + .4, (W('finish', '11-6') - S('finish') - .5) / 4, 4, gain=.05, pitch=340, up=50), ('chime', W('finish', '11-6'), dict(gain=.05)),
    ('tap', W('losses', 'loss'), dict(gain=.10, pitch=150)), ('tap', W('losses', 'loss', 2), dict(gain=.10, pitch=150)), ('pop', W('losses', 'Packers'), dict(gain=.07, pitch=460)),
    *run('pop', W('left', 'Four'), .1, 4, gain=.05, pitch=300, up=30), ('tap', W('left', 'zero', 2), dict(gain=.12, pitch=140)),
    ('chime', W('christmas', 'Christmas'), dict(gain=.05)), ('pop', W('christmas', 'Chicago'), dict(gain=.06, pitch=300)), ('tap', W('christmas', 'decide'), dict(gain=.10, pitch=160)),
    ('whoosh', S('ask'), dict(dur=.8, gain=.06)), ('tap', W('ask', 'Drop'), dict(gain=.09, pitch=200)),
]
FINALE = W('ask', 'prediction')
