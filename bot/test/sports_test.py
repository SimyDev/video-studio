"""The sports channel's promises: a number that can't be traced, or a sponsor without a disclosure, never gets rendered.
Changes one thing in a small film at a time, and expects its check to notice."""
import json, shutil, subprocess, sys, tempfile, unittest
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]; HOUSE = REPO / 'videos/sports/_house'
sys.path.insert(0, str(HOUSE))
from stats import agrees, numbers      # noqa: E402

FILM = '''from kit import Shot
from voice import Voice
from stats import say, stat
from charts import Headline, StatCard
TITLE, SIZE, FPS, SUPERSAMPLE, STYLES = 'test', (1080, 1920), 30, 1, ['sports-data']
SPONSOR = None
NOT_STATS = {}
V = Voice([('points', 'Marlow has 4,095 points.'), ('lead', 'He leads by about 900.')])
VOICE, DURATION, SFX, FINALE = V, V.duration, [], 1
SHOTS = [Shot('points', 0, (StatCard(stat('marlow_total'), context='in his career'),)),
         Shot('lead', V.start('lead'), (Headline('The lead'), StatCard(stat('lead'), context=say('{} to {}', stat('marlow_total'), stat('okada_total')), box=(60, 500, 960, 1300))))]
'''
SPOKEN = [dict(said='4,095', stat='marlow_total'), dict(said='900', stat='lead')]
SPONSORED = [("SPONSOR = None", "SPONSOR = 'example'"), ("('lead', 'He", "('sponsor', 1), ('lead', 'He"), ("         Shot('lead'", "         Shot('sponsor', V.start('sponsor'), ()),\n         Shot('lead'")]

