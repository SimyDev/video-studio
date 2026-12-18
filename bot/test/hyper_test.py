"""The same promises as in sports_test.py, for films that a browser draws: a number that can't be traced, words the check can't see,
or a sponsor without a disclosure never get rendered. Changes one thing in a small film at a time, and expects its check to notice."""
import json, shutil, subprocess, sys, tempfile, unittest
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]; HOUSE = REPO / 'videos/sports/_house-hyper'

FILM = '''from kit import Shot
from voice import Voice
TITLE, SIZE, FPS, STYLES = 'test', (1080, 1920), 30, ['sports-data']
SPONSOR = None
NOT_STATS = {}
V = Voice([('points', 'Marlow has 4,095 points.'), ('lead', 'He leads by about 900.')])
VOICE, DURATION, SFX, FINALE = V, V.duration, [], 1
SHOTS = [Shot(n, V.start(n)) for n in V.shots]
CUES = dict(points=V.said('points', '4,095'), lead=V.said('lead', '900'))
'''
WORLD = '''export function setup(k) { return { dots: k.canvas(1080, 1920, (g) => k.ball(g, 1, 1, 9, [[0, '#ffffff'], [1, '#000000']])) }; }
export function draw(k, t, s) {
  const g = k.layer('all'); g.fillStyle = '#B0B8C8'; g.beginPath(); g.arc(300 + t * 90, 1000, 200, 0, 7); g.fill();
  if (k.in(t, 'points')) { k.text(g, k.stat('marlow_total').show(k.out(t, 0)), 510, 400, { font: 'number', size: 200, align: 'center' }); k.text(g, 'in his career', 510, 500, { align: 'center' }); }
  else { k.text(g, k.stat('lead').show(), 510, 400, { font: 'number', size: 200, align: 'center', opacity: k.out(t, k.cue.lead - .4, .3) }); /*HERE*/ }
  k.finish([g]);
}
'''
SPOKEN = [dict(said='4,095', stat='marlow_total'), dict(said='900', stat='lead')]

