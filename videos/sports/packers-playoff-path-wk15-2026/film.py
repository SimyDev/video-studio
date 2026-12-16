"""How the Packers can still make the playoffs (v5). Sports channel, style sports-data.
Format, narration, shots and sound effects live here and nowhere else. Numbers live in data/stats.json.
The look is a coach's chalkboard (board.py): a green board, chalk and Packers gold, teams as X's and O's, records as tally marks."""
from kit import COLORS, Shot, run
# The chalkboard colours of this film. They have to be set before draw and charts are imported, because those read them once.
# Captions use ink and accent from here, so they are chalk white with the spoken word in gold.
COLORS.update(background='#163528', panel='#1F4535', line='#3A6352', quiet='#6C8C7E', muted='#B4C6BA', ink='#F1EEE2', accent='#FFC53A', second='#F2785F')
from voice import Voice                                                     # noqa: E402
from stats import say, stat                                                 # noqa: E402
from draw import ACCENT, INK as CHALK_, SECOND                              # noqa: E402
from board import (Ask, Board, Christmas, Clash, Climb, Gap, Game, Help, Home, Hook, Left, Play, Rematch, Standings,   # noqa: E402
                   TeamCard, Tiebreak, Title, Twist)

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

GOLD, RED = ACCENT, SECOND
record = lambda team: say('{}-{}', stat(f'{team}_wins'), stat(f'{team}_losses'))
place = lambda team: say('{}TH', stat(f'{team}_nfc_rank'))
games = stat('gb_games_left')
FOUR = ['MIA', 'CHI', 'HOU', 'DET']
game = lambda i, team, city, at, tags: Game(i, FOUR, city, record(team), stat(f'{team}_wins'), stat(f'{team}_losses'), at, tags)