class Film(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(); self.addCleanup(temp.cleanup); repo = Path(temp.name); self.film = repo / 'videos/sports/x'; self.channel = repo / 'channels/sports.json'
        shutil.copytree(HOUSE, self.film, ignore=shutil.ignore_patterns('out', 'review', 'voice', '__pycache__')); shutil.copytree(REPO / 'channels', repo / 'channels')
        (self.film / 'film.py').write_text(FILM); self.stats(lambda d: d.update(spoken=SPOKEN))
    def edit(self, path, change): d = json.loads(path.read_text()); change(d); path.write_text(json.dumps(d))
    def stats(self, change): self.edit(self.film / 'data/stats.json', change)
    def code(self, *pairs):
        p = self.film / 'film.py'; s = p.read_text()
        for a, b in pairs: self.assertIn(a, s); s = s.replace(a, b)
        p.write_text(s)
    def check(self): r = subprocess.run([sys.executable, 'kit.py'], cwd=self.film, capture_output=True, text=True); return r.returncode, r.stdout + r.stderr
    def fails(self, words): code, said = self.check(); self.assertEqual(code, 1, said); self.assertIn(words, said)
    def passes(self): code, said = self.check(); self.assertEqual(code, 0, said); return (self.film / 'out/stats.txt').read_text()

    def test_look(self):
        """Any colours, as long as the captions and the disclosure can be read. Any lettering, as long as the font is there."""
        look = self.film / 'look.py'; shutil.copytree(REPO / 'fonts', self.film.parents[2] / 'fonts')
        look.write_text("NAME = 'paper-court'\nCOLORS = {'background': '#F3E9D2', 'panel': '#FFFFFF', 'ink': '#1B2A41', 'muted': '#4A5568', 'accent': '#B3261E'}\nFONTS = {'number': 'Graduate.ttf'}\nCAPTION = {}\n"); self.passes()
        look.write_text("NAME = 'fog'\nCOLORS = {'ink': '#222B40'}\nFONTS = {}\nCAPTION = {}\n"); self.fails('does not read on')
        look.write_text("NAME = 'fog'\nCOLORS = {}\nFONTS = {'number': 'Nothing.ttf'}\nCAPTION = {}\n"); self.fails('Nothing.ttf is not in fonts/')
    def test_four_looks(self):
        shutil.copytree(REPO / 'fonts', self.film.parents[2] / 'fonts'); shutil.copytree(HOUSE, self.film.parent / '_house', ignore=shutil.ignore_patterns('out', 'review', 'voice', '__pycache__'))
        folder = self.film / 'looks/v1-1'; looks = {}
        for k, font, x, y in (('a', 'Graduate.ttf', 300, 400), ('b', 'Ultra.ttf', 900, 600), ('c', 'Bungee.ttf', 300, 1000), ('d', 'Limelight.ttf', 900, 1200)):
            (folder / k).mkdir(parents=True); looks[k] = dict(name=f'Look {k}', idea='One line'); (folder / k / 'look.py').write_text(f"NAME = 'look-{k}'\nCOLORS = {{}}\nFONTS = {{'number': '{font}'}}\nCAPTION = {{}}\n")
            (folder / k / 'still.py').write_text(f"from stats import stat\ndef draw(c):\n    c.circle({x}, {y}, 300, '#B0B8C8'); c.text({min(max(x, 320), 700)}, {y}, stat('marlow_total').show(), 'number', 130, '#000000', 'ms')\n")
        (folder / 'looks.json').write_text(json.dumps(dict(moment=dict(caption='has 4,095 points.', lit='4,095', stats=['marlow_total']), looks=looks)))
        def draw(): r = subprocess.run([sys.executable, self.film.parent / '_house/looks.py', folder], capture_output=True, text=True); return r.returncode, r.stdout + r.stderr
        code, said = draw(); self.assertEqual(code, 0, said); self.assertTrue((folder / 'sheet.jpg').exists() and (folder / 'd-label.jpg').exists())
        still = folder / 'b/still.py'; right = still.read_text()
        for wrong, words in ((right + "    c.text(510, 1300, '4,100 points', 'label', 40, '#FFFFFF', 'ms')\n", '"4,100" in "4,100 points" is not from stats.json'), (right.replace('marlow_total', 'okada_total'), 'All looks show the same'),
                             (right.replace("'ms')", "'ms'); from PIL import Image"), 'uses PIL'), ((folder / 'a/still.py').read_text(), 'a and b have')):
            still.write_text(wrong); code, said = draw(); self.assertEqual(code, 1, said); self.assertIn(words, said)
        # With the stats check off, a video can have no stats. Then the looks have none either.
        (self.film / 'data/stats.json').write_text(json.dumps(dict(stats={}, spoken=[], missing=[]))); plan = json.loads((folder / 'looks.json').read_text()); plan['moment'].update(stats=[], caption='Who leads?'); (folder / 'looks.json').write_text(json.dumps(plan))
        for f in folder.glob('*/still.py'): f.write_text(f.read_text().replace("stat('marlow_total').show()", "'WHO?'"))
        still.write_text(right.replace("stat('marlow_total').show()", "'WHO?'")); code, said = draw(); self.assertEqual(code, 0, said)
    def test_right(self):
        said = self.passes(); self.assertIn('Ace Marlow, career points: 4,095', said); self.assertIn('you say "900", the number is 930', said)
    def test_list_says_whose_number_it_is(self): self.stats(lambda d: d['stats']['marlow_total'].update(label='Career points')); self.assertIn('Ace Marlow, 2025, Career points: 4,095', self.passes())
    def test_value_differs_from_source(self): self.stats(lambda d: d['stats']['marlow_total'].update(value=4096)); self.fails('is 4096, but race.csv says 4095')
    def test_wrong_calculation(self): self.stats(lambda d: d['stats']['lead'].update(value=931)); self.fails('gives 930')
    def test_no_source(self): self.stats(lambda d: d['stats']['marlow_total'].update(source='')); self.fails('has no source')
    def test_unknown_source(self): self.stats(lambda d: d['stats']['marlow_total'].update(source='ESPN')); self.fails("nothing says that race.csv is from 'ESPN'")
    def test_guessed_date(self): self.stats(lambda d: d['stats']['marlow_total'].update(as_of='2026-12-09')); self.fails('as of 2026-12-09')
    def test_no_file(self): self.stats(lambda d: d['stats']['marlow_total'].pop('file')); self.fails('has no source file')
    def test_typed_number(self): self.code(("'in his career'", "'in 8 seasons'")); self.fails('"8" in "in 8 seasons" is not from stats.json')
    def test_typed_number_in_words(self): self.code(("'in his career'", "'in eight seasons'")); self.fails('"eight"')
    def test_typed_number_beside_a_stat(self): self.code(("'{} to {}'", "'{} to {} in 70 games'")); self.fails('"70"')
    def test_bare_number_in_a_chart(self): self.code(("StatCard(stat('lead')", "StatCard(930")); self.fails('is not a stat')
    def record(self, value='9-4-1', said='9-4-1'):
        (self.film / 'data/sources/teams.json').write_text(json.dumps(dict(record='9-4-1', games=['at Bears', 'vs Ravens'])))
        self.edit(self.film / 'data/sources/index.json', lambda d: d.update({'teams.json': dict(source='League site', as_of='2026-12-10', note='')}))
        base = dict(source='League site', as_of='2026-12-10', file='teams.json')
        self.stats(lambda d: (d['stats'].update(rec=dict(base, value=value, label='Record', at=dict(path='/record')), games=dict(base, value=['at Bears', 'vs Ravens'], x=['1', '2'], label='Games', at=dict(path='/games'))),
                              d.update(spoken=[dict(said=n, stat='rec') for n in said.split('-')] + SPOKEN[1:])))
        self.code(("'Marlow has 4,095 points.'", f"'They are {said}.'"), ("StatCard(stat('marlow_total'), context='in his career')", "StatCard(stat('rec'), context=say('next {}', stat('games')[0]))"))
    def test_text_stat(self): self.record(); self.assertIn('Record: 9-4-1', self.passes())
    def test_text_stat_differs_from_source(self): self.record(value='10-3-1', said='10-3-1'); self.fails('is 10-3-1, but teams.json says 9-4-1')
    def test_text_stat_said_wrong(self): self.record(said='9-5-1'); self.fails('you say "5"')
    def test_text_stat_in_bars(self): self.record(); self.code(("StatCard(stat('rec'),", "BarRace({'a': stat('games')}, {}), StatCard(stat('rec'),"), ("import Headline,", "import BarRace, Headline,")); self.fails('has no length or height')
    def test_explained_number(self): self.code(("NOT_STATS = {}", "NOT_STATS = {'49ers': 'a team name'}"), ("'in his career'", "'against the 49ers'")); self.assertIn('"49ers" on screen: a team name', self.passes())
    def test_voice_says_another_number(self): self.code(('4,095 points', '4,059 points')); self.fails('you say "4,059"')
    def test_said_but_not_shown(self): self.code(("StatCard(stat('marlow_total')", "StatCard(stat('okada_total')"), ("stat('marlow_total'), stat('okada_total')", "stat('okada_total'), stat('okada_total')")); self.fails('marlow_total is not on screen there')
    def test_check_switched_off(self):
        self.stats(lambda d: d['stats']['marlow_total'].update(value=4096, source='ESPN')); self.code(('4,095 points', '4,059 points'), ("'in his career'", "'in 8 seasons'")); self.fails('is 4096')
        (self.film / 'data/unchecked').write_text('off'); self.assertIn('Not checked', self.passes()); self.assertIn('note: shot', self.check()[1])
        self.code(("box=(60, 500, 960, 1300)", "box=(60, 1300, 960, 1900)")); self.fails('outside the safe zone')
    def test_own_drawing(self): (self.film / 'extra.py').write_text('from PIL import Image\n'); self.fails('extra.py uses PIL')
    def test_outside_the_safe_zone(self): self.code(("box=(60, 500, 960, 1300)", "box=(60, 1300, 960, 1900)")); self.fails('outside the safe zone')

    def test_sponsor(self):
        self.code(*SPONSORED); self.assertIn('Disclosure: Sponsored · 21+ · Gambling problem? Call 1-800-GAMBLER', self.passes())
    def test_sponsor_own_disclosure(self):
        self.code(*SPONSORED); self.edit(self.channel, lambda d: d['sponsor']['sponsors']['example'].update(disclosure='Ad. 18+ in KY.')); self.assertIn('Disclosure: Ad. 18+ in KY.', self.passes())
    def test_sponsor_without_disclosure(self):
        self.code(*SPONSORED); self.edit(self.channel, lambda d: d['sponsor'].update(disclosure=' ')); self.fails('needs a disclosure')
    def test_sponsor_without_slot(self): self.code(SPONSORED[0]); self.fails("needs a shot called 'sponsor'")
    def test_slot_without_sponsor(self): self.code(*SPONSORED[1:]); self.fails('SPONSOR is None')
    def test_sponsor_shot_cannot_hide_it(self):
        self.code(*SPONSORED, ("V.start('sponsor'), ()", "V.start('sponsor'), (Headline('Nice weather'),)")); self.assertIn('Disclosure', self.passes())
    def test_unknown_sponsor(self): self.code(("SPONSOR = None", "SPONSOR = 'nobody'")); self.fails("'nobody' is not in channels/sports.json")
    def test_unknown_host(self): self.edit(self.channel, lambda d: d.update(host='mia')); self.fails("asks for the host 'mia'")
    def test_end_card(self): self.edit(self.channel, lambda d: d.update(end_card=dict(lines=['Follow for more'], seconds=1))); self.passes()

class Speech(unittest.TestCase):
    def test_numbers(self):
        for text, want in {'42,184 points': [42184], 'forty-two thousand and five': [42005], 'twenty seven point one': [27.1], 'nineteen ninety-eight, twenty sixteen': [1998, 2016],
                           'the 2019-20 season': [2019], '110-102': [110, 102], '1.2 million': [1.2e6], 'two hundred and five': [205], 'twenty-first': [21], 'twice': [2], 'no numbers': []}.items():
            self.assertEqual([n.value for n in numbers(text)], want, text)
    def test_agrees(self):
        for text, value, want in [('40', 38, False), ('about 40', 38, True), ('over 42 thousand', 42184, True), ('over 43,000', 42184, False), ('27', 27.1, True), ('27', 27.6, False),
                                  ('42 thousand', 42184, True), ('nearly 400', 397, True), ('nearly 400', 412, False), ('42,184', 42185, False), ('27.1', 27.14, False)]:
            self.assertEqual(agrees(numbers(text)[0], value)[0], want, (text, value))

if __name__ == '__main__': unittest.main()