@unittest.skipUnless((REPO / 'hyper/node_modules').is_dir(), 'HyperFrames is not installed here')
class Hyper(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(); self.addCleanup(temp.cleanup); self.repo = repo = Path(temp.name); self.film = repo / 'videos/sports/x'
        shutil.copytree(HOUSE, self.film, ignore=shutil.ignore_patterns('out', 'review', 'voice', '__pycache__')); shutil.copytree(REPO / 'channels', repo / 'channels'); shutil.copytree(REPO / 'fonts', repo / 'fonts')
        (repo / 'hyper').symlink_to(REPO / 'hyper'); (self.film / 'film.py').write_text(FILM); (self.film / 'world.js').write_text(WORLD); self.edit(self.film / 'data/stats.json', lambda d: d.update(spoken=SPOKEN))
    def edit(self, path, change): d = json.loads(path.read_text()); change(d); path.write_text(json.dumps(d))
    def swap(self, name, *pairs):
        p = self.film / name; s = p.read_text()
        for a, b in pairs: self.assertIn(a, s); s = s.replace(a, b)
        p.write_text(s)
    def world(self, extra): (self.film / 'world.js').write_text(WORLD.replace('/*HERE*/', extra))
    def check(self): r = subprocess.run([sys.executable, 'kit.py'], cwd=self.film, capture_output=True, text=True); return r.returncode, r.stdout + r.stderr
    def fails(self, words): code, said = self.check(); self.assertEqual(code, 1, said); self.assertIn(words, said)
    def passes(self): code, said = self.check(); self.assertEqual(code, 0, said); return (self.film / 'out/stats.txt').read_text()

    def test_house_film(self):
        r = subprocess.run([sys.executable, 'kit.py'], cwd=HOUSE, capture_output=True, text=True); self.assertEqual(r.returncode, 0, r.stdout + r.stderr); self.assertNotIn('stands still', r.stdout)
    def test_right(self): self.assertIn('4,095', self.passes())
    def test_numbers(self):
        for extra, words in (("k.text(g, '4,100 points', 100, 800)", '"4,100" in "4,100 points" is not from stats.json'), ('k.text(g, 4100, 100, 800)', 'is a bare number'), ('k.text(g, `${k.stat("marlow_total").show()} points`, 100, 800)', 'is not from stats.json'),
                             ("k.text(g, k.stat('nobody').show(), 100, 800)", 'nobody is not in data/stats.json'), ("k.text(g, 'four thousand points', 100, 800)", 'is not from stats.json'), ("k.text(g, k.stat('marlow_total').show(.5), 100, 800)", 'still counting at the cut')):
            with self.subTest(extra): self.world(extra); self.fails(words)
    def test_wrong_value(self): self.edit(self.film / 'data/stats.json', lambda d: d['stats']['marlow_total'].update(value=4096)); self.fails('4,096')
    def test_not_shown(self): self.swap('world.js', ("k.stat('lead').show()", "'ahead'")); self.fails('you say "900" in shot lead, but lead is not on screen there')
    def test_around_the_check(self):
        for extra, words in (("g.fillText('99', 100, 800)", 'writes without k.text()'), ("g['fillText']('99', 100, 800)", 'writes without k.text()'), ("document.title", 'leaves the kit'), ("k.constructor", 'leaves the kit'), ('Math.random()', 'is different every time'), ("k.text(s.dots.getContext('2d'), 'hello', 100, 800)", 'is written on a k.canvas()')):
            with self.subTest(extra): self.world(extra); self.fails(words)
        self.world(''); self.swap('world.js', ('export function setup', "import { x } from '../y/z.js';\nexport function setup")); self.fails('Only files from its own folder')
    def test_remembers(self): self.world('s.n = (s.n ?? 0) + 1; g.fillRect(0, 0, 1080, s.n * 40);'); self.fails('comes out different when it is drawn again')
    def test_safe(self):
        self.world("k.text(g, 'too far', 900, 800, { size: 60 })"); self.fails('"too far" is outside the safe zone')
        self.world("k.text(g, 'passing', 900 - (t - k.start('lead')) * 900, 800, { size: 60 })"); self.passes()
        self.world("k.text(g, 'on top', 510, 400, { size: 80, align: 'center' })"); self.fails('overlap')
    def test_mistakes_say_where(self):
        self.world('k.nothing()'); self.fails('k.nothing is not a function'); self.world('k.cue.never'); self.fails('there is no cue called never')
        self.world("k.pass('vec4 pixel(vec2 p){ return nope; }')"); self.fails('the GLSL does not compile'); self.world(''); self.swap('world.js', ('k.finish([g]);', '')); self.fails('nothing was shown')
    def test_look(self):
        (self.film / 'look.py').write_text("NAME = 'fog'\nCOLORS = {'ink': '#222B40', 'panel': '#2a3040'}\nFONTS = {}\nCAPTION = {}\n"); self.fails('does not read on')
    def test_sponsor(self):
        self.swap('film.py', ('SPONSOR = None', "SPONSOR = 'example'"), ("('lead', 'He", "('sponsor', 1), ('lead', 'He")); self.swap('world.js', ("if (k.in(t, 'points'))", "if (k.in(t, 'points', 'sponsor'))"), ("else {", "else if (k.in(t, 'lead')) {"))
        settings = self.repo / 'channels/sports.json'; self.edit(settings, lambda d: d['sponsor'].update(disclosure='Paid ad. Ages 21+.', sponsors=dict(example=dict(name='Example')))); self.assertIn('Disclosure: Paid ad. Ages 21+.', self.passes())
        self.edit(settings, lambda d: d['sponsor'].update(disclosure='')); self.fails('needs a disclosure')
    def test_unchecked(self):
        (self.film / 'data/unchecked').write_text(''); self.world("k.text(g, 'Sept. 12', 100, 800)"); self.assertIn('Not checked', self.passes())
    def test_render(self):
        r = subprocess.run([sys.executable, 'export.py', '--draft'], cwd=self.film, capture_output=True, text=True); self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        v, a = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-of', 'json', '-show_streams', self.film / 'out/sports-data-draft.mp4']))['streams']; self.assertEqual((v['width'], v['height'], a['codec_name']), (720, 1280, 'aac'))
    def test_four_looks(self):
        shutil.copytree(HOUSE, self.film.parent / '_house-hyper', ignore=shutil.ignore_patterns('out', 'review', 'voice', '__pycache__')); folder = self.film / 'looks/v1-1'; looks = {}
        for k, font, x, y in (('a', 'Graduate.ttf', 300, 400), ('b', 'Ultra.ttf', 900, 600), ('c', 'Bungee.ttf', 300, 1000), ('d', 'Limelight.ttf', 900, 1200)):
            (folder / k).mkdir(parents=True); looks[k] = dict(name=f'Look {k}', idea='One line'); (folder / k / 'look.py').write_text(f"NAME = 'look-{k}'\nCOLORS = {{}}\nFONTS = {{'number': '{font}'}}\nCAPTION = {{}}\n")
            (folder / k / 'world.js').write_text(f"export function draw(k, t) {{ const g = k.layer('g'); g.fillStyle = '#B0B8C8'; g.beginPath(); g.arc({x}, {y}, 300, 0, 7); g.fill(); k.text(g, k.stat('marlow_total').show(), {min(max(x, 320), 700)}, {y}, {{ font: 'number', size: 100, color: '#000000', align: 'center' }}); k.finish([g]); }}\n")
        (folder / 'looks.json').write_text(json.dumps(dict(moment=dict(caption='has 4,095 points.', lit='4,095', stats=['marlow_total']), looks=looks)))
        def draw(): r = subprocess.run([sys.executable, self.film.parent / '_house-hyper/looks.py', folder], capture_output=True, text=True); return r.returncode, r.stdout + r.stderr
        code, said = draw(); self.assertEqual(code, 0, said); self.assertTrue((folder / 'sheet.jpg').exists() and (folder / 'd-label.jpg').exists())
        still = folder / 'b/world.js'; right = still.read_text()
        for wrong, words in ((right.replace('k.finish', "k.text(g, '4,100 points', 300, 1300); k.finish"), 'is not from stats.json'), (right.replace('marlow_total', 'okada_total'), 'All looks show the same'), (right.replace('k.finish', "g.fillText('x', 1, 1); k.finish"), 'writes without k.text()'), ((folder / 'a/world.js').read_text(), 'a and b have')):
            still.write_text(wrong); code, said = draw(); self.assertEqual(code, 1, said); self.assertIn(words, said)
    def test_storyboards(self):
        shutil.copytree(HOUSE, self.film.parent / '_house-hyper', ignore=shutil.ignore_patterns('out', 'review', 'voice', '__pycache__')); folder = self.film / 'looks/v1-1'; looks = {}
        places = [f'Place {i}' for i in range(8)]; spots = {'a': ((300, 400), (800, 900), (400, 1250)), 'b': ((800, 700), (300, 900), (800, 1250))}
        for k, font in (('a', 'Graduate.ttf'), ('b', 'Ultra.ttf')):
            (folder / k).mkdir(parents=True); looks[k] = dict(name=f'Story {k}', idea='One line', places=places, frames=[places[0], places[3], places[7]]); (folder / k / 'look.py').write_text(f"NAME = 'story-{k}'\nCOLORS = {{}}\nFONTS = {{'number': '{font}'}}\nCAPTION = {{}}\n")
            (folder / k / 'world.js').write_text(f"export function draw(k, t) {{ const g = k.layer('g'), n = ['one', 'two', 'three'].indexOf(k.at(t).name), [x, y] = {json.dumps(spots[k])}[n]; g.fillStyle = '#B0B8C8'; g.beginPath(); g.arc(x, y, 300, 0, 7); g.fill(); k.text(g, n === 1 ? k.stat('marlow_total').show() : 'MARLOW', 510, y, {{ font: 'number', size: 90, color: '#000000', align: 'center' }}); k.finish([g]); }}\n")
        moment = lambda caption, *stats: dict(caption=caption, lit=caption.split()[-1], stats=list(stats)); plan = dict(moments=[moment('Who leads?'), moment('has 4,095 points.', 'marlow_total'), moment('in the comments.')], looks=looks)
        def draw(*a, **k): (folder / 'looks.json').write_text(json.dumps({**plan, **k})); r = subprocess.run([sys.executable, self.film.parent / '_house-hyper/looks.py', folder, *a], capture_output=True, text=True); return r.returncode, r.stdout + r.stderr
        code, said = draw(); self.assertEqual(code, 0, said); self.assertTrue(all((folder / f).exists() for f in ('sheet.jpg', 'a-1-label.jpg', 'b-3-label.jpg', 'a-2.png')))
        for change, words in ((dict(places=places[:5] + [places[7]]), 'has 6 places'), (dict(frames=[places[0], places[0], places[1]]), 'three different ones'), (dict(frames=[places[0], places[1], 'Elsewhere']), 'three different ones')):
            code, said = draw(looks={**looks, 'a': {**looks['a'], **change}}); self.assertEqual(code, 1, said); self.assertIn(words, said)
        code, said = draw(moments=plan['moments'][:2]); self.assertEqual(code, 1, said); self.assertIn('a storyboard has three', said)
        still = folder / 'b/world.js'; right = still.read_text()
        for wrong, words in ((right.replace('[n]; g', '[0]; g'), 'frames 1 and 2 have light and dark in the same places'), (right.replace("'MARLOW'", "'4,100 points'"), 'frame 1: "4,100" in'), (right.replace("n === 1 ? k.stat('marlow_total').show() : ", ''), 'frame 2: shows no stats')):
            still.write_text(wrong); code, said = draw(); self.assertEqual(code, 1, said); self.assertIn(words, said)

class Places(unittest.TestCase):
    def test_places(self):
        sys.path.insert(0, str(REPO / 'bot/python')); from check_film import travels
        shots = [f's{i}' for i in range(15)]; said = lambda places: '\n'.join(travels(shots, places))
        self.assertEqual(said({s: f'place {i // 1.5}' for i, s in enumerate(shots)}), '')
        self.assertIn('15 shots are in 1 places, and need at least 9', said(dict.fromkeys(shots, 'the robot'))); self.assertIn('s0, s1 and s2 are all in "the robot"', said(dict.fromkeys(shots, 'the robot')))
        self.assertIn('has no place for s14', said({s: s for s in shots[:14]})); self.assertIn('no such shot', said({s: s for s in [*shots, 'more']})); self.assertIn('no PLACES', said(None))
        self.assertEqual(travels(['a', 'b', 'c'], dict(a='x', b='y', c='z')), [])

if __name__ == '__main__': unittest.main()