SHOTS = [
    # 1 (StatCard 9th): 9th, circled in chalk from the first frame
    Shot('hook', 0, (Board(1), Hook(place('gb'), say('ONLY {} GAME BACK', stat('sea_lead_over_gb')), W('hook', 'out'), W('hook', 'right'), W('hook', 'dead'), W('hook', 'yet')))),
    # 2 (team card): the Packers' O, 7-6, and the same record in tally marks
    Shot('record', S('record'), (Board(2), TeamCard('GB', 'Green Bay Packers', record('gb'), stat('gb_wins'), stat('gb_losses'), say('{} IN THE NFC', place('gb')),
                                                    W('record', '6-7'), W('record', '9th')))),
    # 3 (RankingTable 7 to 9): the list on the board, the cut chalked under Seattle
    Shot('seattle', S('seattle'), (Board(3), Title('The last playoff spot'),
        Standings([(stat('sea_nfc_rank'), 'SEA', record('sea'), RED, W('seattle', 'Seattle') - .15), (stat('lar_nfc_rank'), 'LAR', record('lar'), RED, S('seattle') + .1),
                   (stat('gb_nfc_rank'), 'GB', record('gb'), GOLD, S('seattle') + .25)],
                  W('seattle', 'spot'), W('seattle', 'defending'), W('seattle', '8-5'), say('{} GAME BACK', stat('sea_lead_over_gb')), W('seattle', 'one')))),
    # 4 (Scoreboard): the Rams' record, then the November score on a chalk scoreboard
    Shot('rams', S('rams'), (Board(4), Rematch(say('ALSO {}', record('lar')), W('rams', 'also'), W('rams', 'back'), W('rams', 'beat'), stat('lar_score_vs_gb'), stat('gb_score_vs_lar')))),
    # 5 (tie): level at the same record until the head-to-head lifts the Rams a step
    Shot('tie', S('tie'), (Board(5), Title('Two-way tie'), Tiebreak(record('lar'), record('gb'), say('{} HEAD-TO-HEAD WIN', stat('lar_gb_h2h_wins')), W('tie', 'LA')))),
    # 6 (step 1): the play, a route past four X's into the end zone
    Shot('path', S('path'), (Board(6), Title("Here's the path", until=W('path', 'Step') - .1), Title('Step 1 · win out', at=W('path', 'Step') - .1),
        Play(FOUR, W('path', 'win') - .1, W('path', 'four') - .15, say('{} GAMES', games), W('path', 'four')))),
    # 7 to 10: one game per shot, the X circled in the row, the record in tally marks
    Shot('miami', S('miami'), (Board(7), game(0, 'mia', 'MIAMI', W('miami', '1-12'), [('HOME', S('miami') + .1, GOLD)]))),
    Shot('bears', S('bears'), (Board(8), game(1, 'chi', 'CHICAGO', W('bears', '11-2'), [('AWAY', W('bears', 'road'), CHALK_), ('CHRISTMAS', W('bears', 'Christmas'), GOLD)]))),
    Shot('houston', S('houston'), (Board(9), game(2, 'hou', 'HOUSTON', W('houston', '5-8'), [('HOME', S('houston') + .1, GOLD)]))),
    Shot('detroit', S('detroit'), (Board(10), game(3, 'det', 'DETROIT', W('detroit', '10-3'), [('HOME', S('detroit') + .1, GOLD), ('THE FINALE', W('detroit', 'ends'), CHALK_)]))),
    # 11 (3 of 4 at home): houses around the home games
    Shot('home', S('home'), (Board(11), Title('The good news'),
        Home(FOUR, [True, False, True, True], W('home', 'three'), W('home', 'four'), W('home', 'Lambeau'), say('{} OF {}', stat('gb_home_games_left'), games)))),
    # 12 (step 2, two games): get help, then the twist
    Shot('help', S('help'), (Board(12), Help(W('help', 'two'), W('help', 'First'), W('help', 'need'), W('help', 'help', 2)))),
    Shot('twist', S('twist'), (Board(13), Title("Here's the twist"),
        Twist(W('twist', 'Seattle'), W('twist', 'Rams'), W('twist', 'twice'), W('twist', 'last'), W('twist', 'three'),
              say('{} GAMES', stat('sea_lar_games_left')), stat('closing_weeks_first').show(), stat('closing_weeks_last').show(), say('THE LAST {} WEEKS', stat('closing_weeks'))))),
    # 13 (Scoreboard, no score): one of them takes the L
    Shot('lose', S('lose'), (Board(14), Clash(stat('closing_weeks_first').show(), W('lose', 'lose')))),
    # 14 (LineChart): the wins as a chalk line, from 7-6 now to 11-6
    Shot('finish', S('finish'), (Board(15), Title('If they run the table'),
        Climb(stat('gb_wins'), stat('gb_max_wins'), say('NOW {}', record('gb')), say('{}-{}', stat('gb_max_wins'), stat('gb_max_losses')), FOUR, W('finish', 'runs'), W('finish', '11-6')))),
    # 15 (SEA, LAR, GB wins): tally marks; their losses count like a Packers win
    Shot('losses', S('losses'), (Board(16), Title('Wins so far'),
        Gap([('SEA', stat('sea_wins'), say('{} W', stat('sea_wins')), RED), ('LAR', stat('lar_wins'), say('{} W', stat('lar_wins')), RED), ('GB', stat('gb_wins'), say('{} W', stat('gb_wins')), GOLD)],
            [W('losses', 'loss'), W('losses', 'loss', 2)], W('losses', 'Packers')))),
    # 16 (4 games left, Christmas at CHI): three shots for its three sentences
    Shot('left', S('left'), (Board(17), Left(games, FOUR, W('left', 'Four'), W('left', 'four', 2), W('left', 'zero', 2)))),
    Shot('christmas', S('christmas'), (Board(18), Title('Christmas in Chicago', color=GOLD), Christmas(record('gb'), record('chi'), W('christmas', 'Chicago'), W('christmas', 'decide')))),
    Shot('ask', S('ask'), (Board(19), Ask(W('ask', 'Drop')))),
]

