"""How the Packers can still make the playoffs (v4). Sports channel, style sports-data, on the channel's dark background.
Format, narration, shots and sound effects live here and nowhere else. Numbers live in data/stats.json.
The look is a type-scale poster (scale.py): every record is two numbers drawn as big as the games they count."""
from kit import Shot, run
from voice import Voice
from stats import say, stat
from draw import ACCENT, BG, INK, LINE, MUTED, SECOND
from scale import SEA, U, Kicker, Matchup, Record, Rematch, Split, Stamps, Standings, Tie, Weeks, Words

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None                  # a name under "sponsors" in channels/sports.json, only when the owner asks for it
NOT_STATS = {
    'Step 1': 'a step in the story', 'Step 2': 'a step in the story', 'Two-way': 'the kind of tie, from the voiceover',
    'Zero room': 'a figure of speech from the voiceover ("zero room for error")',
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

record = lambda team: say('{}-{}', stat(f'{team}_wins'), stat(f'{team}_losses'))
place = lambda team: say('{}TH', stat(f'{team}_nfc_rank'))
games = stat('gb_games_left')
four = ['MIA', 'CHI', 'HOU', 'DET']
standings = lambda at: [(place('sea'), 'SEA', stat('sea_wins'), record('sea'), SEA, at[0]), (place('lar'), 'LAR', stat('lar_wins'), record('lar'), SECOND, at[1]),
                        (place('gb'), 'GB', stat('gb_wins'), record('gb'), ACCENT, at[2])]

class Hook:
    """9th, from the first frame, and what that means."""
    def draw(self, c, t, shot):
        from kit import out, blend
        from scale import stamp
        c.text(60, 300, 'PACKERS IN THE NFC', 'label', 44, MUTED)
        w = c.text(60, 780, place('gb'), 'number', 540, ACCENT)
        q = out(t, W('hook', 'out') - .1, .35); x = 60 + w + 34
        c.text(x, 600, 'OUT', 'number', 150, blend(BG, INK, max(q, .3)), fit=960 - x)
        c.text(x, 650, 'of the playoffs', 'label', 28, MUTED, fit=960 - x)
        g = out(t, W('hook', 'right') - .1, .4)
        if g > 0: c.text(60, 930, say('ONLY {} GAME BACK', stat('sea_lead_over_gb')), 'number', 96, blend(BG, INK, g))
        stamp(c, 60, 990, 'NOT DEAD.', out(t, W('hook', 'dead') - .1, .3), ACCENT, BG, 112, font='number')
        stamp(c, 60, 1180, 'NOT YET.', out(t, W('hook', 'yet') - .1, .3), INK, BG, 112, font='number')

SHOTS = [
    # 1: the Packers' place, up from the first frame
    Shot('hook', 0, (Hook(),)),
    # 2: the team card: 7 and 6 drawn as big as they are
    Shot('record', S('record'), (
        Record('GB', 'Green Bay Packers', stat('gb_wins'), stat('gb_losses'), ACCENT, W('record', '6-7') - .2, tags=((say('{} IN THE NFC', place('gb')), W('record', '9th') - .1),)),)),
    # 3: NFC places 7 to 9, the playoff cut after Seattle
    Shot('seattle', S('seattle'), (
        Kicker('The last playoff spot'),
        Standings(standings(((W('seattle', 'Seattle') - .1, W('seattle', '8-5') - .1), S('seattle') + .2, S('seattle') + .35)),
                  [(0, 1, 'DEFENDING CHAMPS', W('seattle', 'defending') - .1, SEA, BG), (2, 1, say('{} GAME BACK', stat('sea_lead_over_gb')), W('seattle', 'one') - .1, ACCENT, BG)],
                  W('seattle', 'spot') - .1))),
    # 4: the Rams' record, then the November score, each number as big as its points
    Shot('rams', S('rams'), (
        Rematch(say('ALSO {}', record('lar')), W('rams', 'also') - .1, W('rams', 'back') - .1, W('rams', 'beat'), stat('lar_score_vs_gb'), stat('gb_score_vs_lar')),)),
    # 5: two records the same size; the head-to-head breaks the tie
    Shot('tie', S('tie'), (
        Kicker('Two-way tie', SECOND),
        Tie([('LAR', stat('lar_wins'), stat('lar_losses'), SECOND), ('GB', stat('gb_wins'), stat('gb_losses'), ACCENT)], W('tie', 'LA') - .1,
            say('ON TOP · {} HEAD-TO-HEAD WIN', stat('lar_gb_h2h_wins'))))),
    # 6: step 1
    Shot('path', S('path'), (
        Kicker("Here's the path"),
        Stamps([(60, 380, 'STEP 1', W('path', 'Step') - .1, INK, BG, 40, 'l')]),
        Words(['WIN OUT'], 820, 360, W('path', 'win') - .1, ACCENT),
        Stamps([(60, 1010, say('{} GAMES LEFT', games), W('path', 'four') - .1, ACCENT, BG, 96, 'l')]))),
    # 7 to 10: the schedule, one game per shot, each record in type scale
    Shot('miami', S('miami'), (Record('MIA', 'Miami · up next', stat('mia_wins'), stat('mia_losses'), SECOND, W('miami', '1-12') - .25, (('HOME', S('miami')),), .35),)),
    Shot('bears', S('bears'), (Record('CHI', 'Chicago Bears', stat('chi_wins'), stat('chi_losses'), SECOND, W('bears', '11-2') - .2, (('AWAY', W('bears', 'road') - .1), ('CHRISTMAS', W('bears', 'Christmas') - .1))),)),
    Shot('houston', S('houston'), (Record('HOU', 'Houston', stat('hou_wins'), stat('hou_losses'), SECOND, W('houston', '5-8') - .2, (('HOME', S('houston')),), .45),)),
    Shot('detroit', S('detroit'), (Record('DET', 'Detroit · the finale', stat('det_wins'), stat('det_losses'), SECOND, W('detroit', '10-3') - .25, (('HOME', S('detroit')),), .35),)),
    # 11: three of four at home
    Shot('home', S('home'), (
        Kicker('The good news'),
        Words([stat('gb_home_games_left').show()], 860, 560, W('home', 'three') - .1, ACCENT),
        Words([say('OF {}', games)], 860, 220, W('home', 'four') - .1, x=330),
        Stamps([(960, 640, 'HOME GAMES', W('home', 'four'), INK, BG, 40, 'r'),
                (60, 940, 'AT LAMBEAU FIELD', W('home', 'Lambeau') - .1, ACCENT, BG, 96, 'l'),
                (60, 1140, 'MIA · HOU · DET', W('home', 'Lambeau') + .25, '#2A3652', INK, 44, 'l'),
                (60, 1240, 'AWAY: CHI', W('home', 'Lambeau') + .45, '#2A3652', '#A3B0CA', 36, 'l')]))),
    # 12: step 2, and the twist
    Shot('help', S('help'), (
        Stamps([(60, 230, 'STEP 1 · WIN OUT', S('help') - .5, '#2A3652', '#A3B0CA', 34, 'l'), (60, 340, 'STEP 2', W('help', 'two') - .1, INK, BG, 40, 'l')]),
        Words(['GET', 'HELP'], 700, 280, S('help') - .05, ACCENT),
        Stamps([(960, 560, "CAN'T DO IT ALONE", W('help', 'First') - .1, LINE, INK, 32, 'r')]),
        Words(['SEA'], 1170, 190, W('help', 'need') - .1, SEA), Words(['RAMS'], 1170, 190, W('help', 'need'), SECOND, x=960, anchor='rs'),
        Stamps([(60, 1210, 'BOTH HAVE TO LOSE', W('help', 'help', 2), INK, BG, 34, 'l')]))),
    Shot('twist', S('twist'), (
        Kicker("Here's the twist"),
        Words(['SEA'], 560, 220, W('twist', 'Seattle') - .1, SEA),
        Stamps([(960, 400, 'RAMS', W('twist', 'Rams') - .1, SECOND, BG, 96, 'r')]),
        Words([stat('sea_lar_games_left').show()], 1000, 420, W('twist', 'twice') - .15),
        Stamps([(330, 790, 'GAMES LEFT', W('twist', 'twice'), INK, BG, 40, 'l'), (330, 880, 'AGAINST EACH OTHER', W('twist', 'twice') + .15, '#2A3652', INK, 34, 'l')]),
        Weeks(stat('closing_weeks_first'), stat('closing_weeks_last'), say('THE LAST {} WEEKS', stat('closing_weeks')), W('twist', 'last') - .2, W('twist', 'three') - .1))),
    # 13: no score yet, the seam swaying between them
    Shot('lose', S('lose'), (
        Kicker(stat('closing_weeks_first').show().upper(), SEA),
        Split(('SEA', SEA), ('LAR', SECOND)),
        Stamps([(510, 900, 'SOMEBODY LOSES', W('lose', 'lose') - .25, INK, BG, 44, 'm')]))),
    # 14: win out, and the wins grow one game at a time to 11
    Shot('finish', S('finish'), (
        Record('GB', 'If they run the table', stat('gb_wins'), stat('gb_losses'), ACCENT, S('finish') - .7,
               climb=(stat('gb_max_wins'), stat('gb_max_losses'), W('finish', 'runs'), W('finish', '11-6'), four)),)),
    # 15: wins so far, and what a loss above the cut means for Green Bay
    Shot('losses', S('losses'), (
        Kicker('Wins so far'),
        Standings(standings((S('losses') - .7, S('losses') - .6, S('losses') - .5)),
                  [(0, 1, 'LOSS', W('losses', 'loss') - .1, INK, BG), (1, 1, 'LOSS', W('losses', 'loss', 2) - .1, INK, BG), (2, 1, 'LIKE A WIN', W('losses', 'Packers') - .1, ACCENT, BG)],
                  S('losses') - .8))),
    # 16: no room left; Christmas in Chicago; the question
    Shot('left', S('left'), (
        Kicker('What is left'),
        Words([games.show()], 860, 600, W('left', 'Four') - .15, ACCENT),
        Words(['GAMES', 'LEFT'], 690, 150, W('left', 'games') - .1, x=360),
        Stamps([(360, 864, 'ALL MUST-WINS', W('left', 'four', 2) - .1, INK, BG, 34, 'l'),
                (60, 960, 'ZERO ROOM', W('left', 'zero', 2) - .1, ACCENT, BG, 108, 'l'), (60, 1145, 'FOR ERROR', W('left', 'room') - .1, ACCENT, BG, 108, 'l')]))),
    Shot('christmas', S('christmas'), (
        Kicker('Christmas in Chicago'),
        Matchup(('GB', record('gb'), ACCENT, S('christmas')), ('CHI', record('chi'), SECOND, W('christmas', 'Chicago') - .1)),
        Stamps([(60, 1000, 'COULD DECIDE IT ALL', W('christmas', 'decide') - .1, ACCENT, BG, 110, 'l')]))),
    Shot('ask', S('ask'), (
        Words(['CAN THEY', 'DO IT?'], 640, 300, S('ask') - .1),
        Stamps([(60, 960, 'DROP YOUR PREDICTION', W('ask', 'Drop') - .1, ACCENT, BG, 92, 'l'), (60, 1180, 'IN THE COMMENTS', W('ask', 'prediction'), INK, BG, 40, 'l')]))),
]

SFX = [
    ('tap', .05, dict(gain=.08, pitch=160)), ('click', W('hook', 'out'), dict(gain=.06, pitch=340)), ('pop', W('hook', 'right'), dict(gain=.05, pitch=300)),
    ('tap', W('hook', 'dead'), dict(gain=.12, pitch=170)), ('tap', W('hook', 'yet'), dict(gain=.12, pitch=140)),
    ('whoosh', S('record'), dict(dur=.4, gain=.05)), ('tap', W('record', '6-7'), dict(gain=.12, pitch=150)), ('tap', W('record', '6-7') + .18, dict(gain=.09, pitch=190)), ('click', W('record', '9th'), dict(gain=.06, pitch=380)),
    *run('click', S('seattle') + .05, .1, 3, gain=.04, pitch=330, up=30), ('whoosh', W('seattle', 'spot'), dict(dur=.5, gain=.05)), ('tap', W('seattle', 'Seattle'), dict(gain=.11, pitch=160)),
    ('click', W('seattle', 'defending'), dict(gain=.06, pitch=420)), ('click', W('seattle', 'one'), dict(gain=.06, pitch=380)),
    ('whoosh', S('rams'), dict(dur=.4, gain=.05)), ('pop', W('rams', 'also'), dict(gain=.06, pitch=340)), ('click', W('rams', 'back'), dict(gain=.06, pitch=400)),
    ('tap', W('rams', 'beat'), dict(gain=.14, pitch=110)), ('tap', W('rams', 'beat') + .2, dict(gain=.10, pitch=170)),
    ('click', S('tie') + .05, dict(gain=.05, pitch=320)), ('tap', W('tie', 'LA'), dict(gain=.12, pitch=130)),
    ('whoosh', S('path'), dict(dur=.6, gain=.05)), ('click', W('path', 'Step'), dict(gain=.07, pitch=360)), ('tap', W('path', 'win'), dict(gain=.12, pitch=150)), ('pop', W('path', 'four'), dict(gain=.06, pitch=320)),
    *[('whoosh', S(k), dict(dur=.35, gain=.05)) for k in ('miami', 'bears', 'houston', 'detroit')],
    *[('tap', W(k, r) - .1, dict(gain=.12, pitch=p)) for k, r, p in (('miami', '1-12', 120), ('bears', '11-2', 110), ('houston', '5-8', 150), ('detroit', '10-3', 120))],
    ('click', W('bears', 'road'), dict(gain=.06, pitch=380)), ('chime', W('bears', 'Christmas'), dict(gain=.04)),
    ('tap', W('home', 'three'), dict(gain=.10, pitch=170)), ('click', W('home', 'four'), dict(gain=.06, pitch=360)), ('chime', W('home', 'Lambeau'), dict(gain=.05)),
    ('tap', S('help') + .05, dict(gain=.10, pitch=160)), ('click', W('help', 'playoffs'), dict(gain=.05, pitch=360)), ('click', W('help', 'two'), dict(gain=.07, pitch=330)), ('pop', W('help', 'need'), dict(gain=.06, pitch=300)),
    ('whoosh', W('twist', "here's"), dict(dur=.6, gain=.05)), ('pop', W('twist', 'Seattle'), dict(gain=.05, pitch=320)), ('pop', W('twist', 'Rams'), dict(gain=.05, pitch=360)),
    ('tap', W('twist', 'twice'), dict(gain=.12, pitch=150)), *run('click', W('twist', 'last') - .2, .15, 3, gain=.05, pitch=360, up=30),
    ('whoosh', S('lose'), dict(dur=.5, gain=.05)), ('tap', W('lose', 'lose') - .2, dict(gain=.10, pitch=120)),
    *run('pop', W('finish', 'runs') + .05, (W('finish', '11-6') - W('finish', 'runs')) / 4, 4, gain=.05, pitch=340, up=50), ('chime', W('finish', '11-6'), dict(gain=.05)),
    ('tap', W('losses', 'loss'), dict(gain=.10, pitch=150)), ('tap', W('losses', 'loss', 2), dict(gain=.10, pitch=150)), ('pop', W('losses', 'Packers'), dict(gain=.07, pitch=460)),
    ('tap', W('left', 'Four'), dict(gain=.10, pitch=160)), ('click', W('left', 'four', 2), dict(gain=.06, pitch=360)), ('tap', W('left', 'zero', 2), dict(gain=.12, pitch=130)),
    ('chime', W('christmas', 'Christmas'), dict(gain=.05)), ('pop', W('christmas', 'Chicago'), dict(gain=.06, pitch=300)), ('tap', W('christmas', 'decide'), dict(gain=.10, pitch=160)),
    ('whoosh', S('ask'), dict(dur=.7, gain=.06)), ('tap', W('ask', 'Drop'), dict(gain=.09, pitch=200)),
]
FINALE = W('ask', 'prediction')
