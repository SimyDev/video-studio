"""How the Packers can still make the playoffs. Sports channel, version 1."""
from kit import Shot, run
from voice import Voice, decode
from stats import say, stat
from charts import ComparisonBars, PlayerCard, Scoreboard
from draw import ACCENT, SECOND
from playoff import (Header, Opening, SeedTable, TeamRank, Rematch, Advantage,
                     GameCard, Schedule, Help, Meetings, Matchup, Climb,
                     WinBars, Prediction)

TITLE = 'How the Packers Can Still Make the Playoffs'
SIZE, FPS, SUPERSAMPLE = (1080, 1920), 30, 4 / 3
STYLES = ['sports-data']
SPONSOR = None
NOT_STATS = {'Step 1': 'Section number in the narration',
             'Step 2': 'Section number in the narration',
             'Two-way': 'The type of tie described in the recording'}


class ContinuousTake(Voice):
    """Keep even the trailing audio and avoid the default fades at shot boundaries."""
    def track(self):
        return decode(self.folder / 'take.wav')


V = ContinuousTake([
    ('hook', "The Packers are out of the playoffs right now, but they're not dead, not yet."),
    ('record', 'Green Bay is 6-7, 9th in the NFC.'),
    ('seattle', 'The last playoff spot belongs to Seattle, the defending Super Bowl champs at 8-5. Just one game ahead,'),
    ('rams', 'and then you got the Rams, also 6-7, and back in November, they beat Green Bay 26-13.'),
    ('tie', 'So in a two-way tie, LA comes out on top,'),
    ('path', "but here's the path. Step 1, win out. That's four games."),
    ('miami', "Miami first, they're 1-12,"),
    ('bears', 'then the Bears on the road on Christmas. Chicago is 11-2,'),
    ('houston', 'then Houston 5-8,'),
    ('detroit', 'and it ends with Detroit at 10-3.'),
    ('home', 'The good news? Three of those four are at Lambeau Field, baby.'),
    ('help', 'Get help. Now we got step two to getting to the playoffs. First of all, they need help.'),
    ('twist', "And here's the twist. The Seattle Seahawks and the Rams play each other twice in the last three weeks."),
    ('lose', 'Somebody has to lose.'),
    ('finish', 'If Green Bay runs the table, they finish 11-6,'),
    ('losses', 'and every Seattle loss and Rams loss is basically a Packers win.'),
    ('left', "We've got four games, zero room for error,"),
    ('christmas', 'and Christmas in Chicago might decide all of it.'),
    ('ask', 'Can they do it? Drop your prediction.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said


def scene(name, *parts):
    return Shot(name, S(name), parts)


def record(team):
    return say('{}-{}', stat(team + '_wins'), stat(team + '_losses'))


def opponent(shot, club, name, cue, result):
    return (name, stat(club + '_wins'), stat(club + '_losses'), W(shot, cue), W(shot, result))


games = stat('gb_games_left')
nfc = stat('gb_nfc_rank')
week = stat('sea_lar_first')
gap = stat('gap')
stops = ('MIA', '@CHI', 'HOU', 'DET')
schedule = Schedule([
    opponent('miami', 'mia', 'Miami', 'Miami', '1-12'),
    opponent('bears', 'chi', 'Chicago', 'Bears', '11-2'),
    opponent('houston', 'hou', 'Houston', 'Houston', '5-8'),
    opponent('detroit', 'det', 'Detroit', 'Detroit', '10-3'),
], W('bears', 'road'), W('bears', 'Christmas'))
board = Scoreboard('LA Rams', 'Green Bay', (stat('lar_score_vs_gb'), stat('gb_score_vs_lar')),
                   status=say('Week {}   /   Final', stat('lar_gb_week')), colors=(SECOND, ACCENT),
                   score_at=W('rams', '26-13') - .12, box=(80, 625, 940, 1310))

SHOTS = [
    scene('hook', Header('NFC wild card', 'Packers out?'),
          Opening(nfc, gap, W('hook', 'out'), W('hook', 'dead'), W('hook', 'yet'))),
    scene('record', Header('Wild card race', 'Where they stand'),
          PlayerCard('Green Bay', 'Packers', 'NFC North',
                     [('Wins', stat('gb_wins')), ('Losses', stat('gb_losses'))],
                     times=[W('record', '6-7')-.1, W('record', '6-7')+.12], box=(80, 430, 940, 1300)),
          TeamRank(nfc, W('record', '9th'))),
    scene('seattle', Header('NFC standings', 'The last playoff spot'),
          SeedTable([(stat('sea_nfc_rank'), 'Seattle', record('sea')),
                     (stat('lar_nfc_rank'), 'LA Rams', record('lar')),
                     (nfc, 'Green Bay', record('gb'))],
                    gap, *(W('seattle', k) for k in ('spot', 'Seattle', 'defending', '8-5', 'one')))),
    scene('rams', Header('Head to head', 'Rams vs Packers'),
          Rematch(record('lar'), record('gb'), board, W('rams', 'Rams'), W('rams', 'also'),
                  W('rams', 'November'), W('rams', 'beat'))),
    scene('tie', Header('Two-way tie', 'LA wins the tiebreak'),
          ComparisonBars('LA Rams', 'Green Bay',
                         [('Wins', stat('lar_wins'), stat('gb_wins')),
                          ('Losses', stat('lar_losses'), stat('gb_losses'))],
                         times=[S('tie'), W('tie', 'two-way')], colors=(SECOND, ACCENT),
                         low=('Losses',), box=(80, 465, 940, 960)),
          Advantage(stat('lar_gb_h2h_wins'), W('tie', 'LA'), W('tie', 'top'))),
    scene('path', Header('Green Bay', 'The playoff path'),
          GameCard('path', games, stops, W('path', 'Step'), W('path', 'win'), W('path', 'four'))),
    *[scene(name, Header('Step 1   /   Win out', 'Green Bay’s schedule'), schedule)
      for name in ('miami', 'bears', 'houston', 'detroit')],
    scene('home', Header('Home advantage', 'Lambeau Field'),
          GameCard('home', games, stops, W('home', 'Three'), W('home', 'four'),
                   W('home', 'Lambeau'), stat('gb_home_games_left'))),
    scene('help', Header('Green Bay', 'The playoff path'),
          Help(W('help', 'step'), W('help', 'playoffs'), W('help', 'First'), W('help', 'help', 2))),
    scene('twist', Header('Step 2   /   Get help', 'Seahawks vs Rams'),
          Meetings(stat('sea_lar_games_left'), stat('stretch'), week, stat('sea_lar_last'),
                   *(W('twist', k) for k in ('Seattle', 'Rams', 'twice', 'three')))),
    scene('lose', Header('Head to head', say('Week {}', week)), Matchup(W('lose', 'lose'))),
    scene('finish', Header('If Green Bay wins out', 'Projected record'),
          Climb(record('gb'), say('{}-{}', stat('gb_max_wins'), stat('gb_max_losses')),
                stops, W('finish', 'runs'), W('finish', '11-6'))),
    scene('losses', Header('NFC wild card', 'Current wins'),
          WinBars([stat(k + '_wins') for k in ('sea', 'lar', 'gb')],
                  W('losses', 'loss'), W('losses', 'loss', 2), W('losses', 'Packers'))),
    scene('left', Header('Green Bay', 'The final stretch'),
          GameCard('left', games, stops, W('left', 'four'), W('left', 'zero'), W('left', 'error'))),
    scene('christmas', Header('Christmas', 'Green Bay at Chicago'),
          GameCard('christmas', games, stops, W('christmas', 'Christmas'),
                   W('christmas', 'Chicago'), W('christmas', 'decide'))),
    scene('ask', Header('Playoff prediction', 'Can they do it?'),
          Prediction(games, W('ask', 'do'), W('ask', 'Drop'), W('ask', 'prediction'))),
]

SFX = [
    ('tap', W('hook','out'), dict(gain=.095, pitch=150)),
    ('pop', W('hook','yet'), dict(gain=.055, pitch=420)),
    ('pop', W('record','9th'), dict(gain=.06, pitch=340)),
    *run('click', S('seattle'), .16, 3, gain=.045, pitch=420, up=24),
    ('tap', W('seattle','one'), dict(gain=.07, pitch=240)),
    ('whoosh', W('rams','November'), dict(dur=.55, gain=.055)),
    ('tap', W('rams','26-13'), dict(gain=.12, pitch=125)),
    ('tap', W('tie','LA'), dict(gain=.09, pitch=190)),
    ('whoosh', W('path','win'), dict(dur=.8, gain=.06)),
    *[('pop', row[3], dict(gain=.055, pitch=340 + i*45)) for i,row in enumerate(schedule.rows)],
    ('chime', W('home','Lambeau'), dict(gain=.045)),
    ('tap', W('help','step'), dict(gain=.08, pitch=175)),
    *run('click', W('twist','twice'), .14, 2, gain=.07, pitch=400, up=40),
    ('tap', W('lose','lose'), dict(gain=.1, pitch=140)),
    ('whoosh', W('finish','runs'), dict(dur=W('finish','11-6')-W('finish','runs'), gain=.055)),
    ('chime', W('finish','11-6'), dict(gain=.04)),
    *[('tap', W('losses','loss',i), dict(gain=.075, pitch=150+i*30)) for i in (1,2)],
    ('pop', W('losses','Packers'), dict(gain=.055, pitch=430)),
    ('tap', W('left','zero'), dict(gain=.11, pitch=120)),
    ('pop', W('christmas','Chicago'), dict(gain=.065, pitch=340)),
    ('pop', W('ask','Drop'), dict(gain=.06, pitch=460)),
]
FINALE = W('ask', 'prediction')