SFX = [
    ('scribble', .05, dict(dur=.7, gain=.05)), ('tap', W('hook', 'out'), dict(gain=.08, pitch=150)), ('scribble', W('hook', 'right'), dict(dur=.4, gain=.04)),
    ('tap', W('hook', 'dead'), dict(gain=.12, pitch=170)), ('tap', W('hook', 'yet'), dict(gain=.12, pitch=140)),
    ('whoosh', S('record'), dict(dur=.4, gain=.05)), ('tap', W('record', '6-7'), dict(gain=.10, pitch=150)), ('scribble', W('record', '6-7') + .1, dict(dur=1.0, gain=.04)), ('scribble', W('record', '9th'), dict(dur=.4, gain=.04)),
    ('whoosh', S('seattle'), dict(dur=.4, gain=.05)), ('scribble', W('seattle', 'spot'), dict(dur=.8, gain=.05)), ('tap', W('seattle', 'Seattle'), dict(gain=.10, pitch=160)),
    ('click', W('seattle', 'defending'), dict(gain=.05, pitch=420)), ('scribble', W('seattle', '8-5'), dict(dur=.4, gain=.04)), ('tap', W('seattle', 'one'), dict(gain=.08, pitch=190)),
    ('whoosh', S('rams'), dict(dur=.4, gain=.05)), ('tap', W('rams', 'also'), dict(gain=.08, pitch=180)), ('scribble', W('rams', 'back'), dict(dur=.7, gain=.05)),
    ('tap', W('rams', 'beat'), dict(gain=.14, pitch=110)), ('scribble', W('rams', 'beat') + .5, dict(dur=.5, gain=.04)),
    ('scribble', S('tie') - .2, dict(dur=.4, gain=.04)), ('slide', W('tie', 'LA'), dict(dur=.5, gain=.06)), ('tap', W('tie', 'LA') + .55, dict(gain=.12, pitch=130)),
    ('whoosh', S('path'), dict(dur=.5, gain=.05)), ('scribble', W('path', 'win'), dict(dur=1.2, gain=.05)), *run('tap', W('path', 'four') - .15, .14, 4, gain=.08, pitch=150, up=20),
    *[('whoosh', S(k), dict(dur=.35, gain=.05)) for k in ('miami', 'bears', 'houston', 'detroit')],
    *[('scribble', W(k, r) - .1, dict(dur=1.1, gain=.05)) for k, r in (('miami', '1-12'), ('bears', '11-2'), ('houston', '5-8'), ('detroit', '10-3'))],
    *[('tap', W(k, r) - .1, dict(gain=.10, pitch=p)) for k, r, p in (('miami', '1-12', 120), ('bears', '11-2', 110), ('houston', '5-8', 150), ('detroit', '10-3', 120))],
    ('click', W('bears', 'road'), dict(gain=.06, pitch=380)), ('chime', W('bears', 'Christmas'), dict(gain=.04)),
    ('tap', W('home', 'three'), dict(gain=.10, pitch=170)), ('scribble', W('home', 'three') + .05, dict(dur=.7, gain=.04)), ('chime', W('home', 'Lambeau'), dict(gain=.05)),
    ('tap', S('help') + .05, dict(gain=.10, pitch=160)), ('scribble', W('help', 'two'), dict(dur=.4, gain=.04)), ('pop', W('help', 'First'), dict(gain=.05, pitch=300)),
    ('tap', W('help', 'need'), dict(gain=.10, pitch=140)), ('scribble', W('help', 'help', 2) - .2, dict(dur=.6, gain=.04)),
    ('whoosh', S('twist'), dict(dur=.5, gain=.05)), ('tap', W('twist', 'Seattle'), dict(gain=.09, pitch=150)), ('tap', W('twist', 'Rams'), dict(gain=.09, pitch=170)),
    ('scribble', W('twist', 'twice') - .1, dict(dur=.6, gain=.05)), *run('click', W('twist', 'last') - .2, .12, 3, gain=.05, pitch=360, up=30), ('scribble', W('twist', 'three'), dict(dur=.5, gain=.04)),
    *run('click', S('lose'), .2, 6, gain=.04, pitch=300, up=0), ('tap', W('lose', 'lose') - .2, dict(gain=.12, pitch=120)),
    ('whoosh', S('finish'), dict(dur=.4, gain=.05)), *run('pop', W('finish', 'runs') + .05, (W('finish', '11-6') - W('finish', 'runs')) / 4, 4, gain=.05, pitch=340, up=50),
    ('chime', W('finish', '11-6'), dict(gain=.05)),
    ('scribble', S('losses') - .4, dict(dur=.7, gain=.04)), ('tap', W('losses', 'loss'), dict(gain=.10, pitch=150)), ('tap', W('losses', 'loss', 2), dict(gain=.10, pitch=150)),
    ('scribble', W('losses', 'Packers') - .1, dict(dur=.6, gain=.05)), ('pop', W('losses', 'Packers'), dict(gain=.06, pitch=460)),
    ('tap', W('left', 'Four'), dict(gain=.12, pitch=150)), *run('scribble', W('left', 'four', 2) - .2, .12, 4, dur=.15, gain=.03), ('tap', W('left', 'zero', 2), dict(gain=.12, pitch=130)),
    ('chime', W('christmas', 'Christmas'), dict(gain=.05)), ('tap', W('christmas', 'Chicago'), dict(gain=.09, pitch=140)), ('tap', W('christmas', 'decide'), dict(gain=.10, pitch=160)),
    ('whoosh', S('ask'), dict(dur=.7, gain=.06)), ('tap', W('ask', 'Drop'), dict(gain=.09, pitch=200)), ('scribble', W('ask', 'prediction'), dict(dur=.4, gain=.04)),
]
FINALE = W('ask', 'prediction')
